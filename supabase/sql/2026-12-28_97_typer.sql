-- Typer: darmowe typowanie meczów ligowych. Jeden zestaw 6 meczów na dzień, po jednym z każdego kraju (z godzin wieczornych), taki sam dla wszystkich.
-- Mecz numer 7 jest rezerwowy: dostaje go tylko ten, kto ma w zestawie mecz własnego klubu, bo swojego typować nie wolno.
-- Punkty zależą od szansy na dany wynik: 10 / szansa^0,75. Szansę liczy ten sam silnik, który potem rozgrywa mecz (50 prób).
-- Nic się nie stawia. Nagrody za tydzień: talent i losowania kart, bez euro.
create table public.tip_matches (
  day date not null, n smallint not null check (n between 1 and 7),
  season int not null, lg text not null, round smallint not null, slot smallint not null,
  home smallint not null, away smallint not null, kickoff timestamptz not null,
  p1 smallint not null, px smallint not null, p2 smallint not null,
  res text check (res in ('1', 'x', '2')), hg smallint, ag smallint,
  primary key (day, n));
create table public.tips (
  user_id uuid not null references public.players(user_id) on delete cascade,
  day date not null, n smallint not null, v text not null check (v in ('1', 'x', '2')), at timestamptz not null default now(),
  primary key (user_id, day, n), foreign key (day, n) references public.tip_matches(day, n) on delete cascade);
create index tips_day on public.tips (day, n);
create table public.tip_weeks (wk date primary key, at timestamptz not null default now(), n int);
-- pl: 1-3 miejsce w tygodniu, 0 to Strzał tygodnia (najtrudniejszy trafiony typ)
create table public.tip_awards (
  user_id uuid not null references public.players(user_id) on delete cascade,
  wk date not null, pl smallint not null check (pl between 0 and 3), pts int not null,
  primary key (user_id, wk, pl));
create index tip_awards_wk on public.tip_awards (wk);
alter table public.tip_matches enable row level security;
alter table public.tips enable row level security;
alter table public.tip_weeks enable row level security;
alter table public.tip_awards enable row level security;
revoke all on public.tip_matches, public.tips, public.tip_weeks, public.tip_awards from anon, authenticated;

create function public.tip_pts(p numeric) returns smallint language sql immutable set search_path to ''
as $$ select round(10 * power(greatest(0.08, least(0.96, p)), -0.75))::smallint $$;

create function public.tip_make(p_day date) returns int language plpgsql set search_path to ''
as $function$
declare l record; m record; ref numeric; t jsonb := '{}'::jsonb; h jsonb; a jsonb; s jsonb; c smallint; i int; w int; dr int; v_n int := 0; v_k int; v_ix int; v_ls int; v_season int;
  c_tries constant int := 50; v_hash int;
begin
  if exists (select 1 from public.tip_matches where day = p_day) then return 0; end if;
  select season into v_season from public.league_meta;
  select count(*) into v_ls from public.leagues;
  for l in select lg, row_number() over (order by ord) as o from public.leagues order by ord loop
    ref := public.league_ref(l.lg); t := '{}'::jsonb;
    for c in select u.x from public.league_matches lm cross join lateral (values (lm.home), (lm.away)) u(x)
      where lm.season = v_season and lm.lg = l.lg and lm.hg is null and lm.kickoff > now() + interval '30 minutes' and (lm.kickoff at time zone 'Europe/Warsaw')::date = p_day and extract(hour from lm.kickoff at time zone 'Europe/Warsaw') >= 18
    loop t := t || jsonb_build_object(c::text, public.club_team(c, ref) - 'tc'); end loop;
    v_hash := abs(hashtext(p_day::text || l.lg) % 1000);
    -- jeden z trzech najbardziej wyrównanych meczów, żeby zestaw nie składał się z samych pewniaków; w jednym kraju dziennie także rezerwowy
    for v_k in 0..(case when l.o = 1 + (p_day - date '2026-12-28') % v_ls then 1 else 0 end) loop
      v_ix := (v_hash + v_k) % 3;
      select q.* into m from (
        select lm.season, lm.lg, lm.round, lm.slot, lm.home, lm.away, lm.kickoff,
          row_number() over (order by greatest(x.hs, x.aw) / greatest(1, least(x.hs, x.aw)), lm.slot) - 1 as rn
        from public.league_matches lm
        cross join lateral (select (t->lm.home::text->>'A')::numeric + (t->lm.home::text->>'D')::numeric + (t->lm.home::text->>'M')::numeric as hs,
                                   (t->lm.away::text->>'A')::numeric + (t->lm.away::text->>'D')::numeric + (t->lm.away::text->>'M')::numeric as aw) x
        where lm.season = v_season and lm.lg = l.lg and t ? lm.home::text and t ? lm.away::text and lm.kickoff > now() + interval '30 minutes' and (lm.kickoff at time zone 'Europe/Warsaw')::date = p_day and extract(hour from lm.kickoff at time zone 'Europe/Warsaw') >= 18) q
      where q.rn = v_ix;
      continue when m.lg is null;
      h := t->m.home::text; a := t->m.away::text; w := 0; dr := 0;
      for i in 1..c_tries loop
        s := public.match_sim(h, a);
        if (s->>'hg')::int > (s->>'ag')::int then w := w + 1; elsif (s->>'hg')::int = (s->>'ag')::int then dr := dr + 1; end if;
      end loop;
      insert into public.tip_matches (day, n, season, lg, round, slot, home, away, kickoff, p1, px, p2)
        values (p_day, case when v_k = 1 then 7 else l.o end, m.season, m.lg, m.round, m.slot, m.home, m.away, m.kickoff,
          public.tip_pts((w + 1) / (c_tries + 3.0)), public.tip_pts((dr + 1) / (c_tries + 3.0)), public.tip_pts((c_tries - w - dr + 1) / (c_tries + 3.0)));
      v_n := v_n + 1;
    end loop;
  end loop;
  return v_n;
