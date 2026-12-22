-- Liczba goli jak w prawdziwej piłce (2026-12-22).
-- Przed zmianą: 3,63 gola na mecz między klubami komputera (strzały 24,2, celne 8,0, czyli 45% celnych strzałów kończyło się golem)
-- i 4,2-4,6 w meczach z klubem gracza. Liczba strzałów i strzałów celnych była realna, za wysoka była skuteczność.
-- 1) szansa na gol z celnego strzału: stała 0,77 -> 0,56, górna granica 0,75 -> 0,60, dolna 0,08 -> 0,06
-- 2) celność strzału: górna granica 0,80 -> 0,65 (napastnik gracza trafiał w bramkę 82% strzałów i strzelał 1,1 gola na mecz)
-- Po zmianie (630 meczów klubów komputera): 2,61 gola na mecz, remisy 23%, mecze 0:0 6,8%, strzały 23,5, celne 7,7.
-- Mecze z klubem gracza (264): 3,30 gola na mecz.
do $mig$
declare d text; n int; r text[]; pairs text[][] := array[
  array[$q$pg := least(0.75, greatest(0.08, 0.77 * (case kq$q$, $q$pg := least(0.60, greatest(0.06, 0.56 * (case kq$q$],
  array[$q$pacc := least(0.8, greatest(0.25, 0.55 * (case kq$q$, $q$pacc := least(0.65, greatest(0.25, 0.55 * (case kq$q$]];
begin
  d := pg_get_functiondef('public.match_sim(jsonb,jsonb,integer,jsonb)'::regprocedure);
  foreach r slice 1 in array pairs loop
    n := (length(d) - length(replace(d, r[1], ''))) / length(r[1]);
    if n <> 1 then raise exception 'gole: wzorzec występuje % razy, oczekiwano 1', n; end if;
    d := replace(d, r[1], r[2]);
  end loop;
  execute d;
end $mig$;
