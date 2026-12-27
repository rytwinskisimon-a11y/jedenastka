-- Klub gracza, który gra w cudzym klubie (WDROŻONE 27 grudnia 2026, migracje `profil_klub_z_listy_klubow`, `strona_startowa_klub_zawodnika`).
-- W zapisie gry (pub.club) klub mają tylko właściciele, więc profil i ranking na stronie startowej pokazywały takim graczom „Bez klubu”.
do $m$
declare d text; a text := '''since'', floor(extract(epoch from s.since) * 1000),'; b text;
begin
  d := pg_get_functiondef('public.player_api_pf(uuid,text,jsonb,boolean)'::regprocedure);
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'brak wzorca'; end if;
  d := replace(d, a, a || '
      ''club'', (select q.name from (select k.name, 1 as o from public.clubs k where k.owner = s.uid
                 union all select k.name, 2 from public.club_members m join public.clubs k on k.id = m.club_id where m.user_id = s.uid) q order by q.o limit 1),');
  execute d;
  d := pg_get_functiondef('public.public_stats()'::regprocedure);
  d := replace(d, 'select p.name, exists(', 'select p.user_id, p.name, exists(');
  d := replace(d, '''club'', t.club)', '''club'', coalesce(t.club, (select k.name from public.club_members m join public.clubs k on k.id = m.club_id where m.user_id = t.user_id limit 1)))');
  execute d;
end $m$;
select public.public_stats_refresh();
