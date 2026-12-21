-- Sparingi po nowemu: z klubem AI gra się od razu i bez kosztu energii, klub prowadzony przez gracza trzeba zaprosić.
-- Właściciel zaproszonego klubu przyjmuje albo odrzuca zaproszenie. Po przyjęciu mecz zaczyna się od razu,
-- gospodarzem jest klub zapraszający, a obaj właściciele prowadzą swoje drużyny i dostają nagrody.
alter table public.spar_matches add column if not exists pvp boolean not null default false;
create table if not exists public.spar_invites (id bigint generated always as identity primary key, from_club smallint not null, to_club smallint not null,
  at timestamptz not null default now(), st text not null default 'p' check (st in ('p', 'a', 'd', 'x')), done timestamptz);
create index if not exists spar_invites_to_idx on public.spar_invites (to_club, id desc);
create index if not exists spar_invites_from_idx on public.spar_invites (from_club, id desc);
alter table public.spar_invites enable row level security;
revoke all on public.spar_invites from anon, authenticated;
grant select, insert, update, delete on public.spar_invites to service_role;

-- Czy klub może teraz zagrać sparing. Zwraca powód odmowy albo null.
create or replace function public.spar_block(p_club integer, p_uid uuid)
 returns text language plpgsql set search_path to '' as $function$
begin
  if exists(select 1 from public.spar_matches sm where sm.hg is null and (sm.club = p_club or (sm.pvp and sm.opp = p_club))) then return 'gra'; end if;
  if exists(select 1 from public.league_matches lm where lm.hg is null and (lm.home = p_club or lm.away = p_club) and lm.kickoff between now() - interval '16 minutes' and now() + interval '16 minutes')
     or exists(select 1 from public.cup_matches km where km.hg is null and (km.home = p_club or km.away = p_club) and km.kickoff between now() - interval '16 minutes' and now() + interval '16 minutes') then return 'mecz'; end if;
  if (select count(*) from public.spar_matches sm where (sm.club = p_club or (sm.pvp and sm.opp = p_club)) and (sm.kickoff at time zone 'Europe/Warsaw')::date = (now() at time zone 'Europe/Warsaw')::date) >= 1
     and not exists(select 1 from public.admins ad where ad.user_id = p_uid) then return 'limit'; end if;
  return null;
end $function$;

create or replace function public.spar_api(p_uid uuid, p_op text, p_arg jsonb, p_commit boolean)
 returns jsonb language plpgsql set search_path to '' as $function$
