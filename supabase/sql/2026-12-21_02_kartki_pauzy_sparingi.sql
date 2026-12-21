create table if not exists public.cards (season int not null, club smallint not null, pkey text not null, n text, y int not null default 0, r int not null default 0, primary key (season, club, pkey));
create table if not exists public.bans (club smallint not null, pkey text not null, n text, why text not null, at timestamptz not null default now(), primary key (club, pkey));
create table if not exists public.spar_matches (id bigint generated always as identity primary key, club smallint not null, opp smallint, opp_name text not null,
  kickoff timestamptz not null default now(), sim jsonb not null, hg int, ag int);
create index if not exists spar_matches_club_idx on public.spar_matches (club, id desc);
alter table public.cards enable row level security; alter table public.bans enable row level security; alter table public.spar_matches enable row level security;
revoke all on public.cards, public.bans, public.spar_matches from anon, authenticated;

-- kartki z meczu ligowego: licznik sezonu i pauzy. Czerwona kartka albo co czwarta żółta to pauza do najbliższego meczu ligowego klubu
create or replace function public.match_cards(p_season integer, p_home smallint, p_away smallint, p_sim jsonb)
 returns void language plpgsql set search_path to '' as $function$
declare e jsonb; sd int; sl int; uid text; cl smallint; nm text; ny int;
begin
  for e in select x from jsonb_array_elements(coalesce(p_sim->'tl', '[]'::jsonb)) x where x->>2 in ('y', 'r') loop
    sd := (e->>1)::int; sl := (e->>3)::int; uid := p_sim->'u'->sd->>sl;
    continue when uid is null or uid !~ '^[0-9a-f-]{36}$';
    cl := case when sd = 0 then p_home else p_away end; nm := p_sim->'lu'->sd->sl->>'n';
    if e->>2 = 'y' then
      insert into public.cards as c (season, club, pkey, n, y) values (p_season, cl, uid, nm, 1)
        on conflict (season, club, pkey) do update set y = c.y + 1, n = excluded.n returning y into ny;
      if ny % 4 = 0 then
        insert into public.bans as b (club, pkey, n, why) values (cl, uid, nm, 'y') on conflict (club, pkey) do update set at = now();
        insert into public.rewards(user_id, d) values (uid::uuid, jsonb_build_object('k', 'info', 't', format('To Twoja %s. żółta kartka w tym sezonie ligi. Pauzujesz do najbliższego meczu ligowego klubu.', ny)));
      end if;
    else
      insert into public.cards as c (season, club, pkey, n, r) values (p_season, cl, uid, nm, 1)
        on conflict (season, club, pkey) do update set r = c.r + 1, n = excluded.n;
      insert into public.bans as b (club, pkey, n, why) values (cl, uid, nm, 'r') on conflict (club, pkey) do update set at = now(), why = 'r';
      insert into public.rewards(user_id, d) values (uid::uuid, jsonb_build_object('k', 'info', 't', 'Czerwona kartka w meczu ligowym. Pauzujesz do najbliższego meczu ligowego klubu.'));
    end if;
  end loop;
end $function$;

-- koniec sparingu po 15 minutach: wynik i mała nagroda dla właściciela i graczy, którzy zagrali
create or replace function public.spar_tick()
 returns integer language plpgsql set search_path to '' as $function$
declare m record; u record; g1 int; g2 int; n int := 0; hn text; res text; sl int;
begin
  for m in select * from public.spar_matches where hg is null and kickoff <= now() - interval '15 minutes' order by id for update skip locked loop
    g1 := (m.sim->>'hg')::int; g2 := (m.sim->>'ag')::int;
    update public.spar_matches set hg = g1, ag = g2 where id = m.id;
    select name into hn from public.clubs where id = m.club;
    res := case when g1 > g2 then 'w' when g1 = g2 then 'd' else 'l' end;
    for u in select c.owner as uid, true as own from public.clubs c where c.id = m.club and c.owner is not null
             union all select cm.user_id, false from public.club_members cm where cm.club_id = m.club loop
      sl := null;
      select t.ord::int - 1 into sl from jsonb_array_elements_text(m.sim->'u'->0) with ordinality t(x, ord) where t.x = u.uid::text limit 1;
      continue when sl is null and not u.own;
      insert into public.rewards(user_id, d) values (u.uid, jsonb_build_object(
        't', format('Sparing: %s %s:%s %s.%s', hn, g1, g2, m.opp_name, case when sl is null then '' else ' Grałeś w tym meczu. Forma −4%.' end),
        'k', case res when 'w' then 'win' when 'd' then 'draw' else 'loss' end,
        'w', case res when 'w' then 10 when 'd' then 4 else 2 end, 'pot', case when res = 'w' then 1 else 0 end,
        'fat', case when sl is null then 0 else 4 end, 'zg', case when u.own then 1 else 0 end));
    end loop;
    n := n + 1;
  end loop;
  return n;
