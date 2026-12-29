-- Sparingi od nowa: poziom rywala i nagrody zależne od niego, bez utraty formy, wyzwanie klubu gracza bez czekania na zgodę, mecz od razu albo po 5 minutach.
-- Wyzwany klub nie zużywa limitu, nic nie traci i dostaje wynik w powiadomieniu. Jeden klub można wyzwać najwyżej 3 razy dziennie.
alter table public.spar_matches add column if not exists lv smallint;

create or replace function public.spar_str(t jsonb) returns numeric language sql immutable set search_path to '' as $f$
  select ((t->>'A')::numeric + (t->>'D')::numeric + (t->>'M')::numeric) / 3 $f$;

-- poziom rywala: 0 łatwy, 1 równy, 2 trudny; p_tol daje zapas na drobne poprawki składu po umówieniu meczu
create or replace function public.spar_lv(p_own numeric, p_opp numeric, p_tol numeric default 0) returns int language sql immutable set search_path to '' as $f$
  select case when p_own is null or p_own <= 0 then 1 when p_opp / p_own >= 1.1 - p_tol then 2 when p_opp / p_own >= 0.9 - p_tol then 1 else 0 end $f$;

-- nagroda dla klubu, który wyzwał: w = stawka za punkt energii razy tyle, pot = talent, los = losowania kart
create or replace function public.spar_rw(p_lv int, p_res text) returns jsonb language sql immutable set search_path to '' as $f$
  select case p_res
    when 'w' then case p_lv when 2 then '{"w":30,"pot":5,"los":2}'::jsonb when 1 then '{"w":20,"pot":2,"los":0}'::jsonb else '{"w":10,"pot":1,"los":0}'::jsonb end
    when 'd' then case p_lv when 2 then '{"w":15,"pot":1,"los":0}'::jsonb when 1 then '{"w":8,"pot":0,"los":0}'::jsonb else '{"w":4,"pot":0,"los":0}'::jsonb end
    else case p_lv when 2 then '{"w":5,"pot":0,"los":0}'::jsonb when 1 then '{"w":3,"pot":0,"los":0}'::jsonb else '{"w":2,"pot":0,"los":0}'::jsonb end end $f$;

create or replace function public.spar_chal_max() returns int language sql immutable set search_path to '' as $f$ select 3 $f$;
create or replace function public.spar_chal(p_club int) returns int language sql stable set search_path to '' as $f$
  select count(*)::int from public.spar_matches sm where sm.pvp and sm.opp = p_club and (sm.kickoff at time zone 'Europe/Warsaw')::date = (now() at time zone 'Europe/Warsaw')::date $f$;

create or replace function public.spar_limit() returns integer language sql stable set search_path to '' as $f$ select 1 $f$;

-- liczy się tylko sparing, który klub sam umówił: bycie wyzwanym niczego nie blokuje
create or replace function public.spar_block(p_club integer, p_uid uuid) returns text language plpgsql set search_path to '' as $function$
begin
  if exists(select 1 from public.spar_matches sm where sm.hg is null and sm.club = p_club) then return 'gra'; end if;
  if exists(select 1 from public.league_matches lm where lm.hg is null and (lm.home = p_club or lm.away = p_club) and lm.kickoff between now() - interval '16 minutes' and now() + interval '22 minutes')
     or exists(select 1 from public.cup_matches km where km.hg is null and (km.home = p_club or km.away = p_club) and km.kickoff between now() - interval '16 minutes' and now() + interval '22 minutes') then return 'mecz'; end if;
  if (select count(*) from public.spar_matches sm where sm.club = p_club and (sm.kickoff at time zone 'Europe/Warsaw')::date = (now() at time zone 'Europe/Warsaw')::date) >= public.spar_limit()
     and not exists(select 1 from public.admins ad where ad.user_id = p_uid) then return 'limit'; end if;
  return null;
end $function$;