declare c record; o record; inv record; ref numeric; played int; v_opp int; oname text; h jsonb; a jsonb; q numeric; mrow jsonb; msg text; why text; adm boolean; mh text;
begin
  select k.id, k.lg, k.name, (k.owner = p_uid) as own into c from public.clubs k
   where k.owner = p_uid or exists(select 1 from public.club_members cm where cm.club_id = k.id and cm.user_id = p_uid) order by (k.owner = p_uid) desc limit 1;
  if c.id is null then return jsonb_build_object('ok', false, 'err', 'Sparingi gra klub. Załóż klub albo dołącz do jednego z nich.'); end if;
  if p_op = 'sparinfo' and not p_commit then return jsonb_build_object('ok', true); end if;
  if p_commit then perform public.spar_tick(); end if;
  update public.spar_invites set st = 'x', done = now() where st = 'p' and at < now() - interval '24 hours';
  ref := public.league_ref(c.lg);
  adm := exists(select 1 from public.admins ad where ad.user_id = p_uid);
  if p_op <> 'sparinfo' and not c.own then return jsonb_build_object('ok', false, 'err', 'Sparingi umawia właściciel klubu.'); end if;

  if p_op = 'spar' then
    v_opp := case when (p_arg->>'i') ~ '^-?[0-9]{1,4}$' then (p_arg->>'i')::int end;
    if v_opp in (-1, -2) then oname := case v_opp when -1 then 'Rezerwy niższej ligi' else 'Gwiazdy wyższej ligi' end;
    else
      select k.name, k.owner into o from public.clubs k where k.id = v_opp and k.lg = c.lg and k.id <> c.id;
      if o.owner is not null then return jsonb_build_object('ok', false, 'err', 'Ten klub prowadzi gracz. Wyślij mu zaproszenie na sparing.'); end if;
      oname := o.name;
    end if;
    if oname is null then return jsonb_build_object('ok', false, 'err', 'Wybierz rywala z listy.'); end if;
    why := public.spar_block(c.id, p_uid);
    if why is not null then return jsonb_build_object('ok', false, 'err', case why when 'gra' then 'Sparing jeszcze trwa.' when 'mecz' then 'Twój klub gra teraz albo za chwilę mecz o stawkę. Sparing umów po nim.' else 'Na dziś koniec sparingów. Limit wraca o północy.' end); end if;
    if not p_commit then return jsonb_build_object('ok', true, 'cost', jsonb_build_object('log', format('Rozpoczął się sparing: %s – %s. Mecz trwa 15 minut.', c.name, oname))); end if;
    h := public.club_team(c.id, ref) - 'tc';
    if v_opp > 0 then a := public.club_team(v_opp::smallint, ref) || jsonb_build_object('own', false);
    else
      select avg((e->>'r')::numeric) into q from jsonb_array_elements(h->'xi') e;
      a := public.synth_team(greatest(1, q * (case v_opp when -1 then 0.6 else 1.5 end)), case v_opp when -1 then '4-4-2' else '4-3-3' end);
    end if;
    insert into public.spar_matches (club, opp, opp_name, sim) values (c.id, v_opp, oname, public.match_sim(h, a));
    msg := 'Sparing rozpoczęty. Trwa 15 minut, zobaczysz go minuta po minucie.';

  elsif p_op = 'sparinv' then
    v_opp := case when (p_arg->>'i') ~ '^[0-9]{1,4}$' then (p_arg->>'i')::int end;
    select k.id, k.name, k.owner into o from public.clubs k where k.id = v_opp and k.id <> c.id;
    if o.id is null or o.owner is null then return jsonb_build_object('ok', false, 'err', 'Zaproszenie można wysłać tylko do klubu, który prowadzi gracz.'); end if;
    if exists(select 1 from public.spar_invites i where i.st = 'p' and i.from_club = c.id and i.to_club = o.id) then return jsonb_build_object('ok', false, 'err', 'Zaproszenie do tego klubu już czeka na odpowiedź.'); end if;
    if exists(select 1 from public.spar_invites i where i.st = 'p' and i.from_club = o.id and i.to_club = c.id) then return jsonb_build_object('ok', false, 'err', 'Ten klub już Cię zaprosił. Odpowiedz na jego zaproszenie.'); end if;
    if (select count(*) from public.spar_invites i where i.st = 'p' and i.from_club = c.id) >= 5 then return jsonb_build_object('ok', false, 'err', 'Masz już 5 zaproszeń bez odpowiedzi. Poczekaj albo wycofaj jedno z nich.'); end if;
    if not p_commit then return jsonb_build_object('ok', true); end if;
    insert into public.spar_invites (from_club, to_club) values (c.id, o.id);
    insert into public.rewards (user_id, d) values (o.owner, jsonb_build_object('k', 'info', 't', format('Klub %s zaprasza na sparing. Odpowiedz w zakładce Klub, Sparingi.', c.name)));
    msg := format('Zaproszenie wysłane do klubu %s. Jest ważne 24 godziny.', o.name);

  elsif p_op = 'sparcancel' then
    select i.id into inv from public.spar_invites i where (p_arg->>'id') ~ '^[0-9]{1,12}$' and i.id = (p_arg->>'id')::bigint and i.from_club = c.id and i.st = 'p';
    if inv.id is null then return jsonb_build_object('ok', false, 'err', 'Tego zaproszenia nie da się już wycofać.'); end if;
    if not p_commit then return jsonb_build_object('ok', true); end if;
    update public.spar_invites set st = 'x', done = now() where id = inv.id;
    msg := 'Zaproszenie wycofane.';

  elsif p_op = 'sparans' then
    select i.id, i.from_club into inv from public.spar_invites i where (p_arg->>'id') ~ '^[0-9]{1,12}$' and i.id = (p_arg->>'id')::bigint and i.to_club = c.id and i.st = 'p';
    if inv.id is null then return jsonb_build_object('ok', false, 'err', 'Tego zaproszenia już nie ma.'); end if;
    select k.id, k.name, k.owner, k.lg into o from public.clubs k where k.id = inv.from_club;
    if p_arg->>'ok' = '1' then
      if o.owner is null then
        update public.spar_invites set st = 'x', done = now() where id = inv.id;
        return jsonb_build_object('ok', false, 'err', 'Klub, który Cię zaprosił, nie ma już właściciela.');
      end if;
      why := public.spar_block(c.id, p_uid);
      if why is not null then return jsonb_build_object('ok', false, 'err', case why when 'gra' then 'Twój klub gra teraz sparing. Przyjmij zaproszenie po nim.' when 'mecz' then 'Twój klub gra teraz albo za chwilę mecz o stawkę. Przyjmij zaproszenie po nim.' else 'Twój klub zagrał już dziś sparing. Limit wraca o północy.' end); end if;
      why := public.spar_block(o.id, o.owner);
      if why is not null then return jsonb_build_object('ok', false, 'err', format(case why when 'gra' then 'Klub %s gra teraz inny sparing. Spróbuj za kilkanaście minut.' when 'mecz' then 'Klub %s gra teraz albo za chwilę mecz o stawkę. Spróbuj po nim.' else 'Klub %s zagrał już dziś sparing. Spróbuj jutro.' end, o.name)); end if;
      if not p_commit then return jsonb_build_object('ok', true, 'cost', jsonb_build_object('log', format('Rozpoczął się sparing: %s – %s. Mecz trwa 15 minut.', o.name, c.name))); end if;
      h := public.club_team(o.id::smallint, public.league_ref(o.lg)) - 'tc';
      a := public.club_team(c.id, ref) - 'tc';
      insert into public.spar_matches (club, opp, opp_name, sim, pvp) values (o.id, c.id, c.name, public.match_sim(h, a), true);
      update public.spar_invites set st = 'a', done = now() where id = inv.id;
      insert into public.rewards (user_id, d) values (o.owner, jsonb_build_object('k', 'info', 't', format('Klub %s przyjął zaproszenie. Sparing właśnie trwa, obejrzysz go w zakładce Sparing.', c.name)));
      msg := 'Zaproszenie przyjęte. Sparing rozpoczęty, trwa 15 minut.';
    else
      if not p_commit then return jsonb_build_object('ok', true); end if;
      update public.spar_invites set st = 'd', done = now() where id = inv.id;
      if o.owner is not null then insert into public.rewards (user_id, d) values (o.owner, jsonb_build_object('k', 'info', 't', format('Klub %s odrzucił zaproszenie na sparing.', c.name))); end if;
      msg := 'Zaproszenie odrzucone.';
    end if;
  elsif p_op <> 'sparinfo' then
    return jsonb_build_object('ok', false, 'err', 'Nieprawidłowe żądanie.');
  end if;

  select count(*) into played from public.spar_matches sm where (sm.club = c.id or (sm.pvp and sm.opp = c.id)) and (sm.kickoff at time zone 'Europe/Warsaw')::date = (now() at time zone 'Europe/Warsaw')::date;
  select jsonb_build_array(0, 0, floor(extract(epoch from sm.kickoff)), sm.club, sm.opp, sm.hg, sm.ag, sm.opp_name, public.match_pub(sm.sim, sm.hg, sm.kickoff)), hc.name into mrow, mh
    from public.spar_matches sm join public.clubs hc on hc.id = sm.club
   where (sm.club = c.id or (sm.pvp and sm.opp = c.id)) and sm.kickoff > now() - interval '26 hours' order by sm.id desc limit 1;
  h := public.club_team(c.id, ref); select avg((e->>'r')::numeric) into q from jsonb_array_elements(h->'xi') e;
  return jsonb_build_object('ok', true, 'msg', msg, 'data', jsonb_build_object('spar', true, 'own', c.own, 'id', c.id, 'lg', c.lg, 'n', c.name, 'mh', mh,
    'left', case when adm then 1 else greatest(0, 1 - played) end, 'm', mrow, 'tm', h - 'u',
    's', round(((h->>'A')::numeric + (h->>'D')::numeric + (h->>'M')::numeric) / 3, 1),
    'inv', jsonb_build_object(
      'in', (select coalesce(jsonb_agg(jsonb_build_array(i.id, k.id, k.name, (select p.name from public.players p where p.user_id = k.owner),
                round(((t.t->>'A')::numeric + (t.t->>'D')::numeric + (t.t->>'M')::numeric) / 3, 1), floor(extract(epoch from i.at)), k.lg) order by i.id desc), '[]'::jsonb)
               from public.spar_invites i join public.clubs k on k.id = i.from_club cross join lateral (select public.club_team(k.id, public.league_ref(k.lg)) as t) t
              where i.to_club = c.id and i.st = 'p'),
      'out', (select coalesce(jsonb_agg(jsonb_build_array(z.id, z.cid, z.name, z.st, floor(extract(epoch from z.at))) order by z.id desc), '[]'::jsonb)
                from (select i.id, k.id as cid, k.name, i.st, i.at from public.spar_invites i join public.clubs k on k.id = i.to_club
                       where i.from_club = c.id and (i.st = 'p' or i.done > now() - interval '24 hours') order by i.id desc limit 10) z)),
    'opps', (select coalesce(jsonb_agg(z.x order by z.s), '[]'::jsonb) from (
        select jsonb_build_array(k.id, k.name, round(((t.t->>'A')::numeric + (t.t->>'D')::numeric + (t.t->>'M')::numeric) / 3, 1), k.owner is not null, k.lg,
                 (select p.name from public.players p where p.user_id = k.owner)) as x,
               (t.t->>'A')::numeric + (t.t->>'D')::numeric + (t.t->>'M')::numeric as s
          from public.clubs k cross join lateral (select public.club_team(k.id, case when k.lg = c.lg then ref else public.league_ref(k.lg) end) as t) t
         where k.id <> c.id and (k.lg = c.lg or k.owner is not null)
        union all select jsonb_build_array(v.id, v.n, round(((t.t->>'A')::numeric + (t.t->>'D')::numeric + (t.t->>'M')::numeric) / 3, 1), false, c.lg, null), (t.t->>'A')::numeric + (t.t->>'D')::numeric + (t.t->>'M')::numeric
          from (values (-1, 'Rezerwy niższej ligi', 0.6, '4-4-2'), (-2, 'Gwiazdy wyższej ligi', 1.5, '4-3-3')) v(id, n, k, fm) cross join lateral (select public.synth_team(greatest(1, q * v.k), v.fm) as t) t) z)));
