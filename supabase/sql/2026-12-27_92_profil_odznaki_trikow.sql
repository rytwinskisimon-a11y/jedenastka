-- Profil gracza: odznaki za triki. trt = [brązowe (poziom 4-6), srebrne (7-9), złote (10)], każdy trik liczy się raz, w najwyższej odznace.
do $m$
declare d text; a text := $a$      'trk', (select coalesce$a$; n text;
begin
  d := pg_get_functiondef('public.player_api_pf'::regproc);
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'nie znaleziono miejsca'; end if;
  n := $n$      'trt', (select jsonb_build_array(count(*) filter (where v::int between 4 and 6), count(*) filter (where v::int between 7 and 9), count(*) filter (where v::int >= 10))
              from jsonb_each_text(case when jsonb_typeof(s.trl) = 'object' then s.trl else '{}'::jsonb end) e(k, v) where v ~ '^[0-9]{1,3}$'),
$n$;
  execute replace(d, a, n || a);
end $m$;