create or replace function public.spar_kick() returns integer language plpgsql set search_path to '' as $function$
declare m record; h jsonb; a jsonb; q numeric; n int := 0; hl text; ol text;
begin
  for m in select * from public.spar_matches where prep and kickoff <= now() order by id for update skip locked loop
    begin
      select k.lg into hl from public.clubs k where k.id = m.club;
      h := public.club_team(m.club, public.league_ref(hl)) - 'tc';
      if m.pvp then
        select k.lg into ol from public.clubs k where k.id = m.opp;
        a := public.club_team(m.opp, public.league_ref(ol)) - 'tc';
      elsif m.opp > 0 then a := public.club_team(m.opp, public.league_ref(hl)) || jsonb_build_object('own', false);
      else
        select avg((e->>'r')::numeric) into q from jsonb_array_elements(h->'xi') e;
        a := public.synth_team(greatest(1, q * (case m.opp when -1 then 0.6 else 1.5 end)), case m.opp when -1 then '4-4-2' else '4-3-3' end);
      end if;
      -- poziom liczy się ze składu na boisku, więc osłabienie drużyny tylko na chwilę umawiania nic nie daje
      update public.spar_matches set sim = public.match_sim(h, a), prep = false,
        lv = least(coalesce(m.lv, 0), public.spar_lv(public.spar_str(h), public.spar_str(a), 0.05)) where id = m.id;
    exception when others then
      update public.spar_matches set prep = false, sim = public.match_sim(public.synth_team(300, '4-4-2'), public.synth_team(300, '4-4-2')) where id = m.id;
    end;
    n := n + 1;
  end loop;
  return n;
end $function$;

create or replace function public.spar_tick() returns integer language plpgsql set search_path to '' as $function$
declare m record; u record; g1 int; g2 int; n int := 0; hn text; res text; sl int; rw jsonb; dr text;
begin
  perform public.spar_kick();
  for m in select * from public.spar_matches where hg is null and sim is not null and kickoff <= now() - interval '15 minutes' order by id for update skip locked loop
    g1 := (m.sim->>'hg')::int; g2 := (m.sim->>'ag')::int;
    update public.spar_matches set hg = g1, ag = g2 where id = m.id;
    select name into hn from public.clubs where id = m.club;
    res := case when g1 = g2 then 'd' when g1 > g2 then 'w' else 'l' end;
    rw := public.spar_rw(coalesce(m.lv, 0), res);
    for u in select c.owner as uid, true as own from public.clubs c where c.id = m.club and c.owner is not null
             union all select cm.user_id, false from public.club_members cm where cm.club_id = m.club loop
      sl := null;
      select t.ord::int - 1 into sl from jsonb_array_elements_text(m.sim->'u'->0) with ordinality t(x, ord) where t.x = u.uid::text limit 1;
      continue when sl is null and not u.own;
      insert into public.rewards(user_id, d) values (u.uid, jsonb_build_object(
        't', format('Sparing: %s %s:%s %s.%s', hn, g1, g2, m.opp_name, case when sl is null then '' else ' Grałeś w tym meczu.' end),
        'k', case res when 'w' then 'win' when 'd' then 'draw' else 'loss' end, 'zg', case when u.own then 1 else 0 end) || rw
        || case when u.own then jsonb_build_object('sp', 1) else '{}'::jsonb end);
    end loop;
    if m.pvp then
      dr := case res when 'l' then 'Wygraliście' when 'd' then 'Remis' else 'Tym razem lepsi byli goście' end;
      insert into public.rewards(user_id, d) select c.owner, jsonb_build_object('k', 'info', 'w', case when res = 'w' then 0 else 5 end,
        't', format('Klub %s wyzwał Was na sparing: %s:%s. %s. Forma i limit sparingów bez zmian.', hn, g2, g1, dr)) from public.clubs c where c.id = m.opp and c.owner is not null;
    end if;
    n := n + 1;
  end loop;
  return n;
end $function$;

create or replace function public.spar_prep(p_club integer) returns jsonb language plpgsql stable set search_path to '' as $function$
declare m record; ml text; oc record; h jsonb; t jsonb; q numeric; oname text; own_name text;
begin
  select sm.* into m from public.spar_matches sm where sm.prep and sm.hg is null and sm.kickoff > now() and sm.club = p_club order by sm.id desc limit 1;
  if m.id is null then return null; end if;
  select k.lg into ml from public.clubs k where k.id = p_club;
  if m.opp > 0 then
    select k.id, k.lg, k.name, k.owner into oc from public.clubs k where k.id = m.opp;
    t := public.club_team(m.opp, public.league_ref(case when m.pvp then oc.lg else ml end));
    oname := oc.name; select p.name into own_name from public.players p where p.user_id = oc.owner;
  else
    h := public.club_team(p_club::smallint, public.league_ref(ml));
    select avg((e->>'r')::numeric) into q from jsonb_array_elements(h->'xi') e;
    t := public.synth_team(greatest(1, q * (case m.opp when -1 then 0.6 else 1.5 end)), case m.opp when -1 then '4-4-2' else '4-3-3' end);
    oname := m.opp_name;
  end if;
  return jsonb_build_object('id', m.id, 'ko', floor(extract(epoch from m.kickoff)), 'home', true, 'pvp', m.pvp, 'oid', m.opp, 'on', oname, 'oo', own_name, 'lv', m.lv,
    'ot', jsonb_build_object('A', t->'A', 'M', t->'M', 'D', t->'D', 'fm', t->'fm', 'c', t->'c'));
