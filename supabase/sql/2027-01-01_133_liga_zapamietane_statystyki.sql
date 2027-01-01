-- league_info: statystyki ligi (strzelcy, asysty, kartki...) liczone raz na nowy wynik i trzymane w api_cache pod kluczem st:<liga>:<sezon>.
-- Klucz wersji: liczba rozegranych meczów i czas ostatniego. Czas wejścia do Ligi spadł z ok. 380-450 ms do 140-190 ms.
do $p$ declare s text; n text; begin
  s := pg_get_functiondef((select oid from pg_proc where proname = 'league_info' and pronamespace = 'public'::regnamespace));
  n := replace(s, 'v_lg text;', 'v_lg text; v_st jsonb; v_key text; v_ver text;');
  if n = s then raise exception 'brak 1'; end if; s := n;
  n := replace(s, $a$  ref := public.league_ref(v_lg);$a$, $a$  ref := public.league_ref(v_lg);
  -- statystyki ligi zmieniają się tylko po meczu, więc liczymy je raz na nowy wynik
  v_key := 'st:' || v_lg || ':' || v_season;
  select count(*) || ':' || coalesce(max(m.played_at)::text, '') into v_ver from public.league_matches m where m.lg = v_lg and m.season = v_season and m.hg is not null;
  select c.v->'d' into v_st from public.api_cache c where c.k = v_key and c.v->>'n' = v_ver;
  if v_st is null then
    v_st := public.league_stats(v_lg, v_season);
    insert into public.api_cache as c (k, v, at) values (v_key, jsonb_build_object('n', v_ver, 'd', v_st), now()) on conflict (k) do update set v = excluded.v, at = excluded.at;
  end if;$a$);
  if n = s then raise exception 'brak 2'; end if; s := n;
  n := replace(s, $a$'stats', public.league_stats(v_lg, v_season)$a$, $a$'stats', v_st$a$);
  if n = s then raise exception 'brak 3'; end if; execute n;
end $p$;