end $function$;

create or replace function public.league_stats(p_lg text, p_season integer)
 returns jsonb language sql stable set search_path to '' as $function$
  with e as (
    select m.home, m.away, m.sim, (x.e->>1)::int as sd, x.e->>2 as ty, case when jsonb_typeof(x.e->3) = 'number' then (x.e->>3)::int end as sl,
           case when jsonb_typeof(x.e->4) = 'number' then (x.e->>4)::int end as asl
      from public.league_matches m cross join lateral jsonb_array_elements(m.sim->'tl') x(e)
     where m.lg = p_lg and m.season = p_season and m.hg is not null and m.sim is not null),
  r as (
    select 'g' as k, case sd when 0 then home else away end as club, sl, sim->'lu'->sd->sl->>'n' as n from e where ty = 'g'
    union all select 'a', case sd when 0 then home else away end, asl, sim->'lu'->sd->asl->>'n' from e where ty = 'g' and asl is not null
    union all select 'iv', case sd when 0 then home else away end, sl, sim->'lu'->sd->sl->>'n' from e where ty = 'i'
    union all select 'sv', case sd when 0 then away else home end, 0, sim->'lu'->(1 - sd)->0->>'n' from e where ty = 's'
    union all select 'yc', case sd when 0 then home else away end, sl, sim->'lu'->sd->sl->>'n' from e where ty = 'y'
    union all select 'rc', case sd when 0 then home else away end, sl, sim->'lu'->sd->sl->>'n' from e where ty = 'r'),
  q as (
    select k, club, n, case when n is null then sl end as sl, count(*) as c, row_number() over (partition by k order by count(*) desc, club) as rn
      from r group by k, club, n, case when n is null then sl end)
  select coalesce(jsonb_object_agg(z.k, z.rows), '{}'::jsonb) from (select k, jsonb_agg(jsonb_build_array(club, sl, n, c) order by c desc, club) as rows from q where rn <= 15 group by k) z
$function$;