end $function$;

create or replace function public.spar_api(p_uid uuid, p_op text, p_arg jsonb, p_commit boolean) returns jsonb language plpgsql set search_path to '' as $function$
declare c record; o record; ref numeric; played int; v_opp int; oname text; h jsonb; a jsonb; q numeric; mrow jsonb; msg text; why text; adm boolean; mh text; v_now boolean; v_pvp boolean := false; v_lv int;
begin
  select k.id, k.lg, k.name, coalesce(k.id = public.club_lead(p_uid), false) as own into c from public.clubs k
   where k.owner = p_uid or exists(select 1 from public.club_members cm where cm.club_id = k.id and cm.user_id = p_uid) order by (k.owner = p_uid) desc limit 1;
  if c.id is null then return jsonb_build_object('ok', false, 'err', 'Sparingi gra klub. Przejmij klub albo dołącz do jednego z nich.'); end if;
  if p_op = 'sparinfo' and not p_commit then return jsonb_build_object('ok', true); end if;
  if p_commit then perform public.spar_tick(); end if;
  ref := public.league_ref(c.lg);
  adm := exists(select 1 from public.admins ad where ad.user_id = p_uid);
  if p_op <> 'sparinfo' and not c.own then return jsonb_build_object('ok', false, 'err', 'Sparingi umawia właściciel klubu albo jego asystent.'); end if;

  if p_op = 'spar' then
    v_opp := case when (p_arg->>'i') ~ '^-?[0-9]{1,4}$' then (p_arg->>'i')::int end; v_now := coalesce(p_arg->>'now', '') = '1';
    if v_opp in (-1, -2) then oname := case v_opp when -1 then 'Rezerwy niższej ligi' else 'Gwiazdy wyższej ligi' end;
    else
      select k.id, k.name, k.owner, k.lg into o from public.clubs k where k.id = v_opp and k.id <> c.id and (k.lg = c.lg or k.owner is not null);
      oname := o.name; v_pvp := o.owner is not null;
      if v_pvp and public.spar_chal(v_opp) >= public.spar_chal_max() then return jsonb_build_object('ok', false, 'err', 'Ten klub miał już dziś trzy sparingi od innych graczy. Wybierz innego rywala.'); end if;
    end if;
    if oname is null then return jsonb_build_object('ok', false, 'err', 'Wybierz rywala z listy.'); end if;
    why := public.spar_block(c.id, p_uid);
    if why is not null then return jsonb_build_object('ok', false, 'err', case why when 'gra' then 'Sparing jest już umówiony albo jeszcze trwa.' when 'mecz' then 'Twój klub gra teraz albo za chwilę mecz o stawkę. Sparing zagraj po nim.' else 'Na dziś koniec sparingów. Limit wraca o północy.' end); end if;
    if not p_commit then return jsonb_build_object('ok', true, 'cost', jsonb_build_object('log', case when v_now then format('Rozpoczął się sparing: %s – %s. Mecz trwa 15 minut.', c.name, oname) else format('Sparing umówiony: %s – %s. Początek za około 5 minut.', c.name, oname) end)); end if;
    h := public.club_team(c.id, ref) - 'tc';
    if v_pvp then a := public.club_team(v_opp::smallint, public.league_ref(o.lg)) - 'tc';
    elsif v_opp > 0 then a := public.club_team(v_opp::smallint, ref) || jsonb_build_object('own', false);
    else
      select avg((e->>'r')::numeric) into q from jsonb_array_elements(h->'xi') e;
      a := public.synth_team(greatest(1, q * (case v_opp when -1 then 0.6 else 1.5 end)), case v_opp when -1 then '4-4-2' else '4-3-3' end);
    end if;
    v_lv := public.spar_lv(public.spar_str(h), public.spar_str(a));
    insert into public.spar_matches (club, opp, opp_name, sim, pvp, kickoff, prep, lv)
      values (c.id, v_opp, oname, public.match_sim(h, a), v_pvp, case when v_now then now() else public.spar_ko() end, not v_now, v_lv);
    msg := case when v_now then 'Sparing rozpoczęty. Trwa 15 minut, zobaczysz go minuta po minucie.' else 'Sparing umówiony. Masz około 5 minut na ustawienie składu i taktyki pod rywala.' end;
  elsif p_op in ('sparinv', 'sparans', 'sparcancel') then
    return jsonb_build_object('ok', false, 'err', 'Zaproszenia nie są już potrzebne: klub innego gracza wyzywasz od razu. Odśwież stronę.');
  elsif p_op <> 'sparinfo' then
    return jsonb_build_object('ok', false, 'err', 'Nieprawidłowe żądanie.');
  end if;

  select count(*) into played from public.spar_matches sm where sm.club = c.id and (sm.kickoff at time zone 'Europe/Warsaw')::date = (now() at time zone 'Europe/Warsaw')::date;
  select jsonb_build_array(0, 0, floor(extract(epoch from sm.kickoff)), sm.club, sm.opp, sm.hg, sm.ag, sm.opp_name, public.match_pub(sm.sim, sm.hg, sm.kickoff)) into mrow
    from public.spar_matches sm where sm.club = c.id and sm.kickoff > now() - interval '26 hours' order by sm.id desc limit 1;
  mh := c.name;
  h := public.club_team(c.id, ref); select avg((e->>'r')::numeric) into q from jsonb_array_elements(h->'xi') e;
  return jsonb_build_object('ok', true, 'msg', msg, 'data', jsonb_build_object('spar', true, 'own', c.own, 'id', c.id, 'lg', c.lg, 'n', c.name, 'mh', mh,
    'left', case when adm then 1 else greatest(0, public.spar_limit() - played) end, 'max', public.spar_limit(), 'm', mrow, 'prep', public.spar_prep(c.id),
    'rw', (select jsonb_agg(public.spar_rw(i, 'w') order by i) from generate_series(0, 2) i),
    'hist', (select coalesce(jsonb_agg(jsonb_build_array(z.id, floor(extract(epoch from z.kickoff)), z.hn, z.opp_name, z.hg, z.ag, z.home, z.kickoff > now() - interval '26 hours') order by z.id desc), '[]'::jsonb)
               from (select sm.id, sm.kickoff, hc.name as hn, sm.opp_name, sm.hg, sm.ag, (sm.club = c.id) as home
                       from public.spar_matches sm join public.clubs hc on hc.id = sm.club
                      where (sm.club = c.id or (sm.pvp and sm.opp = c.id)) and sm.hg is not null order by sm.id desc limit 30) z), 'tm', h - 'u',
    's', round(public.spar_str(h), 1), 'inv', jsonb_build_object('in', '[]'::jsonb, 'out', '[]'::jsonb),
    'opps', (select coalesce(jsonb_agg(z.x order by z.s), '[]'::jsonb) from (
        select jsonb_build_array(k.id, k.name, round(public.spar_str(t.t), 1), k.owner is not null, k.lg,
                 (select p.name from public.players p where p.user_id = k.owner), k.owner is not null and public.spar_chal(k.id) >= public.spar_chal_max()) as x, public.spar_str(t.t) as s
          from public.clubs k cross join lateral (select public.club_team(k.id, case when k.lg = c.lg then ref else public.league_ref(k.lg) end) as t offset 0) t
         where k.id <> c.id and (k.lg = c.lg or k.owner is not null)
        union all select jsonb_build_array(v.id, v.n, round(public.spar_str(t.t), 1), false, c.lg, null, false), public.spar_str(t.t)
          from (values (-1, 'Rezerwy niższej ligi', 0.6, '4-4-2'), (-2, 'Gwiazdy wyższej ligi', 1.5, '4-3-3')) v(id, n, k, fm) cross join lateral (select public.synth_team(greatest(1, q * v.k), v.fm) as t offset 0) t) z)));
end $function$;

-- zmiany w trakcie meczu: sparing, w którym ktoś wyzwał nasz klub, nie może przesłonić meczu ligowego
do $x$
declare d text; f text := '(sm.club = c.id or (sm.pvp and sm.opp = c.id)) and sm.hg is null and sm.kickoff <= now()';
begin
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'player_api_solo_in';
  if position(f in d) = 0 then raise exception 'mlive: nie znaleziono warunku'; end if;
  execute replace(d, f, 'sm.club = c.id and sm.hg is null and sm.kickoff <= now()');
end $x$;

-- stare zaproszenia wygasają
update public.spar_invites set st = 'x', done = now() where st = 'p';

revoke all on function public.spar_str(jsonb), public.spar_lv(numeric, numeric, numeric), public.spar_rw(int, text), public.spar_chal_max(), public.spar_chal(int) from public, anon, authenticated;
grant execute on function public.spar_str(jsonb), public.spar_lv(numeric, numeric, numeric), public.spar_rw(int, text), public.spar_chal_max(), public.spar_chal(int) to service_role;