end $function$;

-- koniec sparingu: nagrody dla gospodarzy, a w sparingu dwóch graczy także dla gości; właściciel dostaje znacznik do wpływów z biletów
create or replace function public.spar_tick()
 returns integer language plpgsql set search_path to '' as $function$
declare m record; u record; g1 int; g2 int; n int := 0; hn text; res text; sl int; sd int; cid int;
begin
  for m in select * from public.spar_matches where hg is null and kickoff <= now() - interval '15 minutes' order by id for update skip locked loop
    g1 := (m.sim->>'hg')::int; g2 := (m.sim->>'ag')::int;
    update public.spar_matches set hg = g1, ag = g2 where id = m.id;
    select name into hn from public.clubs where id = m.club;
    for sd in 0..(case when m.pvp then 1 else 0 end) loop
      cid := case sd when 0 then m.club else m.opp end;
      res := case when g1 = g2 then 'd' when (g1 > g2) = (sd = 0) then 'w' else 'l' end;
      for u in select c.owner as uid, true as own from public.clubs c where c.id = cid and c.owner is not null
               union all select cm.user_id, false from public.club_members cm where cm.club_id = cid loop
        sl := null;
        select t.ord::int - 1 into sl from jsonb_array_elements_text(m.sim->'u'->sd) with ordinality t(x, ord) where t.x = u.uid::text limit 1;
        continue when sl is null and not u.own;
        insert into public.rewards(user_id, d) values (u.uid, jsonb_build_object(
          't', format('Sparing: %s %s:%s %s.%s', hn, g1, g2, m.opp_name, case when sl is null then '' else ' Grałeś w tym meczu. Forma −4%.' end),
          'k', case res when 'w' then 'win' when 'd' then 'draw' else 'loss' end,
          'w', case res when 'w' then 10 when 'd' then 4 else 2 end, 'pot', case when res = 'w' then 1 else 0 end,
          'fat', case when sl is null then 0 else 4 end, 'zg', case when u.own then 1 else 0 end)
          || case when u.own then jsonb_build_object('sp', sd + 1) else '{}'::jsonb end);
      end loop;
    end loop;
    n := n + 1;
  end loop;
  return n;