-- poprawki w istniejących funkcjach: pauzujący gracz nie trafia do składu, liga zapisuje kartki i kończy sparingi
do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.club_team(smallint,numeric)'::regprocedure);
  n := replace(d, 'where cm.club_id = c.id) z) y', 'where cm.club_id = c.id) z) y where not exists(select 1 from public.bans bn where bn.club = c.id and bn.pkey = y.user_id::text)');
  if n = d then raise exception 'club_team: brak miejsca na pauzy'; end if; d := n;
  n := replace(d, '''bench'', bench,', '''bench'', bench, ''ban'', coalesce((select jsonb_agg(jsonb_build_object(''n'', bn.n, ''w'', bn.why) order by bn.at) from public.bans bn where bn.club = p_club), ''[]''::jsonb),');
  if n = d then raise exception 'club_team: brak miejsca na listę pauz'; end if;
  execute n;
  d := pg_get_functiondef('public.league_tick()'::regprocedure);
  n := replace(d, 'public.club_team(m.away, ref))' || E'\n' || '     where lg = m.lg and season = m.season and round = m.round and slot = m.slot;',
    'public.club_team(m.away, ref))' || E'\n' || '     where lg = m.lg and season = m.season and round = m.round and slot = m.slot;' || E'\n' || '    delete from public.bans where club in (m.home, m.away) and at < m.kickoff;');
  if n = d then raise exception 'league_tick: brak miejsca na koniec pauz'; end if; d := n;
  n := replace(d, 'perform public.match_reward(false, m.round, m.home, m.away, g1, g2, null);', 'perform public.match_reward(false, m.round, m.home, m.away, g1, g2, null); perform public.match_cards(m.season, m.home, m.away, s);');
  if n = d then raise exception 'league_tick: brak miejsca na kartki'; end if; d := n;
  n := replace(d, 'n := n + public.cup_tick();', 'n := n + public.cup_tick(); perform public.spar_tick();');
  if n = d then raise exception 'league_tick: brak miejsca na sparingi'; end if;
  execute n;
end $patch$;

-- sparingi na tym samym silniku co liga oraz decyzje właściciela w trakcie meczu (liga, puchar, sparing)
create or replace function public.player_api(p_uid uuid, p_op text, p_arg jsonb, p_commit boolean)
 returns jsonb language plpgsql set search_path to '' as $function$
declare c record; m record; v_cup boolean := false; sd int; cur int; s jsonb; ns jsonb; tx text; v_out int; v_in bigint; pl record; pos int; role text; cnt int[]; f int; rt numeric; fk numeric; pin jsonb; i int; msg text;
  ref numeric; played int; v_opp int; oname text; h jsonb; a jsonb; q numeric; mrow jsonb;
begin
  if p_op in ('spar', 'sparinfo') then
    select k.id, k.lg, k.name, (k.owner = p_uid) as own into c from public.clubs k
     where k.owner = p_uid or exists(select 1 from public.club_members cm where cm.club_id = k.id and cm.user_id = p_uid) order by (k.owner = p_uid) desc limit 1;
    if c.id is null then return jsonb_build_object('ok', false, 'err', 'Sparingi gra klub. Załóż klub albo dołącz do jednego z nich.'); end if;
    if p_op = 'sparinfo' and not p_commit then return jsonb_build_object('ok', true); end if;
    if p_commit then perform public.spar_tick(); end if;
    ref := public.league_ref(c.lg);
    select count(*) into played from public.spar_matches sm where sm.club = c.id and (sm.kickoff at time zone 'Europe/Warsaw')::date = (now() at time zone 'Europe/Warsaw')::date;
    if p_op = 'spar' then
      if not c.own then return jsonb_build_object('ok', false, 'err', 'Sparing umawia właściciel klubu.'); end if;
      if exists(select 1 from public.spar_matches sm where sm.club = c.id and sm.hg is null) then return jsonb_build_object('ok', false, 'err', 'Sparing jeszcze trwa.'); end if;
      if played >= 1 then return jsonb_build_object('ok', false, 'err', 'Na dziś koniec sparingów. Limit wraca o północy.'); end if;
      if exists(select 1 from public.league_matches lm where lm.hg is null and (lm.home = c.id or lm.away = c.id) and lm.kickoff between now() - interval '16 minutes' and now() + interval '16 minutes')
         or exists(select 1 from public.cup_matches km where km.hg is null and (km.home = c.id or km.away = c.id) and km.kickoff between now() - interval '16 minutes' and now() + interval '16 minutes') then
        return jsonb_build_object('ok', false, 'err', 'Twój klub gra teraz albo za chwilę mecz o stawkę. Sparing umów po nim.');
      end if;
      v_opp := case when (p_arg->>'i') ~ '^-?[0-9]{1,4}$' then (p_arg->>'i')::int end;
      if v_opp in (-1, -2) then oname := case v_opp when -1 then 'Rezerwy niższej ligi' else 'Gwiazdy wyższej ligi' end;
      else select k.name into oname from public.clubs k where k.id = v_opp and k.lg = c.lg and k.id <> c.id; end if;
      if oname is null then return jsonb_build_object('ok', false, 'err', 'Wybierz rywala z listy.'); end if;
      if not p_commit then return jsonb_build_object('ok', true, 'cost', jsonb_build_object('en', 10)); end if;
      h := public.club_team(c.id, ref);
      if v_opp > 0 then a := public.club_team(v_opp::smallint, ref) || jsonb_build_object('own', false);
      else
        select avg((e->>'r')::numeric) into q from jsonb_array_elements(h->'xi') e;
        a := public.synth_team(greatest(1, q * (case v_opp when -1 then 0.6 else 1.5 end)), case v_opp when -1 then '4-4-2' else '4-3-3' end);
      end if;
      insert into public.spar_matches (club, opp, opp_name, sim) values (c.id, v_opp, oname, public.match_sim(h, a));
      played := played + 1; msg := 'Sparing rozpoczęty. Trwa 15 minut, zobaczysz go minuta po minucie.';
    end if;
    select jsonb_build_array(0, 0, floor(extract(epoch from sm.kickoff)), sm.club, sm.opp, sm.hg, sm.ag, sm.opp_name, public.match_pub(sm.sim, sm.hg, sm.kickoff)) into mrow
      from public.spar_matches sm where sm.club = c.id and sm.kickoff > now() - interval '26 hours' order by sm.id desc limit 1;
    h := public.club_team(c.id, ref); select avg((e->>'r')::numeric) into q from jsonb_array_elements(h->'xi') e;
    return jsonb_build_object('ok', true, 'msg', msg, 'data', jsonb_build_object('spar', true, 'own', c.own, 'id', c.id, 'lg', c.lg, 'n', c.name, 'left', greatest(0, 1 - played), 'm', mrow, 'tm', h - 'u',
      's', round(((h->>'A')::numeric + (h->>'D')::numeric + (h->>'M')::numeric) / 3, 1),
      'opps', (select coalesce(jsonb_agg(z.x order by z.s), '[]'::jsonb) from (
          select jsonb_build_array(k.id, k.name, round(((t.t->>'A')::numeric + (t.t->>'D')::numeric + (t.t->>'M')::numeric) / 3, 1), k.owner is not null) as x,
                 (t.t->>'A')::numeric + (t.t->>'D')::numeric + (t.t->>'M')::numeric as s
            from public.clubs k cross join lateral (select public.club_team(k.id, ref) as t) t where k.lg = c.lg and k.id <> c.id
          union all select jsonb_build_array(v.id, v.n, round(((t.t->>'A')::numeric + (t.t->>'D')::numeric + (t.t->>'M')::numeric) / 3, 1), false), (t.t->>'A')::numeric + (t.t->>'D')::numeric + (t.t->>'M')::numeric
            from (values (-1, 'Rezerwy niższej ligi', 0.6, '4-4-2'), (-2, 'Gwiazdy wyższej ligi', 1.5, '4-3-3')) v(id, n, k, fm) cross join lateral (select public.synth_team(greatest(1, q * v.k), v.fm) as t) t) z)));
  end if;
  if p_op <> 'mlive' then return public.player_api_tit(p_uid, p_op, p_arg, p_commit); end if;
  select id, lg into c from public.clubs where owner = p_uid;
  if c.id is null then return jsonb_build_object('ok', false, 'err', 'Zmiany w meczu robi właściciel klubu.'); end if;
  select 'S'::text as k1, sm.id::int as season, 0 as round, 0 as slot, sm.kickoff, sm.club as home, sm.opp as away, sm.sim into m from public.spar_matches sm
   where sm.club = c.id and sm.hg is null and sm.kickoff > now() - interval '14 minutes 30 seconds' order by sm.id desc limit 1;
  if m.sim is null then
    select lm.lg as k1, lm.season, lm.round, lm.slot, lm.kickoff, lm.home, lm.away, lm.sim into m from public.league_matches lm
     where lm.hg is null and lm.sim is not null and (lm.home = c.id or lm.away = c.id) and lm.kickoff <= now() and lm.kickoff > now() - interval '14 minutes 30 seconds' order by lm.kickoff limit 1;
  end if;
  if m.sim is null then
    select km.comp as k1, km.season, km.round, km.slot, km.kickoff, km.home, km.away, km.sim into m from public.cup_matches km
     where km.hg is null and km.sim is not null and (km.home = c.id or km.away = c.id) and km.kickoff <= now() and km.kickoff > now() - interval '14 minutes 30 seconds' order by km.kickoff limit 1;
    v_cup := true;
  end if;
  if m.sim is null then return jsonb_build_object('ok', false, 'err', 'Twój klub nie gra teraz meczu albo mecz właśnie się kończy.'); end if;
  s := m.sim; sd := case when m.home = c.id then 0 else 1 end; cur := least(89, greatest(1, floor(extract(epoch from now() - m.kickoff) / 10)::int));
  if p_arg->>'t' = 'tx' then
    if coalesce((s->'chg'->>sd)::int, 0) >= 3 then return jsonb_build_object('ok', false, 'err', 'W tym meczu zmieniłeś już taktykę trzy razy.'); end if;
    select p.pub->>'tx' into tx from public.players p where p.user_id = p_uid;
    if tx is null or tx !~ '^[nod][nsw][wns][smc][01]$' then return jsonb_build_object('ok', false, 'err', 'Najpierw ustaw taktykę w zakładce Skład i taktyka.'); end if;
    if tx = s->'tx'->>sd then return jsonb_build_object('ok', false, 'err', 'Taka taktyka już obowiązuje w tym meczu.'); end if;
    if not p_commit then return jsonb_build_object('ok', true); end if;
    ns := public.match_resim(s, cur, sd, tx, null, null, null);
    msg := format('Nowa taktyka działa od %s. minuty. Zmiany taktyki w tym meczu: %s z 3.', cur + 1, coalesce((s->'chg'->>sd)::int, 0) + 1);
  elsif p_arg->>'t' = 'sub' then
    if coalesce((s->'sb'->>sd)::int, 0) >= 3 then return jsonb_build_object('ok', false, 'err', 'W tym meczu zrobiłeś już trzy zmiany.'); end if;
    v_out := case when (p_arg->>'out') ~ '^[0-9]{1,2}$' then (p_arg->>'out')::int end;
    v_in := case when (p_arg->>'in') ~ '^[0-9]{1,12}$' then (p_arg->>'in')::bigint end;
    pos := null;
    for i in 1..10 loop if coalesce((coalesce(s->'px'->sd, s->'lu'->sd)->i->>'q')::int, i) = v_out then pos := i; exit; end if; end loop;
    if v_out is null or pos is null then return jsonb_build_object('ok', false, 'err', 'Wybierz zawodnika z pola, który jest teraz na boisku.'); end if;
    if exists(select 1 from jsonb_array_elements(s->'tl') e where e->>2 = 'r' and (e->>1)::int = sd and (e->>3)::int = v_out and (e->>0)::int <= cur + 1) then
      return jsonb_build_object('ok', false, 'err', 'Ten zawodnik dostał czerwoną kartkę. Za wykluczonego nikt nie wchodzi.');
    end if;
    select p.user_id, p.name, p.pid, coalesce(p.pub, '{}'::jsonb) as pub into pl from public.players p
     where p.pid = v_in and (p.user_id = p_uid or exists(select 1 from public.club_members cm where cm.user_id = p.user_id and cm.club_id = c.id));
    if pl.user_id is null then return jsonb_build_object('ok', false, 'err', 'Tego gracza nie ma w Twojej kadrze.'); end if;
    if exists(select 1 from public.bans bn where bn.club = c.id and bn.pkey = pl.user_id::text) then return jsonb_build_object('ok', false, 'err', 'Ten gracz pauzuje za kartki.'); end if;
    if (s->'u'->sd) @> to_jsonb(pl.user_id::text) then return jsonb_build_object('ok', false, 'err', 'Ten gracz już grał w tym meczu.'); end if;
    if not p_commit then return jsonb_build_object('ok', true); end if;
    cnt := string_to_array(s->'fm'->>sd, '-')::int[]; role := case when pos <= cnt[1] then 'OBR' when pos <= cnt[1] + cnt[2] then 'POM' else 'NAP' end;
    f := public.player_form(pl.user_id, pl.pub); fk := (0.5 + 0.005 * f) * (case when pl.pub->>'pos' = role then 1 else 0.75 end);
    rt := (case when jsonb_typeof(pl.pub->'pot') = 'number' then (pl.pub->>'pot')::numeric else 0 end) * fk;
    pin := jsonb_build_object('n', pl.name, 'i', pl.pid, 'p', pl.pub->>'pos', 'r', round(rt), 'f', f,
      'k', case when jsonb_typeof(pl.pub->'sk') = 'array' and jsonb_array_length(pl.pub->'sk') >= 8 then public.sk_attrs(pl.pub->'sk', fk) else public.role_attrs(role, rt) end)
      || (case when pl.pub->>'pos' = role then '{}'::jsonb else '{"x":1}'::jsonb end);
    ns := public.match_resim(s, cur, sd, null, v_out, pin, pl.user_id::text);
    msg := format('Zmiana w %s. minucie: wchodzi %s. Zmiany w tym meczu: %s z 3.', cur, pl.name, coalesce((s->'sb'->>sd)::int, 0) + 1);
  else
    return jsonb_build_object('ok', false, 'err', 'Nieznana zmiana.');
  end if;
  if ns is null then return jsonb_build_object('ok', false, 'err', 'Nie udało się przeliczyć meczu. Spróbuj ponownie.'); end if;
  if m.k1 = 'S' then update public.spar_matches set sim = ns where id = m.season and hg is null;
  elsif v_cup then update public.cup_matches set sim = ns where comp = m.k1 and season = m.season and round = m.round and slot = m.slot and hg is null;
  else update public.league_matches set sim = ns where lg = m.k1 and season = m.season and round = m.round and slot = m.slot and hg is null; end if;
  return jsonb_build_object('ok', true, 'msg', msg);
end $function$;

revoke all on function public.pick_on(boolean[], integer, integer, integer), public.synth_team(numeric, text, text), public.match_cards(integer, smallint, smallint, jsonb), public.spar_tick() from public, anon, authenticated;
grant execute on function public.pick_on(boolean[], integer, integer, integer), public.synth_team(numeric, text, text), public.match_cards(integer, smallint, smallint, jsonb), public.spar_tick() to service_role;
grant select, insert, update, delete on public.cards, public.bans, public.spar_matches to service_role;
