-- Zawodnik nie na swojej pozycji gra z 65% siły (było 75%). Decyzja właściciela. Wartość jest w jednym miejscu; w ui.js odpowiada jej OFFP.
create or replace function public.off_pos() returns numeric language sql immutable set search_path to '' as $f$ select 0.65 $f$;
revoke all on function public.off_pos() from public, anon, authenticated;
grant execute on function public.off_pos() to service_role;
do $p$ declare s text; n text; f text; begin
  foreach f in array array['bench_in', 'club_team_try', 'match_refm', 'player_api_solo_in'] loop
    s := pg_get_functiondef((select oid from pg_proc where proname = f and pronamespace = 'public'::regnamespace));
    n := replace(s, '0.75', 'public.off_pos()');
    if n = s then raise exception 'brak %', f; end if;
    n := replace(replace(n, 'z 75% siły', 'z 65% siły'), 'ze stratą jednej czwartej siły', 'z 65% siły');
    execute n;
  end loop;
end $p$;