end $function$;

-- player_api: sparingi obsługuje nowa funkcja, a decyzje w trakcie meczu może podejmować także właściciel gości w sparingu dwóch graczy
do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.player_api(uuid,text,jsonb,boolean)'::regprocedure);
  n := replace(d, $a$  if p_op in ('spar', 'sparinfo') then
    select k.id$a$, $b$  if p_op in ('spar', 'sparinfo', 'sparinv', 'sparans', 'sparcancel') then return public.spar_api(p_uid, p_op, p_arg, p_commit); end if;
  if p_op in ('spar', 'sparinfo') then
    select k.id$b$);
  if n = d then raise exception 'player_api: brak wejścia do sparingów'; end if; d := n;
  n := replace(d, $a$   where sm.club = c.id and sm.hg is null and sm.kickoff > now() - interval '14 minutes 30 seconds' order by sm.id desc limit 1;$a$,
                  $b$   where (sm.club = c.id or (sm.pvp and sm.opp = c.id)) and sm.hg is null and sm.kickoff > now() - interval '14 minutes 30 seconds' order by sm.id desc limit 1;$b$);
  if n = d then raise exception 'player_api: brak wyboru sparingu w decyzjach'; end if;
  execute n;
end $patch$;

revoke all on function public.spar_api(uuid, text, jsonb, boolean), public.spar_block(integer, uuid), public.spar_tick() from public, anon, authenticated;
grant execute on function public.spar_api(uuid, text, jsonb, boolean), public.spar_block(integer, uuid), public.spar_tick() to service_role;
