-- Lista klubów (clubrank): ósme pole to liczba graczy w klubie poza właścicielem,
-- żeby lista "Dołącz do klubu gracza" od razu pokazywała komplet. Zastosowane 23 grudnia 2026.
do $mig$
declare d text;
begin
  d := pg_get_functiondef('public.player_api_solo_in(uuid,text,jsonb,boolean)'::regprocedure);
  if position('jsonb_build_array(z.id, z.lg, z.name, z.o, z.s, z.tp, z.ad)' in d) = 0 then raise exception 'brak listy pól clubrank'; end if;
  if position('select k.id, k.lg, k.name, (select p.name from public.players p where p.user_id = k.owner) as o,' in d) = 0 then raise exception 'brak zapytania clubrank'; end if;
  d := replace(d, 'jsonb_build_array(z.id, z.lg, z.name, z.o, z.s, z.tp, z.ad)', 'jsonb_build_array(z.id, z.lg, z.name, z.o, z.s, z.tp, z.ad, z.mc)');
  d := replace(d, 'select k.id, k.lg, k.name, (select p.name from public.players p where p.user_id = k.owner) as o,', 'select k.id, k.lg, k.name, (select count(*) from public.club_members cm where cm.club_id = k.id) as mc, (select p.name from public.players p where p.user_id = k.owner) as o,');
  execute d;
  delete from public.api_cache where k = 'clubrank';
end $mig$;
