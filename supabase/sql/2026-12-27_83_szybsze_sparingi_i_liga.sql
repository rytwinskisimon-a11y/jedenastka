-- Siła drużyny (club_team) liczyła się po kilka razy dla każdego klubu, bo planista wstawiał wywołanie w każde miejsce użycia.
-- „offset 0” każe policzyć ją raz. Sparingi: 1884 → 321 ms, liga: 519 → 175 ms, wynik identyczny.
do $m$ declare f record; k int := 0;
begin
  for f in select p.oid, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and p.proname in ('player_api_solo_in', 'spar_api', 'league_info') loop
    execute regexp_replace(pg_get_functiondef(f.oid), ' as t\) t', ' as t offset 0) t', 'g'); k := k + 1;
  end loop;
  if k <> 3 then raise exception 'funkcje: %', k; end if;
end $m$;
