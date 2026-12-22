-- Doliczony czas gry. Sędzia dolicza 1-3 minuty do pierwszej połowy i 2-6 do drugiej; w doliczonym czasie gra toczy się normalnie.
-- Mecz dalej trwa 15 minut: jedna minuta meczu trwa odrobinę krócej niż 10 sekund (900 s dzielone przez liczbę minut razem z doliczonymi).
-- W zapisie meczu minuty liczą się po kolei (1..90+doliczone), a pole at = [doliczone w 1. połowie, doliczone w 2. połowie] pozwala pokazać 45+2 albo 90+4.
-- Zmiany zawodników komputera: schodzi najbardziej zmęczony (najniższa forma), a nie losowy.
create or replace function public.match_n(p_sim jsonb) returns int language sql immutable set search_path to '' as $f$ select 90 + coalesce((p_sim->'at'->>0)::int, 0) + coalesce((p_sim->'at'->>1)::int, 0) $f$;
create or replace function public.match_tick(p_sim jsonb, p_kickoff timestamptz) returns int language sql stable set search_path to '' as $f$ select floor(extract(epoch from now() - p_kickoff) * public.match_n(p_sim) / 900)::int $f$;
create or replace function public.match_label(p_t int, p_a1 int) returns text language sql immutable set search_path to '' as $f$ select case when p_t <= 45 then p_t::text when p_t <= 45 + p_a1 then '45+' || (p_t - 45) when p_t - p_a1 <= 90 then (p_t - p_a1)::text else '90+' || (p_t - p_a1 - 90) end $f$;
revoke all on function public.match_n(jsonb), public.match_tick(jsonb, timestamptz), public.match_label(int, int) from public, anon, authenticated;
grant execute on function public.match_n(jsonb), public.match_tick(jsonb, timestamptz), public.match_label(int, int) to service_role;
create function public._patch(p_fn regprocedure, p text[]) returns void language plpgsql as $f$ declare d text; i int; begin d := pg_get_functiondef(p_fn); for i in 0..(array_length(p, 1) / 3 - 1) loop if (length(d) - length(replace(d, p[3 * i + 1], ''))) / length(p[3 * i + 1]) <> p[3 * i + 3]::int then raise exception '% wzorzec %', p_fn, i + 1; end if; d := replace(d, p[3 * i + 1], p[3 * i + 2]); end loop; execute d; end $f$;
select public._patch('public.match_sim(jsonb,jsonb,integer,jsonb)', array[
  $q$tempo numeric := 0;$q$, $q$tempo numeric := 0; ad1 int := 0; ad2 int := 0; nt int := 90;$q$, '1',
  $q$-- komputer ustawia się pod rywala$q$, $q$-- doliczony czas gry: sędzia dolicza 1-3 minuty do pierwszej połowy i 2-6 do drugiej. Losuje się raz, na początku meczu, i zostaje przy przeliczeniach
  if p_prev is not null then ad1 := coalesce((p_prev->'at'->>0)::int, 0); ad2 := coalesce((p_prev->'at'->>1)::int, 0);
  else x := random(); ad1 := case when x < 0.45 then 1 when x < 0.85 then 2 else 3 end; x := random(); ad2 := case when x < 0.15 then 2 when x < 0.45 then 3 when x < 0.75 then 4 when x < 0.92 then 5 else 6 end; end if;
  nt := 90 + ad1 + ad2;
  -- komputer ustawia się pod rywala$q$, '1',
  $q$and p_from >= 61 then$q$, $q$and p_from >= 61 + ad1 then$q$, '1',
  $q$for mi in (p_from + 1)..90 loop$q$, $q$for mi in (p_from + 1)..nt loop$q$, '1',
  $q$if mi in (58, 67, 76) then$q$, $q$if mi - ad1 in (58, 67, 76) then$q$, '1',
  $q$if mi = 61 then$q$, $q$if mi = 61 + ad1 then$q$, '1',
  $q$if mi in (60, 75) then$q$, $q$if mi - ad1 in (60, 75) then$q$, '1',
  $q$if mi = 60 and sc[i]$q$, $q$if mi - ad1 = 60 and sc[i]$q$, '1',
  $q$elsif mi = 75 and sc[i]$q$, $q$elsif mi - ad1 = 75 and sc[i]$q$, '1',
  $q$if mi = 1 or mi = 46 then$q$, $q$if mi = 1 or mi = 46 + ad1 then$q$, '1',
  $q$if p_from < 90 then pe := pe ||$q$, $q$if p_from < nt then pe := pe ||$q$, '1',
  $q$jsonb_build_array(mi, sd - 1, qs[(sd - 1) * 11 + sl]));$q$, $q$jsonb_build_array(mi, sd - 1, qs[(sd - 1) * 11 + sl], public.match_label(mi, ad1)));$q$, '2',
  $q$jsonb_build_array((x_e->>0)::int, i - 1, (x_e->>3)::int));$q$, $q$jsonb_build_array((x_e->>0)::int, i - 1, (x_e->>3)::int, public.match_label((x_e->>0)::int, ad1)));$q$, '1',
  $q$return jsonb_build_object('hg', sc[1],$q$, $q$return jsonb_build_object('at', jsonb_build_array(ad1, ad2), 'hg', sc[1],$q$, '1',
  $q$for j in 1..6 loop$q$, $q$for j in 1..10 loop$q$, '1',
  $q$sl := 2 + floor(random() * 10)::int;$q$, $q$sl := (select cand from generate_series(2, 11) cand order by coalesce((T[i]->'xi'->(cand - 1)->>'f')::numeric, 100), (T[i]->'xi'->(cand - 1)->>'r')::numeric, cand offset j - 1 limit 1);$q$, '1']);
