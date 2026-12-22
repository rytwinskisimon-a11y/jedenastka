-- Zawodnicy komputera mają formę, tak jak gracze: od 70% do 100%, faluje w rytmie kilku dni, inaczej u każdego zawodnika.
-- Forma mnoży siłę tak samo jak u gracza (50% siły przy formie 0, 100% przy pełnej). Skład automatyczny wybiera najmocniejszych
-- w danej chwili, więc zmęczony zawodnik siada na ławce, a wypoczęty rezerwowy wchodzi do jedenastki: tak komputer pilnuje formy.
-- Forma zmienia się o 03:00 i 15:00 UTC, czyli między kolejkami: to, co widać w składzie rano, gra w kolejce południowej.
-- Średnia siła drużyn komputera zostaje bez zmian (mnożnik bazowy 1,03 zamiast 0,96 wyrównuje średnią formę 85%).
create or replace function public.bot_form(p_club smallint, p_slot int, p_at timestamptz default now()) returns int
language sql stable set search_path to '' as $f$
  select (70 + round(15 * (1 + sin(2 * pi() * (floor((extract(epoch from p_at) - 10800) / 43200) / (2.0 * (3 + (h.a % 4))) + (h.b % 1000) / 1000.0)))))::int
  from (select ('x' || substr(md5(p_club::text || ':f' || p_slot::text), 1, 6))::bit(24)::int as a, ('x' || substr(md5(p_club::text || ':g' || p_slot::text), 1, 6))::bit(24)::int as b) h
$f$;
revoke all on function public.bot_form(smallint, int, timestamptz) from public, anon, authenticated;
grant execute on function public.bot_form(smallint, int, timestamptz) to service_role;
-- W club_team (zmiana przez podmianę fragmentów istniejącej funkcji): zawodnik komputera dostaje pole f z bot_form,
-- jego siła r jest mnożona przez (0,5 + 0,005 × f) przy bazie 1,03, a pole f trafia do jedenastki i na ławkę.
-- Pełna treść podmiany jest w migracji forma_zawodnikow_komputera w bazie.
