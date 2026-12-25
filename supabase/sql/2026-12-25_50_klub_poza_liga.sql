-- Klub administracji gra poza ligą: ma własny wiersz bez ligi (lg = null), a jego miejsce w lidze i pucharze zajmuje klub komputera.
-- Klub bez ligi ma budynki, skład i sparingi. Nie ma go w tabeli, terminarzu, pucharze, rankingu klubów ani na rynku transferowym.
alter table public.clubs alter column lg drop not null;
do $m$ declare c record; d text; nid smallint;
begin
  for c in select k.* from public.clubs k join public.admins a on a.user_id = k.owner where k.lg is not null loop
    if exists(select 1 from public.league_matches where c.id in (home, away) and (sim is not null or hg is not null)) then raise exception 'sezon juz trwa'; end if;
    select greatest(1000, coalesce(max(id), 0)) + 1 into nid from public.clubs;
    update public.clubs set owner = null, name = bot_name, joined_at = null, descr = null, crest = null, stage = 0 where id = c.id;
    insert into public.clubs(id, name, bot_name, factor, owner, joined_at, lg, cap, descr, crest, stage)
      values (nid, c.name, 'Klub poza ligą ' || nid, c.factor, c.owner, c.joined_at, null, c.cap, c.descr, c.crest, c.stage);
    update public.spar_matches set club = nid where club = c.id; update public.spar_matches set opp = nid where pvp and opp = c.id;
    update public.spar_invites set from_club = nid where from_club = c.id; update public.spar_invites set to_club = nid where to_club = c.id;
    update public.club_signings set club = nid where club = c.id; delete from public.club_apps where club_id = c.id;
    delete from public.bans where club = c.id;
  end loop;
  delete from public.api_cache where k = 'clubrank';
  select pg_get_functiondef('public.market_api(uuid,text,jsonb,boolean)'::regprocedure) into d;
  if position('  if p_op = ''mkinfo'' then' in d) = 0 then raise exception 'market_api'; end if;
  execute replace(d, '  if p_op = ''mkinfo'' then', '  if c.lg is null then return jsonb_build_object(''ok'', false, ''err'', ''Rynek transferowy działa dla klubów, które grają w lidze.''); end if;
  if p_op = ''mkinfo'' then');
end $m$;
