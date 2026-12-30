-- Jedenastka dnia i Jedenastka Sezonu: punkty graczy z meczów ligowych wszystkich krajów, ustawienie 4-3-3.
-- Gol 4, asysta 3, odbiór obrońcy 1, obrona bramkarza 1, czyste konto bramkarza i obrońcy 4. Porównanie tylko w obrębie pozycji z dnia meczu.
create table public.xi_games (
  season int not null, round smallint not null, user_id uuid not null references public.players(user_id) on delete cascade,
  day date not null, lg text not null, pos text not null check (pos in ('BR', 'OBR', 'POM', 'NAP')),
  pts smallint not null, g smallint not null, a smallint not null, iv smallint not null, sv smallint not null, cs smallint not null, w smallint not null,
  primary key (season, round, user_id));
create index xi_games_day on public.xi_games (day);
create index xi_games_user on public.xi_games (user_id);
create table public.xi_done (season int not null, lg text not null, round smallint not null, slot smallint not null, primary key (season, lg, round, slot));
-- dni, w których gracz był w grze: do Jedenastki Sezonu trzeba grać, a nie tylko mieć klub
create table public.xi_act (user_id uuid not null references public.players(user_id) on delete cascade, day date not null, primary key (user_id, day));
create table public.xi_days (day date primary key, season int not null, at timestamptz not null default now());
create table public.xi_day (
  day date not null references public.xi_days(day) on delete cascade, user_id uuid not null references public.players(user_id) on delete cascade,
  pos text not null, n smallint not null, pts smallint not null, lg text not null, g smallint not null, a smallint not null, iv smallint not null, sv smallint not null, cs smallint not null,
  primary key (day, user_id));
create index xi_day_user on public.xi_day (user_id);
alter table public.xi_games enable row level security;
alter table public.xi_done enable row level security;
alter table public.xi_act enable row level security;
alter table public.xi_days enable row level security;
alter table public.xi_day enable row level security;
revoke all on public.xi_games, public.xi_done, public.xi_act, public.xi_days, public.xi_day from anon, authenticated;

-- ile miejsc ma pozycja w ustawieniu 4-3-3
create function public.xi_slots(p_pos text) returns int language sql immutable set search_path to ''
as $$ select case p_pos when 'BR' then 1 when 'OBR' then 4 when 'POM' then 3 when 'NAP' then 3 else 0 end $$;
-- ile dni w grze trzeba mieć w sezonie; sezon 1 liczony dopiero od ogłoszenia 30 grudnia
create function public.xi_need(p_season int) returns int language sql immutable set search_path to ''
as $$ select case when p_season <= 1 then 6 else 10 end $$;

-- punkty graczy z jednego meczu, z zapisu przebiegu
create function public.xi_match(p_season int, p_lg text, p_round smallint, p_slot smallint)
returns table (user_id uuid, pos text, g int, a int, iv int, sv int, cs int, w int) language sql stable set search_path to ''
as $function$
  with m as materialized (select x.hg, x.ag, x.sim from public.league_matches x where x.season = p_season and x.lg = p_lg and x.round = p_round and x.slot = p_slot and x.hg is not null and x.sim is not null),
  l as materialized (
    select sd, case sd when 0 then m.hg else m.ag end as gf, case sd when 0 then m.ag else m.hg end as ga,
           case when z.o <= 11 then coalesce((z.x->>'q')::int, z.o::int - 1) else z.o::int - 1 end as q, z.x->>'n' as n, z.x->>'p' as p
      from m cross join generate_series(0, 1) sd cross join lateral jsonb_array_elements(m.sim->'lu'->sd) with ordinality z(x, o)
     where z.x->>'n' is not null and z.x->>'p' in ('BR', 'OBR', 'POM', 'NAP')),
  e as materialized (
    select (x.e->>1)::int as sd, x.e->>2 as ty, case when jsonb_typeof(x.e->3) = 'number' then (x.e->>3)::int end as sl, case when jsonb_typeof(x.e->4) = 'number' then (x.e->>4)::int end as asl
      from m cross join lateral jsonb_array_elements(m.sim->'tl') x(e) where x.e->>2 in ('g', 'i', 's'))
  select distinct on (p.user_id) p.user_id, l.p,
         (select count(*) from e where e.sd = l.sd and e.ty = 'g' and e.sl = l.q)::int,
         (select count(*) from e where e.sd = l.sd and e.ty = 'g' and e.asl = l.q)::int,
         case when l.p = 'OBR' then (select count(*) from e where e.sd = l.sd and e.ty = 'i' and e.sl = l.q) else 0 end::int,
         case when l.p = 'BR' then (select count(*) from e where e.sd <> l.sd and e.ty = 's') else 0 end::int,
         case when l.p in ('BR', 'OBR') and l.ga = 0 then 1 else 0 end,
         case when l.gf > l.ga then 2 when l.gf = l.ga then 1 else 0 end
    from l join public.players p on p.name = l.n
   where not exists (select 1 from public.admins d where d.user_id = p.user_id)
