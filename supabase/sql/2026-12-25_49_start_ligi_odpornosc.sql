-- Start ligi: błąd w jednym meczu nie zatrzymuje pozostałych, odczyt ligi nie czeka w kolejce, a szczegóły zakończonych meczów pobiera się dopiero po otwarciu.

-- Mecz liczony bezpiecznie: trzy próby, a gdyby dalej był błąd, grają sami zawodnicy komputera. Wynik jest zawsze.
create or replace function public.sim_safe(p_home smallint, p_away smallint) returns jsonb language plpgsql set search_path to '' as $f$
declare rh numeric := 300; ra numeric := 300; i int;
begin
  for i in 1..3 loop
    begin
      select public.league_ref(c.lg) into rh from public.clubs c where c.id = p_home; select public.league_ref(c.lg) into ra from public.clubs c where c.id = p_away;
      return public.match_sim(public.club_team(p_home, rh), public.club_team(p_away, ra));
    exception when others then
      raise warning 'sim_safe % - % (proba %): %', p_home, p_away, i, sqlerrm;
    end;
  end loop;
  return public.match_sim(public.synth_team(greatest(1, coalesce(rh, 300) * 0.6), '4-4-2'), public.synth_team(greatest(1, coalesce(ra, 300) * 0.6), '4-4-2'));
end $f$;

-- Czy jest coś do zrobienia: mecz do rozpoczęcia albo zakończenia, sparing albo zmiana właściciela klubu
create or replace function public.tick_due() returns boolean language sql stable set search_path to '' as $f$
  select exists(select 1 from public.league_matches where hg is null and ((sim is null and kickoff <= now()) or (sim is not null and kickoff <= now() - interval '15 minutes')))
    or exists(select 1 from public.cup_matches where hg is null and home is not null and away is not null and ((sim is null and kickoff <= now()) or (sim is not null and kickoff <= now() - interval '15 minutes')))
    or exists(select 1 from public.spar_matches where hg is null and ((prep and kickoff <= now()) or kickoff <= now() - interval '15 minutes'))
    or exists(select 1 from public.players p where nullif(btrim(p.pub->>'club'), '') is not null and not exists(select 1 from public.clubs c where c.owner = p.user_id))
    or exists(select 1 from public.clubs c where c.owner is not null and c.joined_at < now() - interval '2 minutes' and not exists(select 1 from public.players p where p.user_id = c.owner and nullif(p.pub->>'club', '') is not null))
$f$;

-- Szczegóły meczu na liście: pełne dla meczu, który trwa albo skończył się przed chwilą; potem tylko znacznik [1] i wynik karnych
create or replace function public.match_pub_l(p_sim jsonb, p_hg integer, p_kickoff timestamptz) returns jsonb language sql stable set search_path to '' as $f$
  select case when p_sim is null then null
    when p_hg is null or p_kickoff > now() - interval '40 minutes' then public.match_pub(p_sim, p_hg, p_kickoff)
    when p_sim ? 'pen' then jsonb_build_array(case when p_kickoff > now() - interval '26 hours' then 1 else 0 end,
      (select count(*) from jsonb_array_elements(p_sim->'pen') e where e->>0 = '0' and e->>2 = '1'), (select count(*) from jsonb_array_elements(p_sim->'pen') e where e->>0 = '1' and e->>2 = '1'))
    when p_kickoff > now() - interval '26 hours' then '[1]'::jsonb end
$f$;
revoke all on function public.sim_safe(smallint, smallint), public.tick_due(), public.match_pub_l(jsonb, integer, timestamptz) from public, anon, authenticated;
grant execute on function public.sim_safe(smallint, smallint), public.tick_due(), public.match_pub_l(jsonb, integer, timestamptz) to service_role;