end $function$;

-- Wyniki graczy z jednego tygodnia: punkty, trafienia, liczba typów z rozegranych meczów i najtrudniejszy trafiony typ
create function public.tip_board(p_wk date) returns table (user_id uuid, name text, pid bigint, pts int, hits int, cnt int, best int)
language sql stable set search_path to ''
as $function$
  select p.user_id, p.name, p.pid::bigint, coalesce(sum(z.g), 0)::int, count(z.g)::int, count(*) filter (where m.res is not null)::int, coalesce(max(z.g), 0)::int
  from public.tips t join public.tip_matches m on m.day = t.day and m.n = t.n join public.players p on p.user_id = t.user_id
  cross join lateral (select case when m.res = t.v then case t.v when '1' then m.p1 when 'x' then m.px else m.p2 end end as g) z
  where t.day between p_wk and p_wk + 6 and not exists (select 1 from public.admins a where a.user_id = t.user_id)
  group by p.user_id, p.name, p.pid
$function$;

create function public.tip_tick() returns int language plpgsql set search_path to ''
as $function$
declare v_day date := (now() at time zone 'Europe/Warsaw')::date; pw date := public.week_start() - 7; r record; n int := 0; v_n int := 0;
  tal int[] := array[30, 20, 10]; los int[] := array[5, 3, 2]; lt text[] := array['5 losowań', '3 losowania', '2 losowania'];
begin
  perform pg_advisory_xact_lock(7315);
  update public.tip_matches t set hg = lm.hg, ag = lm.ag, res = case when lm.hg > lm.ag then '1' when lm.hg = lm.ag then 'x' else '2' end
    from public.league_matches lm where t.res is null and lm.lg = t.lg and lm.season = t.season and lm.round = t.round and lm.slot = t.slot and lm.hg is not null;
  get diagnostics n = row_count;
  -- nagrody za poprzedni tydzień: gdy wszystkie jego mecze są rozliczone (albo minęła doba)
  if exists (select 1 from public.tip_matches where day between pw and pw + 6)
     and (now() > (pw + 8)::timestamp at time zone 'Europe/Warsaw' or not exists (select 1 from public.tip_matches where day between pw and pw + 6 and res is null)) then
    insert into public.tip_weeks (wk) values (pw) on conflict do nothing;
    if found then
      for r in select * from public.tip_board(pw) b where b.hits >= 10 order by b.pts desc, b.hits desc, b.name limit 3 loop
        v_n := v_n + 1;
        insert into public.tip_awards (user_id, wk, pl, pts) values (r.user_id, pw, v_n, r.pts);
        insert into public.rewards (user_id, d) values (r.user_id, jsonb_build_object('k', 'info', 'pot', tal[v_n], 'los', los[v_n],
          't', format('Typer: %s. miejsce w tygodniu, %s pkt. Nagroda: talent +%s i %s kart.', v_n, r.pts, tal[v_n], lt[v_n])));
      end loop;
      for r in select * from public.tip_board(pw) b where b.best > 0 and b.best = (select max(q.best) from public.tip_board(pw) q) loop
        insert into public.tip_awards (user_id, wk, pl, pts) values (r.user_id, pw, 0, r.best);
        insert into public.rewards (user_id, d) values (r.user_id, jsonb_build_object('k', 'info', 'los', 1,
          't', format('Typer: Strzał tygodnia za typ wart %s pkt. Nagroda: 1 losowanie kart.', r.best)));
      end loop;
      update public.tip_weeks set n = v_n where wk = pw;
      delete from public.tip_matches where day < pw - 56;
    end if;
  end if;
  return n + public.tip_make(v_day);
