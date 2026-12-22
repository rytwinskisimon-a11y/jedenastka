-- Sparing: około 5 minut przygotowań przed meczem (2026-12-22).
-- Po umówieniu sparingu (klub AI albo przyjęte zaproszenie) mecz dostaje godzinę startu: pełna minuta, 5-6 minut od teraz,
-- i znacznik prep. Z wybiciem tej godziny spar_kick liczy mecz od nowa z aktualnych składów i taktyk obu klubów.
-- spar_kick woła spar_tick (czyli każde żądanie sparingowe i league_tick) oraz zadanie w tle 'spar-kick' co minutę.
-- spar_prep zwraca dane do ekranu przygotowań: start, gospodarz, ustawienie i siła linii rywala (bez jego taktyki).
-- W przygotowaniach meczu nie ma na liście „Na żywo” i nie działają zmiany meczowe (mlive).
-- spar_block: okno wokół meczu o stawkę wydłużone z 16 do 22 minut w przód.
-- Do 25 grudnia 2026 włącznie limit to 2 sparingi dziennie (spar_limit), od 26 grudnia znów 1.
-- Pełna treść funkcji: spar_ko, spar_kick, spar_prep, spar_limit oraz zmiany w spar_api, spar_tick, spar_block
-- i player_api_solo_in są w bazie (migracje sparing_przygotowanie_5_minut i sparingi_limit_2_do_startu_sezonu).
alter table public.spar_matches add column if not exists prep boolean not null default false;
create or replace function public.spar_ko() returns timestamptz language sql stable set search_path to '' as $f$
  select date_trunc('minute', now()) + interval '6 minutes' $f$;
create or replace function public.spar_limit() returns integer language sql stable set search_path to '' as $f$
  select case when (now() at time zone 'Europe/Warsaw')::date < date '2026-12-26' then 2 else 1 end $f$;
-- select cron.schedule('spar-kick', '* * * * *', 'select public.spar_kick()');
