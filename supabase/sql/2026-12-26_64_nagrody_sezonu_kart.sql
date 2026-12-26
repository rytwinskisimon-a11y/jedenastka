-- Pojedynki na karty: ranking i nagrody za cały sezon (15 dni od 26.12.2026) zamiast tygodnia. Punkty to punkty dywizji ze stanu gracza:
-- kdv = trwający sezon, kdvL = wynik ostatniego zakończonego (core.js: kdvAdd, kdvTick). Liczby nagród jak w KDS_RW.
create function public.card_season() returns integer
language sql stable set search_path to '' as $f$
  select greatest(0, ((now() at time zone 'Europe/Warsaw')::date - date '2026-12-26') / 15 + 1)
$f$;
create function public.card_season_rank(p_s integer)
returns table(user_id uuid, pid bigint, name text, pts bigint, wins bigint, fights bigint, r bigint)
language sql stable set search_path to '' as $f$
  select y.*, row_number() over (order by y.pts desc, y.wins desc, y.fights, y.name) from (
    select p.user_id, p.pid, p.name, (k.v->>'p')::numeric::bigint as pts, coalesce((k.v->>'w')::numeric, 0)::bigint as wins, coalesce((k.v->>'g')::numeric, 0)::bigint as fights
    from public.players p
    cross join lateral (select case when p.state->'kdv'->>'s' = p_s::text then p.state->'kdv' when p.state->'kdvL'->>'s' = p_s::text then p.state->'kdvL' end as v) k
    where k.v is not null and coalesce((k.v->>'g')::numeric, 0) > 0
      and not exists (select 1 from public.admins ad where ad.user_id = p.user_id)) y
$f$;
do $m$ declare d text; a text := 'public.card_duel_rank(p_wk)'; begin
  d := pg_get_functiondef('public.card_duel_info(uuid,text)'::regprocedure);
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'inny kod card_duel_info'; end if;
  execute replace(d, a, 'public.card_season_rank(public.card_season())');
end $m$;
-- Dodatek dla najlepszych, raz po zakończeniu sezonu. Warunek: co najmniej 5 pojedynków w sezonie
create function public.card_season_pay() returns integer
language plpgsql set search_path to '' as $f$
declare s integer := public.card_season() - 1; q record; cnt int := 0; tal int; los int;
begin
  if s < 1 then return 0; end if;
  insert into public.card_duel_paid (wk) values ('S' || s) on conflict do nothing;
  if not found then return 0; end if;
  for q in select * from public.card_season_rank(s) k where k.r <= 10 and k.fights >= 5 order by k.r loop
    tal := case when q.r <= 3 then (array[100, 60, 40])[q.r] else 20 end;
    los := case when q.r <= 3 then (array[15, 10, 6])[q.r] else 2 end;
    cnt := cnt + 1;
    insert into public.rewards (user_id, d) values (q.user_id, jsonb_build_object(
      't', format('Pojedynki na karty: %s. miejsce w sezonie %s, %s pkt. Nagroda: talent +%s i %s kart.', q.r, s, q.pts, tal, case when los = 2 then '2 losowania' else los || ' losowań' end),
      'k', 'info', 'pot', tal, 'los', los));
  end loop;
  update public.card_duel_paid set n = cnt where wk = 'S' || s;
  delete from public.card_duels where at < now() - interval '60 days';
  return cnt;
end $f$;
revoke all on function public.card_season(), public.card_season_rank(integer), public.card_season_pay() from public, anon, authenticated;
grant execute on function public.card_season(), public.card_season_rank(integer) to service_role;
select cron.unschedule('card-duel-week');
drop function public.card_duel_week_pay();
drop function public.card_duel_rank(text);
select cron.schedule('card-season', '7,37 * * * *', 'select public.card_season_pay()');