$function$;

-- kolejność na pozycjach: za dzień (p_day) albo za cały sezon. Remis: mniej meczów, więcej wygranych, wyższy dorobek sezonu
create function public.xi_rank(p_season int, p_day date default null)
returns table (user_id uuid, pos text, pts int, games int, w int, g int, a int, iv int, sv int, cs int, lg text, rn int) language sql stable set search_path to ''
as $function$
  with s as (select x.user_id, x.pos, sum(x.pts)::int as pts, count(*)::int as games, sum(x.w)::int as w, sum(x.g)::int as g, sum(x.a)::int as a, sum(x.iv)::int as iv, sum(x.sv)::int as sv, sum(x.cs)::int as cs,
                    (array_agg(x.lg order by x.round desc))[1] as lg
               from public.xi_games x where x.season = p_season and (p_day is null or x.day = p_day) group by x.user_id, x.pos),
  o as (select distinct on (s.user_id) s.*, coalesce((select sum(y.pts) from public.xi_games y where y.season = p_season and y.user_id = s.user_id and y.pos = s.pos), 0) as tot from s order by s.user_id, s.games desc, s.pts desc)
  select o.user_id, o.pos, o.pts, o.games, o.w, o.g, o.a, o.iv, o.sv, o.cs, o.lg,
         row_number() over (partition by o.pos order by o.pts desc, o.games, o.w desc, o.tot desc, o.user_id)::int
    from o
$function$;

create function public.xi_tick() returns int language plpgsql set search_path to ''
as $function$
declare v_today date := (now() at time zone 'Europe/Warsaw')::date; m record; d record; n int := 0;
begin
  perform pg_advisory_xact_lock(7317);
  insert into public.xi_act (user_id, day)
    select p.user_id, v_today from public.players p
     where (p.updated_at at time zone 'Europe/Warsaw')::date = v_today
        or exists (select 1 from public.presence r where r.user_id = p.user_id and (r.at at time zone 'Europe/Warsaw')::date = v_today)
    on conflict do nothing;
  for m in select l.season, l.lg, l.round, l.slot, (l.kickoff at time zone 'Europe/Warsaw')::date as day from public.league_matches l
            where l.hg is not null and l.sim is not null and not exists (select 1 from public.xi_done x where x.season = l.season and x.lg = l.lg and x.round = l.round and x.slot = l.slot)
            order by l.kickoff loop
    insert into public.xi_games (season, round, user_id, day, lg, pos, pts, g, a, iv, sv, cs, w)
      select m.season, m.round, x.user_id, m.day, m.lg, x.pos, 4 * x.g + 3 * x.a + x.iv + x.sv + 4 * x.cs, x.g, x.a, x.iv, x.sv, x.cs, x.w
        from public.xi_match(m.season, m.lg, m.round, m.slot) x
      on conflict do nothing;
    insert into public.xi_done values (m.season, m.lg, m.round, m.slot);
    n := n + 1;
  end loop;
  -- dzień zamykamy po ostatnim meczu; nagrody od ogłoszenia, wcześniejsze dni są tylko historią
  for d in select g.day, max(g.season) as season from public.xi_games g where not exists (select 1 from public.xi_days y where y.day = g.day)
            group by g.day having not exists (select 1 from public.league_matches l where l.hg is null and (l.kickoff at time zone 'Europe/Warsaw')::date = g.day) order by g.day loop
    insert into public.xi_days (day, season) values (d.day, d.season);
    insert into public.xi_day (day, user_id, pos, n, pts, lg, g, a, iv, sv, cs)
      select d.day, r.user_id, r.pos, r.rn, r.pts, r.lg, r.g, r.a, r.iv, r.sv, r.cs from public.xi_rank(d.season, d.day) r where r.pts > 0 and r.rn <= public.xi_slots(r.pos);
    if d.day >= date '2026-12-30' then
      insert into public.rewards (user_id, d)
        select x.user_id, jsonb_build_object('k', 'info', 'pot', 15, 'los', 1, 't', format('Jesteś w Jedenastce dnia! %s pkt w dzisiejszych meczach. Nagroda: talent +15 i losowanie karty.', x.pts))
          from public.xi_day x where x.day = d.day;
    end if;
  end loop;
  return n;
