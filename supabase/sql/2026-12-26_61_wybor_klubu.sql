-- Okno „Wybierz klub” dla gracza od 100 um bez klubu: trzy wolne kluby z różnych lig z najbliższym meczem,
-- liczba wszystkich wolnych klubów i liczba klubów graczy z wolnym miejscem w lidze kraju gracza.
create function public.club_pick() returns jsonb
language sql stable security definer set search_path to '' as $f$
  with me as (select p.user_id, coalesce(p.state->>'nat', 'PL') as nat from public.players p where p.user_id = auth.uid()),
  fr as (select c.id, c.lg, c.name from public.clubs c, me where c.owner is null and c.lg is not null and not public.club_top(c.factor)),
  nx as (select f.*, m.kickoff, o.name as opp from fr f cross join lateral (
      select l.kickoff, case when l.home = f.id then l.away else l.home end as oid from public.league_matches l
       where l.season = (select season from public.league_meta) and l.lg = f.lg and f.id in (l.home, l.away) and l.hg is null and l.kickoff > now() + interval '3 minutes'
       order by l.kickoff limit 1) m join public.clubs o on o.id = m.oid),
  one as (select distinct on (nx.lg) nx.* from nx order by nx.lg, nx.kickoff, nx.id),
  top as (select o.* from one o, me order by (o.lg = me.nat) desc, o.kickoff, o.lg limit 3)
  select jsonb_build_object(
    'c', (select coalesce(jsonb_agg(jsonb_build_array(t.id, t.lg, t.name, floor(extract(epoch from t.kickoff)), t.opp) order by t.kickoff, t.lg), '[]'::jsonb) from top t),
    'free', (select count(*) from fr),
    'nat', me.nat,
    'natfree', (select count(*) from fr where fr.lg = me.nat),
    'join', (select count(*) from public.clubs c where c.owner is not null and c.owner <> me.user_id and c.lg = me.nat and not exists (select 1 from public.club_members b where b.club_id = c.id)),
    'ap', (select c.name from public.club_apps a join public.clubs c on c.id = a.club_id where a.user_id = me.user_id order by a.at desc limit 1)) from me
$f$;
revoke all on function public.club_pick() from public, anon;
grant execute on function public.club_pick() to authenticated;
