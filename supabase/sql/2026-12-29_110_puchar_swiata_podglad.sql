-- Puchar Świata, część 1: 16 krajów, losowanie kadry, selekcjonerzy, terminarz.
-- Dopóki nt_cfg.open = false, całość widzi tylko konto administracji, a kadry w podglądzie są przykładowe (nic się nie zapisuje innym graczom).
create table public.nt_cfg (id boolean primary key default true check (id), open boolean not null default false);
insert into public.nt_cfg default values;
create table public.nt_teams (cc text primary key check (cc ~ '^[A-Z]{2}$'), name text not null, grp text not null check (grp ~ '^[A-D]$'), seat smallint not null,
  coach uuid unique references public.players(user_id) on delete set null);
create table public.nt_squad (user_id uuid primary key references public.players(user_id) on delete cascade, cc text not null references public.nt_teams(cc), at timestamptz not null default now());
create index nt_squad_cc on public.nt_squad(cc);
create table public.nt_matches (id int primary key, st text not null, rnd smallint not null, grp text, kickoff timestamptz not null, home text references public.nt_teams(cc), away text references public.nt_teams(cc), hg smallint, ag smallint, hl text, al text);
create index nt_matches_home on public.nt_matches(home); create index nt_matches_away on public.nt_matches(away);
alter table public.nt_cfg enable row level security; alter table public.nt_teams enable row level security; alter table public.nt_squad enable row level security; alter table public.nt_matches enable row level security;
revoke all on public.nt_cfg, public.nt_teams, public.nt_squad, public.nt_matches from public, anon, authenticated;
grant all on public.nt_cfg, public.nt_teams, public.nt_squad, public.nt_matches to service_role;
insert into public.nt_teams(cc, name, grp, seat) values
  ('FR', 'Francja', 'A', 1), ('PT', 'Portugalia', 'A', 2), ('UY', 'Urugwaj', 'A', 3), ('JP', 'Japonia', 'A', 4),
  ('PL', 'Polska', 'B', 1), ('DE', 'Niemcy', 'B', 2), ('IT', 'Włochy', 'B', 3), ('US', 'USA', 'B', 4),
  ('BR', 'Brazylia', 'C', 1), ('ES', 'Hiszpania', 'C', 2), ('NL', 'Holandia', 'C', 3), ('MX', 'Meksyk', 'C', 4),
  ('AR', 'Argentyna', 'D', 1), ('EN', 'Anglia', 'D', 2), ('HR', 'Chorwacja', 'D', 3), ('SN', 'Senegal', 'D', 4);
-- Terminarz: w grupie każdy z każdym (terminy 1-3), potem ćwierćfinały (4), półfinały (5) i finał (6). hl i al mówią, kto wejdzie do pary: A1 = pierwszy z grupy A, W25 = zwycięzca meczu 25
insert into public.nt_matches(id, st, rnd, grp, kickoff, home, away)
select row_number() over (order by d.r, h.grp, v.k), 'g', d.r, h.grp, (d.day + time '17:30') at time zone 'Europe/Warsaw', h.cc, a.cc
from (values (1, date '2027-01-14'), (2, date '2027-01-16'), (3, date '2027-01-18')) d(r, day)
join (values (1, 1, 1, 2), (1, 2, 3, 4), (2, 1, 3, 1), (2, 2, 4, 2), (3, 1, 1, 4), (3, 2, 2, 3)) v(rr, k, x, y) on v.rr = d.r
join public.nt_teams h on h.seat = v.x join public.nt_teams a on a.seat = v.y and a.grp = h.grp;
insert into public.nt_matches(id, st, rnd, kickoff, hl, al) values
  (25, 'k', 4, '2027-01-20 17:30 Europe/Warsaw', 'A1', 'B2'), (26, 'k', 4, '2027-01-20 17:30 Europe/Warsaw', 'C1', 'D2'),
  (27, 'k', 4, '2027-01-20 17:30 Europe/Warsaw', 'B1', 'A2'), (28, 'k', 4, '2027-01-20 17:30 Europe/Warsaw', 'D1', 'C2'),
  (29, 'k', 5, '2027-01-22 17:30 Europe/Warsaw', 'W25', 'W26'), (30, 'k', 5, '2027-01-22 17:30 Europe/Warsaw', 'W27', 'W28'),
  (31, 'k', 6, '2027-01-24 17:30 Europe/Warsaw', 'W29', 'W30');

create function public.nt_um(p_pub jsonb) returns numeric language sql immutable set search_path to '' as $f$
  select case when jsonb_typeof(p_pub->'um') = 'number' then (p_pub->>'um')::numeric else 0 end $f$;

