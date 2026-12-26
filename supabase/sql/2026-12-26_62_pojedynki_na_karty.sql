-- Pojedynki na karty: zapis wyników, dane do ekranu, ranking tygodnia i automatyczna wypłata nagród (core.js: kdStart, kdPlay).
create table public.card_duels (
  id bigint generated always as identity primary key,
  wk text not null,
  a uuid not null references auth.users(id) on delete cascade,
  d uuid not null references auth.users(id) on delete cascade,
  a_name text not null, d_name text not null,
  win boolean not null,
  pts_a smallint not null default 0 check (pts_a between 0 and 6),
  pts_d smallint not null default 0 check (pts_d between 0 and 1),
  w smallint not null default 0, l smallint not null default 0,
  at timestamptz not null default now(),
  check (a <> d)
);
create index card_duels_wk_idx on public.card_duels (wk);
create index card_duels_a_idx on public.card_duels (a, at desc);
create index card_duels_d_idx on public.card_duels (d, at desc);
alter table public.card_duels enable row level security;
revoke all on table public.card_duels from public, anon, authenticated;
grant select, insert, update, delete on table public.card_duels to service_role;

create table public.card_duel_paid (wk text primary key, n int not null default 0, at timestamptz not null default now());
alter table public.card_duel_paid enable row level security;
revoke all on table public.card_duel_paid from public, anon, authenticated;
grant select, insert, update, delete on table public.card_duel_paid to service_role;

create function public.card_duel_rank(p_wk text)
returns table(user_id uuid, pid bigint, name text, pts bigint, wins bigint, fights bigint, r bigint)
language sql stable set search_path to '' as $f$
  select y.*, row_number() over (order by y.pts desc, y.wins desc, y.fights, y.name) from (
    select x.u, p.pid, p.name, sum(x.p)::bigint as pts, sum(x.w)::bigint as wins, sum(x.f)::bigint as fights
    from (select a as u, pts_a as p, win::int as w, 1 as f from public.card_duels where wk = p_wk
          union all select d, pts_d, 0, 0 from public.card_duels where wk = p_wk) x
    join public.players p on p.user_id = x.u
    where not exists (select 1 from public.admins ad where ad.user_id = x.u)
    group by x.u, p.pid, p.name having sum(x.p) > 0) y
$f$;

-- Talie rywali liczy serwer gry z kart gracza; do przeglądarki idą tylko nazwa, publiczny numer i pięć kart
create function public.card_duel_info(p_uid uuid, p_wk text) returns jsonb
language sql stable set search_path to '' as $f$
  with rk as (select * from public.card_duel_rank(p_wk))
  select jsonb_build_object(
    'players', (select coalesce(jsonb_agg(jsonb_build_object('id', q.pid::text, 'n', q.name, 'cards', q.cards, 'cl', q.cl, 'deck', q.deck)), '[]'::jsonb) from (
        select p.pid, p.name, p.state->'cards' as cards, p.state->'cl' as cl, p.state->'deck' as deck from public.players p
         where p.user_id <> p_uid and not exists (select 1 from public.admins a where a.user_id = p.user_id)
           and p.updated_at > now() - interval '14 days' and coalesce((p.pub->>'um')::numeric, 0) >= 50
         order by p.updated_at desc limit 200) q),
    'rank', (select coalesce(jsonb_agg(jsonb_build_object('id', k.pid::text, 'n', k.name, 'pts', k.pts, 'w', k.wins, 'f', k.fights, 'r', k.r) order by k.r), '[]'::jsonb) from rk k where k.r <= 50),
    'me', (select jsonb_build_object('id', k.pid::text, 'pts', k.pts, 'w', k.wins, 'f', k.fights, 'r', k.r) from rk k where k.user_id = p_uid),
    'hist', (select coalesce(jsonb_agg(jsonb_build_object('mine', h.a = p_uid, 'n', case when h.a = p_uid then h.d_name else h.a_name end, 'win', h.win, 'pa', h.pts_a, 'pd', h.pts_d, 'w', h.w, 'l', h.l, 'at', h.at) order by h.at desc), '[]'::jsonb) from (
        select * from public.card_duels c where c.a = p_uid or c.d = p_uid order by c.at desc limit 20) h))
$f$;

-- Nagrody za zakończony tydzień, raz: 1. miejsce 20 talentu i 3 losowania, 2. 12 i 2, 3. 8 i 1 (od 10 punktów), miejsca 4-10 po 4 talentu (od 5 punktów)
create function public.card_duel_week_pay() returns integer
language plpgsql set search_path to '' as $f$
declare pw text := to_char(public.week_start() - 7, 'YYYY-FMMM-FMDD'); r record; cnt int := 0; tal int; los int;
begin
  if not exists (select 1 from public.card_duels where wk = pw) then return 0; end if;
  insert into public.card_duel_paid (wk) values (pw) on conflict do nothing;
  if not found then return 0; end if;
  for r in select * from public.card_duel_rank(pw) k where k.r <= 10 order by k.r loop
    tal := case when r.r <= 3 and r.pts >= 10 then (array[20, 12, 8])[r.r] when r.pts >= 5 then 4 else 0 end;
    los := case when r.r <= 3 and r.pts >= 10 then (array[3, 2, 1])[r.r] else 0 end;
    if tal = 0 then continue; end if;
    cnt := cnt + 1;
    insert into public.rewards (user_id, d) values (r.user_id, jsonb_build_object(
      't', format('Pojedynki na karty: %s. miejsce w tygodniu, %s pkt. Nagroda: talent +%s%s.', r.r, r.pts, tal, case los when 0 then '' when 1 then ' i 1 losowanie karty' else format(' i %s losowania kart', los) end),
      'k', 'info', 'pot', tal, 'los', los));
  end loop;
  update public.card_duel_paid set n = cnt where wk = pw;
  delete from public.card_duels where at < now() - interval '60 days';
  return cnt;
end $f$;

revoke all on function public.card_duel_rank(text), public.card_duel_info(uuid, text), public.card_duel_week_pay() from public, anon, authenticated;
grant execute on function public.card_duel_rank(text), public.card_duel_info(uuid, text) to service_role;
select cron.schedule('card-duel-week', '7,37 * * * *', 'select public.card_duel_week_pay()');