select public._patch('public.match_pub(jsonb,integer,timestamptz)', array[
  $q$floor(extract(epoch from now() - p_kickoff) / 10)::int$q$, $q$public.match_tick(p_sim, p_kickoff)$q$, '4',
  $q$floor(extract(epoch from now() - p_kickoff) / 10)$q$, $q$public.match_tick(p_sim, p_kickoff)$q$, '1']);
select public._patch('public.match_score(jsonb,timestamptz)', array[
  $q$floor(extract(epoch from now() - p_kickoff) / 10)$q$, $q$public.match_tick(p_sim, p_kickoff)$q$, '1']);
select public._patch('public.league_stats(text,integer)', array[
  $q$length(coalesce(m.sim->>'ps', '')) = 270)$q$, $q$length(coalesce(m.sim->>'ps', '')) >= 270)$q$, '1',
  $q$cross join generate_series(1, 90) g$q$, $q$cross join generate_series(1, length(mm.ps) / 3) g$q$, '1']);
select public._patch('public.player_api_solo_in(uuid,text,jsonb,boolean)', array[
  $q$cur := least(89, greatest(1, floor(extract(epoch from now() - m.kickoff) / 10)::int));$q$, $q$cur := least(public.match_n(s) - 1, greatest(1, public.match_tick(s, m.kickoff)));$q$, '1',
  $q$'hn', hc.name, 'an', ac.name, 'sc', public.match_score(lm.sim, lm.kickoff))$q$, $q$'hn', hc.name, 'an', ac.name, 'sc', public.match_score(lm.sim, lm.kickoff), 'at', lm.sim->'at')$q$, '1',
  $q$'hn', hc.name, 'an', ac.name, 'sc', public.match_score(km.sim, km.kickoff))$q$, $q$'hn', hc.name, 'an', ac.name, 'sc', public.match_score(km.sim, km.kickoff), 'at', km.sim->'at')$q$, '1',
  $q$'hn', hc.name, 'an', sm.opp_name, 'sc', public.match_score(sm.sim, sm.kickoff))$q$, $q$'hn', hc.name, 'an', sm.opp_name, 'sc', public.match_score(sm.sim, sm.kickoff), 'at', sm.sim->'at')$q$, '1',
  $q$minuty. Zmiany taktyki w tym meczu: %s z 3.', cur + 1,$q$, $q$minuty. Zmiany taktyki w tym meczu: %s z 3.', public.match_label(cur + 1, coalesce((s->'at'->>0)::int, 0)),$q$, '1',
  $q$Zmiany w tym meczu: %s z 3.', cur, pl.name,$q$, $q$Zmiany w tym meczu: %s z 3.', public.match_label(cur, coalesce((s->'at'->>0)::int, 0)), pl.name,$q$, '1']);
drop function public._patch(regprocedure, text[]);