do $m$ declare d text; x text[]; i int; f text;
begin
  -- liga: bezpieczny mecz, a nagrody, kartki i kontuzje każdego meczu osobno
  select pg_get_functiondef('public.league_tick()'::regprocedure) into d;
  x := array[
    'public.match_sim(public.club_team(m.home, ref), public.club_team(m.away, ref))', 'public.sim_safe(m.home, m.away)',
    'perform public.match_reward(false, m.round, m.home, m.away, g1, g2, null); perform public.match_cards(m.season, m.home, m.away, s); perform public.match_injuries(m.home, m.away, s);',
    'begin perform public.match_reward(false, m.round, m.home, m.away, g1, g2, null); exception when others then raise warning ''nagroda liga % - %: %'', m.home, m.away, sqlerrm; end;
    begin perform public.match_cards(m.season, m.home, m.away, s); perform public.match_injuries(m.home, m.away, s); exception when others then raise warning ''kartki % - %: %'', m.home, m.away, sqlerrm; end;'];
  for i in 1..2 loop
    if (length(d) - length(replace(d, x[2*i-1], ''))) / length(x[2*i-1]) <> 1 then raise exception 'league_tick %', i; end if;
    d := replace(d, x[2*i-1], x[2*i]);
  end loop;
  execute d;
  -- puchar
  select pg_get_functiondef('public.cup_tick()'::regprocedure) into d;
  f := regexp_replace(d, 'public\.match_sim\(public\.club_team\(m\.home, public\.league_ref\(\(select lg from public\.clubs where id = m\.home\)\)\),\s+public\.club_team\(m\.away, public\.league_ref\(\(select lg from public\.clubs where id = m\.away\)\)\)\)', 'public.sim_safe(m.home, m.away)');
  if f = d then raise exception 'cup_tick 1'; end if; d := f;
  if position('perform public.match_reward(true, m.round, m.home, m.away, g1, g2, w);' in d) = 0 then raise exception 'cup_tick 2'; end if;
  execute replace(d, 'perform public.match_reward(true, m.round, m.home, m.away, g1, g2, w);', 'begin perform public.match_reward(true, m.round, m.home, m.away, g1, g2, w); exception when others then raise warning ''nagroda puchar % - %: %'', m.home, m.away, sqlerrm; end;');
  -- sparing, którego nie da się policzyć, grają sami zawodnicy komputera (bez tego nagroda wpadałaby w kółko)
  select pg_get_functiondef('public.spar_kick()'::regprocedure) into d;
  if position('update public.spar_matches set prep = false where id = m.id;' in d) = 0 then raise exception 'spar_kick'; end if;
  execute replace(d, 'update public.spar_matches set prep = false where id = m.id;', 'update public.spar_matches set prep = false, sim = public.match_sim(public.synth_team(300, ''4-4-2''), public.synth_team(300, ''4-4-2'')) where id = m.id;');
  select pg_get_functiondef('public.spar_tick()'::regprocedure) into d;
  if position('where hg is null and kickoff <= now() - interval ''15 minutes'' order by id' in d) = 0 then raise exception 'spar_tick'; end if;
  execute replace(d, 'where hg is null and kickoff <= now() - interval ''15 minutes'' order by id', 'where hg is null and sim is not null and kickoff <= now() - interval ''15 minutes'' order by id');
  -- odczyt ligi: rozgrywa mecze tylko wtedy, gdy jest co, i nie czeka, gdy robi to już kto inny
  select pg_get_functiondef('public.league_info(text)'::regprocedure) into d;
  x := array['perform public.league_tick();', 'if public.tick_due() and pg_try_advisory_xact_lock(7311) then perform public.league_tick(); end if;',
    'public.match_pub(m.sim, m.hg, m.kickoff)', 'public.match_pub_l(m.sim, m.hg, m.kickoff)', 'public.match_pub(k.sim, k.hg, k.kickoff)', 'public.match_pub_l(k.sim, k.hg, k.kickoff)'];
  for i in 1..3 loop
    if (length(d) - length(replace(d, x[2*i-1], ''))) / length(x[2*i-1]) <> 1 then raise exception 'league_info %', i; end if;
    d := replace(d, x[2*i-1], x[2*i]);
  end loop;
  execute d;
end $m$;