create function public.nt_info(p_uid uuid) returns jsonb language plpgsql stable set search_path to '' as $f$
declare v_open boolean := (select open from public.nt_cfg); r jsonb;
begin
  if not v_open and not exists (select 1 from public.admins where user_id = p_uid) then return jsonb_build_object('ok', false, 'err', 'Reprezentacje ruszą wkrótce.'); end if;
  with real_q as (select q.user_id, q.cc, exists (select 1 from public.nt_teams t where t.coach = q.user_id) as co from public.nt_squad q),
  rk as (select p.user_id, p.state->>'pos' as pos, public.nt_um(p.pub) as um, row_number() over (order by public.nt_um(p.pub) desc, p.name) as n from public.players p
         where not v_open and p.pub is not null and public.nt_um(p.pub) >= 100 and p.updated_at > now() - interval '4 days'
           and not exists (select 1 from public.admins a where a.user_id = p.user_id)),
  tm as (select t.cc, row_number() over (order by md5(t.cc)) as n from public.nt_teams t),
  co as (select rk.user_id, tm.cc, row_number() over (order by rk.um) - 1 as k from tm join rk on rk.n = tm.n),
  re as (select rk.user_id, (row_number() over (order by rk.pos, rk.um desc) - 1) % 16 as k from rk where rk.n > 16),
  sq as (select * from real_q union all
         select co.user_id, co.cc, not exists (select 1 from real_q x where x.co and x.cc = co.cc) from co union all
         select re.user_id, co.cc, false from re join co on co.k = re.k),
  f as (select sq.cc, sq.co, p.name, p.state->>'pos' as pos, public.nt_um(p.pub) as um from sq join public.players p on p.user_id = sq.user_id)
  select jsonb_build_object('t', (select jsonb_agg(jsonb_build_array(t.cc, t.grp, t.seat, (select f.name from f where f.cc = t.cc and f.co limit 1)) order by t.grp, t.seat) from public.nt_teams t),
    'm', (select jsonb_agg(jsonb_build_array(m.id, m.rnd, m.grp, extract(epoch from m.kickoff)::bigint, m.home, m.away, m.hg, m.ag, m.hl, m.al) order by m.id) from public.nt_matches m),
    's', (select coalesce(jsonb_agg(jsonb_build_array(f.cc, f.name, f.pos, f.um) order by f.um desc, f.name), '[]'::jsonb) from f),
    'me', (select q.cc from public.nt_squad q where q.user_id = p_uid),
    'co', exists (select 1 from public.nt_teams t where t.coach = p_uid),
    'pre', not v_open) into r;
  return jsonb_build_object('ok', true, 'data', jsonb_build_object('nt', r));
end $f$;

-- Losowanie: raz na konto. Gracz trafia do kadry, której najbardziej brakuje jego pozycji (kadry różnią się najwyżej o dwóch graczy), potem liczy się liczba graczy,
-- a na końcu siła: mocniejszy gracz trafia do jednej z trzech najsłabszych pasujących kadr, słabszy do jednej z najmocniejszych. Selekcjonerów wyznacza nt_start.
create function public.nt_draw(p_uid uuid, p_arg jsonb, p_commit boolean) returns jsonb language plpgsql set search_path to '' as $f$
declare v_pos text; v_um numeric; v_cc text; v_med numeric; v_co boolean := false; v_open boolean := (select open from public.nt_cfg); v_adm boolean := exists (select 1 from public.admins where user_id = p_uid);
begin
  if p_commit then perform pg_advisory_xact_lock(7331, 1); end if;
  select state->>'pos', public.nt_um(pub) into v_pos, v_um from public.players where user_id = p_uid;
  if v_pos is null then return jsonb_build_object('ok', false, 'err', 'Najpierw stwórz piłkarza.'); end if;
  if not v_open and not v_adm then return jsonb_build_object('ok', false, 'err', 'Reprezentacje ruszą wkrótce.'); end if;
  if v_open and v_adm then return jsonb_build_object('ok', false, 'err', 'To konto nie bierze udziału w losowaniu.'); end if;
  -- podgląd: administracja może losować wiele razy, jako gracz z topki albo zwykły
  if not v_open and p_commit then update public.nt_teams set coach = null where coach = p_uid; delete from public.nt_squad where user_id = p_uid; end if;
  if v_open and exists (select 1 from public.nt_squad where user_id = p_uid) then return jsonb_build_object('ok', false, 'err', 'Masz już swoją kadrę. Losuje się raz na cały Puchar Świata.'); end if;
  if v_um < 100 then return jsonb_build_object('ok', false, 'err', 'Kadrę wylosujesz, gdy będziesz mieć 100 um.'); end if;
  if not p_commit then return jsonb_build_object('ok', true); end if;
  v_co := not v_open and coalesce(p_arg->>'co', '') = '1';
  select percentile_cont(0.5) within group (order by public.nt_um(p.pub)) into v_med from public.players p where public.nt_um(p.pub) >= 100 and p.updated_at > now() - interval '4 days';
  with c as (select t.cc, count(q.user_id) as n, count(q.user_id) filter (where p.state->>'pos' = v_pos) as ps, coalesce(sum(public.nt_um(p.pub)), 0) as um
             from public.nt_teams t left join public.nt_squad q on q.cc = t.cc left join public.players p on p.user_id = q.user_id group by t.cc),
  d as (select c.*, rank() over (order by c.ps, c.n) as rk from c where c.n <= (select min(n) from c) + 1),
  e as (select d.cc from d where d.rk = 1 order by case when v_um >= v_med then d.um else -d.um end, random() limit 3)
  select e.cc into v_cc from e order by random() limit 1;
  insert into public.nt_squad(user_id, cc) values (p_uid, v_cc);
  if v_co then update public.nt_teams set coach = p_uid where cc = v_cc; end if;
  -- wylosowany kraj zastępuje ten wybrany przy zakładaniu konta: na profilu, w toplistach i wszędzie obok nazwy gracza
  update public.players set state = jsonb_set(state, '{nat}', to_jsonb(v_cc)), pub = case when pub ? 'nat' then jsonb_set(pub, '{nat}', to_jsonb(v_cc)) else pub end, rev = rev + 1 where user_id = p_uid;
  return public.nt_info(p_uid);