end $function$;

-- dane ekranu Jedenastka dla zalogowanego gracza
create function public.xi_info() returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare u uuid := auth.uid(); v_today date := (now() at time zone 'Europe/Warsaw')::date; v_s int; v_end date; v_rd int; v_left int; v_need int; v_day date; r jsonb;
begin
  if not public.rpc_ok('xi', 60) or not exists (select 1 from public.players p where p.user_id = u) then return null; end if;
  select season into v_s from public.league_meta;
  select (max(kickoff) at time zone 'Europe/Warsaw')::date into v_end from public.league_matches where season = v_s;
  select coalesce(max(round), 0) into v_rd from public.xi_games where season = v_s;
  v_left := 30 - v_rd; v_need := public.xi_need(v_s);
  select max(day) into v_day from public.xi_days;
  with k as materialized (select z.*, p.name, (select count(*) from public.xi_act t where t.user_id = z.user_id and t.day > v_end - 15)::int as act,
                 exists (select 1 from public.xi_act t where t.user_id = z.user_id and t.day = v_today) as td
            from public.xi_rank(v_s) z join public.players p on p.user_id = z.user_id),
  -- kto nie zdąży już spełnić warunków, nie zajmuje miejsca
  q as materialized (select k.*, row_number() over (partition by k.pos order by k.rn)::int as pl from k
         where k.pts > 0 and k.games + v_left >= 15 and k.act + greatest(0, v_end - v_today) + case when k.td then 0 else 1 end >= v_need)
  select jsonb_build_object('s', v_s, 'rd', v_rd, 'end', v_end, 'need', v_need,
    'xi', (select coalesce(jsonb_agg(jsonb_build_array(q.name, q.pos, q.pl, q.pts, q.lg, q.g, q.a, q.iv, q.sv, q.cs, q.games, q.user_id = u) order by q.pos, q.pl), '[]'::jsonb) from q where q.pl <= public.xi_slots(q.pos)),
    'rk', (select coalesce(jsonb_object_agg(z.pos, z.l), '{}'::jsonb) from (select q.pos, jsonb_agg(jsonb_build_array(q.name, q.pl, q.pts, q.lg, q.g, q.a, q.iv, q.sv, q.cs, q.games, q.user_id = u) order by q.pl) as l from q where q.pl <= 10 or q.user_id = u group by q.pos) z),
    'me', (select jsonb_build_object('pos', k.pos, 'pts', k.pts, 'games', k.games, 'pl', (select q.pl from q where q.user_id = u), 'cut', (select min(q.pts) from q where q.pos = k.pos and q.pl <= public.xi_slots(k.pos) having count(*) = public.xi_slots(k.pos))) from k where k.user_id = u),
    'act', (select count(*) from public.xi_act t where t.user_id = u and t.day > v_end - 15),
    'dn', (select count(*) from public.xi_day x where x.user_id = u),
    'day', v_day,
    'dl', (select coalesce(jsonb_agg(jsonb_build_array(p.name, x.pos, x.n, x.pts, x.lg, x.g, x.a, x.iv, x.sv, x.cs, 0, x.user_id = u) order by x.pos, x.n), '[]'::jsonb) from public.xi_day x join public.players p on p.user_id = x.user_id where x.day = v_day)) into r;
  return r;
end $function$;

revoke all on function public.xi_slots(text), public.xi_need(int), public.xi_match(int, text, smallint, smallint), public.xi_rank(int, date), public.xi_tick(), public.xi_info() from public, anon, authenticated;
grant execute on function public.xi_slots(text), public.xi_need(int), public.xi_match(int, text, smallint, smallint), public.xi_rank(int, date), public.xi_tick() to service_role;
grant execute on function public.xi_info() to authenticated;
select cron.schedule('xi-tick', '1-59/5 * * * *', 'select public.xi_tick()');
