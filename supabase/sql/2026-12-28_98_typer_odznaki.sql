-- Odznaki typera: liczba miejsc 1, 2, 3 i Strzałów tygodnia. Trafiają do profilu gracza (pole tpa) i do typera (pole aw).
create function public.tip_aw(p_uid uuid) returns jsonb language sql stable set search_path to ''
as $$ select case when count(*) > 0 then jsonb_build_array(count(*) filter (where a.pl = 1), count(*) filter (where a.pl = 2), count(*) filter (where a.pl = 3), count(*) filter (where a.pl = 0)) end from public.tip_awards a where a.user_id = p_uid $$;
revoke all on function public.tip_aw(uuid) from public, anon, authenticated;
do $m$ declare d text := pg_get_functiondef('public.player_api_pf'::regproc); a text := '      ''trk'', (select coalesce(sum('; begin
 if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'pf: nie znaleziono miejsca'; end if;
 execute replace(d, a, '      ''tpa'', public.tip_aw(s.uid),
' || a); end $m$;
do $m$ declare d text := pg_get_functiondef('public.tip_info()'::regprocedure); a text := '    ''pw'', (select coalesce('; begin
 if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'info: nie znaleziono miejsca'; end if;
 execute replace(d, a, '    ''aw'', public.tip_aw(u),
' || a); end $m$;