end $f$;

-- Start dla graczy (uruchamiany ręcznie, raz): czyści podgląd, wyznacza selekcjonerami 16 najlepszych z rankingu um grających w ostatnich 4 dniach,
-- każdemu losuje inny kraj i otwiera losowanie dla reszty
create function public.nt_start() returns int language plpgsql set search_path to '' as $f$
declare x record; n int := 0;
begin
  perform pg_advisory_xact_lock(7331, 1);
  if (select open from public.nt_cfg) then return 0; end if;
  update public.nt_teams set coach = null where coach is not null; delete from public.nt_squad where true;
  for x in select a.user_id, b.cc, b.name from
      (select p.user_id, row_number() over (order by public.nt_um(p.pub) desc, p.name) as n from public.players p where p.updated_at > now() - interval '4 days' and public.nt_um(p.pub) >= 100
         and p.state->>'pos' is not null and not exists (select 1 from public.admins z where z.user_id = p.user_id)) a
      join (select t.cc, t.name, row_number() over (order by random()) as n from public.nt_teams t) b on b.n = a.n loop
    insert into public.nt_squad(user_id, cc) values (x.user_id, x.cc);
    update public.nt_teams set coach = x.user_id where cc = x.cc;
    update public.players set state = jsonb_set(state, '{nat}', to_jsonb(x.cc)), pub = case when pub ? 'nat' then jsonb_set(pub, '{nat}', to_jsonb(x.cc)) else pub end, rev = rev + 1 where user_id = x.user_id;
    insert into public.rewards(user_id, d) values (x.user_id, jsonb_build_object('k', 'info', 't', format('Jesteś w najlepszej szesnastce rankingu i zostajesz selekcjonerem kadry: %s. Szczegóły w Rozgrywkach, w zakładce Puchar Świata.', x.name)));
    n := n + 1;
  end loop;
  update public.nt_cfg set open = true where id;
  return n;
end $f$;

-- Raz dziennie: selekcjoner, którego nie było 4 dni, oddaje funkcję najlepszemu grającemu z kadry. Od 10 stycznia tak samo obsadzamy wolne miejsca.
create function public.nt_coaches() returns void language plpgsql set search_path to '' as $f$
declare t record; v uuid;
begin
  if not (select open from public.nt_cfg) then return; end if;
  perform pg_advisory_xact_lock(7331, 1);
  for t in select x.cc, x.name, x.coach from public.nt_teams x left join public.players p on p.user_id = x.coach
           where (x.coach is null and now() >= '2027-01-10 00:00 Europe/Warsaw') or p.updated_at < now() - interval '4 days' loop
    select q.user_id into v from public.nt_squad q join public.players p on p.user_id = q.user_id
      where q.cc = t.cc and q.user_id is distinct from t.coach and p.updated_at > now() - interval '4 days'
      order by public.nt_um(p.pub) desc, p.name limit 1;
    continue when v is null;
    update public.nt_teams set coach = v where cc = t.cc;
    insert into public.rewards(user_id, d) values (v, jsonb_build_object('k', 'info', 't', format('Zostajesz selekcjonerem kadry: %s. Szczegóły w Rozgrywkach, w zakładce Puchar Świata.', t.name)));
  end loop;
end $f$;

revoke all on function public.nt_um(jsonb), public.nt_start(), public.nt_info(uuid), public.nt_draw(uuid, jsonb, boolean), public.nt_coaches() from public, anon, authenticated;
grant execute on function public.nt_um(jsonb), public.nt_start(), public.nt_info(uuid), public.nt_draw(uuid, jsonb, boolean), public.nt_coaches() to service_role;

-- Wejście z gry: odczyt przez istniejącą akcję „inv” z polem nt, losowanie jako „ntdraw”
do $do$
declare s text := pg_get_functiondef('public.player_api(uuid,text,jsonb,boolean)'::regprocedure); a text := '  if p_op = ''inv'' then return'; n text;
begin
  n := replace(s, a, '  if p_op = ''inv'' and p_arg ? ''nt'' then return case when p_commit then public.nt_info(p_uid) else jsonb_build_object(''ok'', true) end; end if;' || chr(10)
    || '  if p_op = ''ntdraw'' then return public.nt_draw(p_uid, p_arg, p_commit); end if;' || chr(10) || a);
  if n = s then raise exception 'player_api: nie znaleziono miejsca'; end if;
  execute n;
end $do$;
select cron.schedule('nt-coaches', '41 3 * * *', 'select public.nt_coaches()');
