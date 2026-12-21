-- wynik meczu na żywo bez zdradzania trwającej akcji: gole z zakończonych minut
create or replace function public.match_score(p_sim jsonb, p_kickoff timestamp with time zone)
 returns jsonb language sql stable set search_path to '' as $function$
  select jsonb_build_array(count(*) filter (where e->>1 = '0'), count(*) filter (where e->>1 = '1'))
    from jsonb_array_elements(coalesce(p_sim->'tl', '[]'::jsonb)) e where e->>2 = 'g' and (e->>0)::int < floor(extract(epoch from now() - p_kickoff) / 10)
$function$;
revoke all on function public.match_score(jsonb, timestamp with time zone) from public, anon, authenticated;
grant execute on function public.match_score(jsonb, timestamp with time zone) to service_role;

-- mecze na żywo w jednym miejscu: lista trwających meczów ligi, pucharu i sparingów oraz podgląd wybranego meczu
do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.player_api(uuid,text,jsonb,boolean)'::regprocedure);
  n := replace(d, $a$  if p_op in ('spar', 'sparinfo') then$a$, $b$  if p_op = 'live' then
    if not p_commit then return jsonb_build_object('ok', true); end if;
    perform public.spar_tick();
    return jsonb_build_object('ok', true, 'data', jsonb_build_object('live', (select coalesce(jsonb_agg(z.x order by z.ko, z.o, z.x->>'hn'), '[]'::jsonb) from (
      select jsonb_build_object('k', 'l', 'c', lm.lg, 'r', lm.round, 's', lm.slot, 'ko', floor(extract(epoch from lm.kickoff)), 'hn', hc.name, 'an', ac.name, 'sc', public.match_score(lm.sim, lm.kickoff)) as x, lm.kickoff as ko, 1 as o
        from public.league_matches lm join public.clubs hc on hc.id = lm.home join public.clubs ac on ac.id = lm.away where lm.hg is null and lm.sim is not null and lm.kickoff <= now()
      union all select jsonb_build_object('k', 'c', 'c', km.comp, 'r', km.round, 's', km.slot, 'ko', floor(extract(epoch from km.kickoff)), 'hn', hc.name, 'an', ac.name, 'sc', public.match_score(km.sim, km.kickoff)), km.kickoff, 2
        from public.cup_matches km join public.clubs hc on hc.id = km.home join public.clubs ac on ac.id = km.away where km.hg is null and km.sim is not null and km.kickoff <= now()
      union all select jsonb_build_object('k', 's', 'id', sm.id, 'c', hc.lg, 'ko', floor(extract(epoch from sm.kickoff)), 'hn', hc.name, 'an', sm.opp_name, 'sc', public.match_score(sm.sim, sm.kickoff)), sm.kickoff, 3
        from public.spar_matches sm join public.clubs hc on hc.id = sm.club where sm.hg is null) z)));
  end if;
  if p_op = 'livematch' then
    if not p_commit then return jsonb_build_object('ok', true); end if;
    perform public.spar_tick();
    if p_arg->>'k' = 's' and (p_arg->>'id') ~ '^[0-9]{1,12}$' then
      select jsonb_build_object('k', 's', 'id', sm.id, 'c', hc.lg, 'hn', hc.name, 'an', sm.opp_name,
          'row', jsonb_build_array(0, 0, floor(extract(epoch from sm.kickoff)), sm.club, sm.opp, sm.hg, sm.ag, null, public.match_pub(sm.sim, sm.hg, sm.kickoff))) into mrow
        from public.spar_matches sm join public.clubs hc on hc.id = sm.club where sm.id = (p_arg->>'id')::bigint;
    elsif p_arg->>'k' = 'l' and (p_arg->>'c') ~ '^[A-Z]{2}$' and (p_arg->>'r') ~ '^[0-9]{1,3}$' and (p_arg->>'s') ~ '^[0-9]{1,3}$' then
      select jsonb_build_object('k', 'l', 'c', lm.lg, 'r', lm.round, 's', lm.slot, 'hn', hc.name, 'an', ac.name,
          'row', jsonb_build_array(lm.round, lm.slot, floor(extract(epoch from lm.kickoff)), lm.home, lm.away, lm.hg, lm.ag, null, public.match_pub(lm.sim, lm.hg, lm.kickoff))) into mrow
        from public.league_matches lm join public.clubs hc on hc.id = lm.home join public.clubs ac on ac.id = lm.away
       where lm.lg = p_arg->>'c' and lm.season = (select season from public.league_meta) and lm.round = (p_arg->>'r')::int and lm.slot = (p_arg->>'s')::int;
    elsif p_arg->>'k' = 'c' and (p_arg->>'c') ~ '^[A-Z]{2}$' and (p_arg->>'r') ~ '^[0-9]{1,3}$' and (p_arg->>'s') ~ '^[0-9]{1,3}$' then
      select jsonb_build_object('k', 'c', 'c', km.comp, 'r', km.round, 's', km.slot, 'hn', hc.name, 'an', ac.name,
          'row', jsonb_build_array(km.round, km.slot, floor(extract(epoch from km.kickoff)), km.home, km.away, km.hg, km.ag, null, public.match_pub(km.sim, km.hg, km.kickoff))) into mrow
        from public.cup_matches km join public.clubs hc on hc.id = km.home join public.clubs ac on ac.id = km.away
       where km.comp = p_arg->>'c' and km.season = (select season from public.league_meta) and km.round = (p_arg->>'r')::int and km.slot = (p_arg->>'s')::int;
    end if;
    if mrow is null or jsonb_typeof(mrow->'row'->8) <> 'object' then return jsonb_build_object('ok', false, 'err', 'Tego meczu nie da się już obejrzeć.'); end if;
    return jsonb_build_object('ok', true, 'data', jsonb_build_object('lm', mrow));
  end if;
  if p_op in ('spar', 'sparinfo') then$b$);
  if n = d then raise exception 'player_api: brak miejsca na mecze na żywo'; end if;
  execute n;
end $patch$;
