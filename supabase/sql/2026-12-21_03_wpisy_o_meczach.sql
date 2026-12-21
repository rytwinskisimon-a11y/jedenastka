do $patch$
declare d text; n text; ins text;
begin
  d := pg_get_functiondef('public.player_api(uuid,text,jsonb,boolean)'::regprocedure);
  n := replace(d, 'jsonb_build_object(''en'', 10)', 'jsonb_build_object(''en'', 10, ''log'', format(''Rozpoczął się sparing: %s – %s. Mecz trwa 15 minut.'', c.name, oname))');
  if n = d then raise exception 'player_api: brak miejsca na wpis o sparingu'; end if;
  execute n;
  ins := E'\n    insert into public.rewards(user_id, d) select u.uid, jsonb_build_object(''k'', ''info'', ''t'', format(''%s: %s – %s. Mecz trwa 15 minut.'', v_what, (select name from public.clubs where id = m.home), (select name from public.clubs where id = m.away)))'
      || E'\n      from public.clubs c cross join lateral (select c.owner as uid union all select cm.user_id from public.club_members cm where cm.club_id = c.id) u where c.id in (m.home, m.away) and c.owner is not null;';
  d := pg_get_functiondef('public.league_tick()'::regprocedure);
  n := replace(d, 'delete from public.bans where club in (m.home, m.away) and at < m.kickoff;', 'delete from public.bans where club in (m.home, m.away) and at < m.kickoff;' || replace(ins, 'v_what', '''Rozpoczął się mecz ligowy, kolejka '' || m.round'));
  if n = d then raise exception 'league_tick: brak miejsca na wpis o meczu'; end if;
  execute n;
  d := pg_get_functiondef('public.cup_tick()'::regprocedure);
  n := replace(d, 'public.league_ref((select lg from public.clubs where id = m.away))))' || E'\n' || '     where comp = m.comp and season = m.season and round = m.round and slot = m.slot;',
    'public.league_ref((select lg from public.clubs where id = m.away))))' || E'\n' || '     where comp = m.comp and season = m.season and round = m.round and slot = m.slot;' || replace(ins, 'v_what', '''Rozpoczął się mecz pucharowy'''));
  if n = d then raise exception 'cup_tick: brak miejsca na wpis o meczu'; end if;
  execute n;
end $patch$;