end $function$;

-- Mecz z zestawu, w którym gra klub gracza (właściciela albo członka); null, gdy takiego nie ma
create function public.tip_own(p_uid uuid, p_day date) returns smallint language sql stable set search_path to ''
as $function$
  select m.n from public.tip_matches m where m.day = p_day and m.n <= 6 and exists (
    select 1 from public.clubs c where c.id in (m.home, m.away) and (c.owner = p_uid or exists (select 1 from public.club_members cm where cm.club_id = c.id and cm.user_id = p_uid))) limit 1
$function$;

create function public.tip_info() returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare u uuid := auth.uid(); v_day date := (now() at time zone 'Europe/Warsaw')::date; v_wk date := public.week_start(); r jsonb;
begin
  if not public.rpc_ok('tip', 60) or not exists (select 1 from public.players p where p.user_id = u) then return null; end if;
  with b as (select z.*, row_number() over (order by z.pts desc, z.hits desc, z.name) as pl from public.tip_board(v_wk) z where z.pts > 0 or z.user_id = u)
  select jsonb_build_object('d', v_day,
    'days', (select coalesce(jsonb_object_agg(q.day, q.l), '{}'::jsonb) from (
      select m.day, jsonb_agg(jsonb_build_array(m.n, m.lg, hc.name, ac.name, floor(extract(epoch from m.kickoff)), m.p1, m.px, m.p2, m.res, m.hg, m.ag, t.v) order by m.kickoff, m.n) as l
      from public.tip_matches m join public.clubs hc on hc.id = m.home join public.clubs ac on ac.id = m.away
      left join public.tips t on t.day = m.day and t.n = m.n and t.user_id = u
      cross join lateral (select public.tip_own(u, m.day) as own) o
      where m.day between v_day - 1 and v_day and (t.v is not null or (m.n <= 6 and m.n is distinct from o.own) or (m.n = 7 and o.own is not null))
      group by m.day) q),
    'rk', (select coalesce(jsonb_agg(jsonb_build_array(b.name, b.pts, b.hits, b.cnt, b.pl, b.user_id = u) order by b.pl), '[]'::jsonb) from b where b.pts > 0 and (b.pl <= 10 or b.user_id = u)),
    'me', (select jsonb_build_array(b.pts, b.hits, b.cnt, case when b.pts > 0 then b.pl end) from b where b.user_id = u),
    'pw', (select coalesce(jsonb_agg(jsonb_build_array(a.pl, p.name, a.pts) order by a.pl = 0, a.pl, p.name), '[]'::jsonb) from public.tip_awards a join public.players p on p.user_id = a.user_id where a.wk = v_wk - 7)) into r;
  return r;
end $function$;

-- Zapis typów na dziś: {"1":"x","3":"2"}. Każdy mecz można typować i zmieniać do pierwszego gwizdka. Zwraca liczbę zapisanych typów.
create function public.tip_save(p_day date, p jsonb) returns int language plpgsql security definer set search_path to ''
as $function$
declare u uuid := auth.uid(); v_own smallint; v_n int;
begin
  if not public.rpc_ok('tip', 60) or not exists (select 1 from public.players q where q.user_id = u) then return -1; end if;
  if p_day is distinct from (now() at time zone 'Europe/Warsaw')::date or jsonb_typeof(p) is distinct from 'object' then return -1; end if;
  v_own := public.tip_own(u, p_day);
  insert into public.tips as t (user_id, day, n, v)
    select u, m.day, m.n, p->>(m.n::text) from public.tip_matches m
    where m.day = p_day and m.kickoff > now() and p->>(m.n::text) in ('1', 'x', '2') and ((m.n <= 6 and m.n is distinct from v_own) or (m.n = 7 and v_own is not null))
  on conflict (user_id, day, n) do update set v = excluded.v, at = now();
  get diagnostics v_n = row_count;
  return v_n;
end $function$;

revoke all on function public.tip_pts(numeric), public.tip_make(date), public.tip_board(date), public.tip_tick(), public.tip_own(uuid, date) from public, anon, authenticated;
revoke all on function public.tip_info(), public.tip_save(date, jsonb) from public, anon;
grant execute on function public.tip_info(), public.tip_save(date, jsonb) to authenticated;

-- Do tego: tabela tips w kopii dziennej (backup_tick) i w pliku z danymi gracza (player_api_acc, mydata); zadanie co 5 minut
select cron.schedule('tip-tick', '2-59/5 * * * *', 'select public.tip_tick()');
