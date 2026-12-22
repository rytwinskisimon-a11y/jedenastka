-- Kluby bez właściciela nie są już sztywną drabinką. Każdy ma stałą bazę (clubs.factor), do której dochodzi:
--  * rozwój w sezonie: od -7% do +7% na sezon, inny dla każdego klubu i sezonu, narastający od pierwszej do ostatniej kolejki;
--    rozwój z poprzednich sezonów zostaje, całość mieści się w przedziale 0,45-1,40 siły odniesienia ligi,
--  * forma dnia: od -3% do +3%, osobno na kolejkę południową i wieczorną.
-- Wartości wynikają z numeru klubu, sezonu i daty, więc są te same dla wszystkich graczy i nie wymagają zapisu.
create or replace function public.club_factor(p_id smallint, p_at timestamptz default now()) returns numeric
language sql stable set search_path to '' as $f$
  with m as (select season, starts_on from public.league_meta limit 1),
  c as (select id, factor from public.clubs where id = p_id),
  h as (select c.id, c.factor, m.season, m.starts_on from c, m),
  g as (select coalesce(exp(sum(ln(1 + (((('x' || substr(md5(h.id::text || ':s' || k::text), 1, 6))::bit(24)::int % 1401) - 700) / 10000.0)
            * case when k < h.season then 1 else least(1, greatest(0, (p_at::date - h.starts_on) / 15.0)) end))), 1)::numeric as dev
        from h, generate_series(1, greatest(1, (select season from m))) k)
  select round(least(1.40, greatest(0.45, h.factor * g.dev))
         * (1 + (((('x' || substr(md5(h.id::text || ':d' || to_char(p_at, 'YYYYMMDD') || case when extract(hour from p_at) < 15 then 'a' else 'b' end), 1, 6))::bit(24)::int % 601) - 300) / 10000.0)), 4)
  from h, g
$f$;
revoke all on function public.club_factor(smallint, timestamptz) from public, anon, authenticated;
grant execute on function public.club_factor(smallint, timestamptz) to service_role;
-- league_strength i club_team liczą siłę klubu bez właściciela z club_factor zamiast z samej bazy
do $d$ declare d text; begin
  select pg_get_functiondef('public.league_strength(smallint,numeric)'::regprocedure) into d;
  if position('round(c.factor * p_ref, 1)' in d) = 0 then raise exception 'league_strength: brak wzorca'; end if;
  execute replace(d, 'round(c.factor * p_ref, 1)', 'round(public.club_factor(c.id) * p_ref, 1)');
  select pg_get_functiondef('public.club_team(smallint,numeric)'::regprocedure) into d;
  if position('c.factor * p_ref' in d) = 0 then raise exception 'club_team: brak wzorca'; end if;
  execute replace(d, 'c.factor * p_ref', 'public.club_factor(c.id) * p_ref');
end $d$;
