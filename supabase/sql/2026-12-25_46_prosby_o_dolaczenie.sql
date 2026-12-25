-- Zgłoszenie gracza (25.12): powiadomienie odsyłało do zakładki „Kadra” w profilu klubu, a właściciel szukał jej w swojej zakładce Klub.
-- Prośby są teraz na górze zakładki Klub (clAppBox w ui.js). Prośby graczy, którzy mają już klub, nie są pokazywane.
do $m$
declare d text; a text; b text;
begin
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'player_api';
  a := 'Prośba czeka w profilu klubu, w zakładce Kadra.'; b := 'Prośba czeka na górze zakładki Klub, tam ją przyjmiesz albo odrzucisz.';
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'player_api: brak tekstu'; end if;
  execute replace(d, a, b);
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'league_info';
  a := 'from public.club_apps a join public.players p on p.user_id = a.user_id where a.club_id = c.id)'; b := 'from public.club_apps a join public.players p on p.user_id = a.user_id where a.club_id = c.id and not exists (select 1 from public.clubs oc where oc.owner = a.user_id) and not exists (select 1 from public.club_members om where om.user_id = a.user_id))';
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'league_info: brak miejsca'; end if;
  execute replace(d, a, b);
end $m$;
