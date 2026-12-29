-- Zaproszenia: gracz ma własny link, a nagrody dostaje dopiero za postępy znajomego (300, 1000 i 5000 um) i jego grę w kilku różnych dniach.
-- Zabezpieczenie: adresy z logowania (auth.sessions) porównujemy tylko u osób połączonych zaproszeniem i trzymamy wyłącznie ich skróty.
create table if not exists public.invite_cfg(id smallint primary key default 1 check (id = 1), salt text not null default md5(random()::text || clock_timestamp()::text || gen_random_uuid()::text));
insert into public.invite_cfg(id) values (1) on conflict do nothing;
create table if not exists public.invite_codes(user_id uuid primary key references auth.users(id) on delete cascade, code text not null unique, at timestamptz not null default now());
create table if not exists public.invites(friend uuid primary key references auth.users(id) on delete cascade, inviter uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(), days smallint not null default 0, last_day date, lv smallint not null default 0, fl smallint not null default 0, season integer, held boolean not null default false, okd boolean not null default false);
create index if not exists invites_inviter on public.invites(inviter);
create table if not exists public.invite_net(user_id uuid not null references auth.users(id) on delete cascade, day date not null, h text not null, primary key(user_id, day, h));
alter table public.invite_cfg enable row level security; alter table public.invite_codes enable row level security; alter table public.invites enable row level security; alter table public.invite_net enable row level security;
revoke all on public.invite_cfg, public.invite_codes, public.invites, public.invite_net from public, anon, authenticated;
grant all on public.invite_cfg, public.invite_codes, public.invites, public.invite_net to service_role;

-- Nowy piłkarz z kodem z linku (kod jest w danych rejestracji). Błąd zaproszenia nigdy nie może zatrzymać zakładania piłkarza.
create or replace function public.invite_trg() returns trigger language plpgsql security definer set search_path to '' as $f$
declare v_c text; v_inv uuid;
begin
  begin
    select lower(u.raw_user_meta_data->>'inv') into v_c from auth.users u where u.id = new.user_id;
    if v_c ~ '^[a-z0-9]{7}$' then
      select c.user_id into v_inv from public.invite_codes c join public.players p on p.user_id = c.user_id where c.code = v_c;
      if v_inv is not null and v_inv <> new.user_id then
        insert into public.invites(friend, inviter) values (new.user_id, v_inv) on conflict do nothing;
        if found then insert into public.rewards(user_id, d) values (v_inv, jsonb_build_object('k', 'info', 't', format('%s zaczyna grę z Twojego zaproszenia. Postępy zobaczysz na stronie Zaproś znajomych.', new.name))); end if;
      end if;
    end if;
  exception when others then raise warning 'zaproszenie: %', sqlerrm; end;
  return null;
end $f$;
drop trigger if exists players_invite on public.players;
create trigger players_invite after insert on public.players for each row execute function public.invite_trg();

-- Nazwa zapraszającego na stronie głównej. Zna ją tylko ten, kto ma kod z linku
create or replace function public.invite_from(p_code text) returns text language sql stable security definer set search_path to '' as $f$
  select p.name from public.invite_codes c join public.players p on p.user_id = c.user_id where p_code ~ '^[a-z0-9]{7}$' and c.code = p_code $f$;
revoke all on function public.invite_from(text) from public; grant execute on function public.invite_from(text) to anon, authenticated, service_role;

-- Czy znajomy gra z tego samego internetu: co najmniej połowa jego dni ma ten sam adres co zapraszający albo wcześniej zaproszona osoba (dzień do dnia, z zapasem jednej doby)
create or replace function public.invite_same(p_friend uuid) returns boolean language sql stable set search_path to '' as $f$
  with i as (select * from public.invites where friend = p_friend),
  o as (select inviter as u from i union select x.friend from public.invites x, i where x.inviter = i.inviter and x.friend <> i.friend and (x.at, x.friend) < (i.at, i.friend)),
  d as (select n.day, bool_or(exists(select 1 from public.invite_net m, o where m.user_id = o.u and m.h = n.h and abs(m.day - n.day) <= 1)) as z from public.invite_net n where n.user_id = p_friend group by n.day)
  select case when count(*) = 0 then true else count(*) filter (where z) * 2 >= count(*) end from d $f$;

create or replace function public.invite_tick() returns integer language plpgsql security definer set search_path to '' as $f$
declare r record; v_day date := (now() at time zone 'Europe/Warsaw')::date; v_s int; n int := 0; v_max constant int := 10; same boolean;
  um_need int[] := array[300, 1000, 5000]; dn int[] := array[3, 4, 7]; pt int[] := array[40, 100, 200]; ls int[] := array[3, 5, 0];
begin
  if not exists(select 1 from public.invites) then return 0; end if;
  perform pg_advisory_xact_lock(7331);
  select season into v_s from public.league_meta;
  insert into public.invite_net(user_id, day, h)
    select distinct s.user_id, (z.t at time zone 'Europe/Warsaw')::date, encode(sha256(convert_to((case when family(s.ip) = 6 then host(network(set_masklen(s.ip, 64))) else host(s.ip) end) || c.salt, 'UTF8')), 'hex')
      from auth.sessions s cross join public.invite_cfg c cross join lateral (select greatest(s.created_at, coalesce(s.refreshed_at at time zone 'UTC', s.created_at)) as t) z
     where s.ip is not null and z.t > now() - interval '26 hours' and (exists(select 1 from public.invites i where i.friend = s.user_id and i.lv < 3) or exists(select 1 from public.invites i where i.inviter = s.user_id and i.lv < 3))
    on conflict do nothing;
  delete from public.invite_net where day < v_day - 60;
  -- dzień gry liczy się dopiero po wykonanym treningu
  update public.invites i set days = i.days + 1, last_day = v_day from public.players p
   where p.user_id = i.friend and i.lv < 3 and i.last_day is distinct from v_day and p.state#>>'{day,d}' = v_day::text and case when p.state#>>'{day,done}' ~ '^[0-9]{1,6}$' then (p.state#>>'{day,done}')::int else 0 end > 0;
  for r in select i.*, p.name, coalesce(case when jsonb_typeof(p.pub->'um') = 'number' then (p.pub->>'um')::numeric end, 0) as um,
             (exists(select 1 from public.clubs c where c.owner = i.friend) or exists(select 1 from public.club_members cm where cm.user_id = i.friend)) as kl
             from public.invites i join public.players p on p.user_id = i.friend where i.lv < 3 or i.fl < 2 order by i.at, i.friend loop
    -- nagrody znajomego
    if r.fl < 1 and r.um >= 100 and r.kl then
      insert into public.rewards(user_id, d) values (r.friend, jsonb_build_object('k', 'info', 't', 'Nagroda na start z zaproszenia: +50 energii i 3 losowania kart.', 'en', 50, 'los', 3)); update public.invites set fl = 1 where friend = r.friend; r.fl := 1; n := n + 1;
    end if;
    if r.fl = 1 and r.um >= 1000 then
      insert into public.rewards(user_id, d) values (r.friend, jsonb_build_object('k', 'info', 't', 'Nagroda z zaproszenia za 1000 um: 5 losowań kart.', 'los', 5)); update public.invites set fl = 2 where friend = r.friend; n := n + 1;
    end if;
    -- nagroda zapraszającego
    if r.lv < 3 and r.um >= um_need[r.lv + 1] and r.days >= dn[r.lv + 1] then
      same := not r.okd and public.invite_same(r.friend);
      if same <> r.held then
        update public.invites set held = same where friend = r.friend;
        if same and (select count(*) from public.invites x where x.inviter = r.inviter and x.held) = 2 then
          perform public.guard_note('zaproszenia', (select pid::text from public.players where user_id = r.inviter), format('zaproszenia gracza %s: co najmniej 2 konta z tego samego internetu co on albo inne jego zaproszenie. Nagrody są wstrzymane.', (select name from public.players where user_id = r.inviter)));
        end if;
      end if;
      continue when same;
      continue when r.lv = 0 and (select count(*) from public.invites x where x.inviter = r.inviter and x.lv > 0 and x.season = v_s) >= v_max;
      insert into public.rewards(user_id, d) values (r.inviter, jsonb_strip_nulls(jsonb_build_object('k', 'info', 'pot', pt[r.lv + 1], 'los', nullif(ls[r.lv + 1], 0), 'kar', case when r.lv = 2 then 2 end,
        't', format('%s ma już %s um. Nagroda za zaproszenie: talent +%s i %s.', r.name, um_need[r.lv + 1], pt[r.lv + 1], (array['3 losowania kart', '5 losowań kart', 'pewna karta epicka'])[r.lv + 1]))));
      update public.invites set lv = r.lv + 1, season = coalesce(season, v_s) where friend = r.friend; n := n + 1;
    end if;
  end loop;
  return n;
end $f$;

create or replace function public.invite_info(p_uid uuid) returns jsonb language plpgsql set search_path to '' as $f$
declare v_c text; i int;
begin
  if not exists(select 1 from public.players where user_id = p_uid) then return jsonb_build_object('ok', false, 'err', 'Najpierw stwórz piłkarza.'); end if;
  select code into v_c from public.invite_codes where user_id = p_uid;
  for i in 1..5 loop
    exit when v_c is not null;
    -- bez liter i cyfr, które łatwo pomylić
    insert into public.invite_codes(user_id, code) values (p_uid, (select string_agg(substr('abcdefghjkmnpqrstuvwxyz23456789', 1 + floor(random() * 31)::int, 1), '') from generate_series(1, 7))) on conflict do nothing;
    select code into v_c from public.invite_codes where user_id = p_uid;
  end loop;
  return jsonb_build_object('ok', true, 'data', jsonb_build_object('inv', jsonb_build_object('c', v_c, 'max', 10,
    'n', (select count(*) from public.invites x where x.inviter = p_uid and x.lv > 0 and x.season = (select season from public.league_meta)),
    'l', (select coalesce(jsonb_agg(jsonb_build_array(q.name, q.um, q.days, q.lv, case when q.held then 1 else 0 end) order by q.at desc), '[]'::jsonb) from (
      select p.name, coalesce(case when jsonb_typeof(p.pub->'um') = 'number' then (p.pub->>'um')::numeric end, 0) as um, x.days, x.lv, x.held, x.at from public.invites x join public.players p on p.user_id = x.friend where x.inviter = p_uid order by x.at desc limit 50) q))));
end $f$;
revoke all on function public.invite_trg(), public.invite_same(uuid), public.invite_tick(), public.invite_info(uuid) from public, anon, authenticated;
grant execute on function public.invite_same(uuid), public.invite_tick(), public.invite_info(uuid) to service_role;

do $m$ declare d text; a text;
begin
  select pg_get_functiondef('public.player_api(uuid,text,jsonb,boolean)'::regprocedure) into d;
  if position('invite_info' in d) = 0 then
    a := 'if p_op = ''asst'' then return public.club_asst'; if position(a in d) = 0 then raise exception 'player_api: brak miejsca'; end if;
    execute replace(d, a, 'if p_op = ''inv'' then return case when p_commit then public.invite_info(p_uid) else jsonb_build_object(''ok'', true) end; end if;' || chr(10) || '  ' || a);
  end if;
  select pg_get_functiondef('public.player_api_acc(uuid,text,jsonb,boolean)'::regprocedure) into d;
  if position('zaproszenia' in d) = 0 then
    a := '''opinie'', (select coalesce('; if position(a in d) = 0 then raise exception 'player_api_acc: brak miejsca'; end if;
    execute replace(d, a, '''zaproszenia'', (select jsonb_build_object(''kod_linku'', (select ic.code from public.invite_codes ic where ic.user_id = p_uid), ''zaproszony_przez'', (select ip.name from public.invites iv join public.players ip on ip.user_id = iv.inviter where iv.friend = p_uid), ''zaproszeni'', (select coalesce(jsonb_agg(ip.name), ''[]''::jsonb) from public.invites iv join public.players ip on ip.user_id = iv.friend where iv.inviter = p_uid), ''dni_ze_skrotem_adresu'', (select count(*) from public.invite_net nn where nn.user_id = p_uid))),' || chr(10) || '      ' || a);
  end if;
end $m$;
select cron.schedule('invite-tick', '4-59/10 * * * *', 'select public.invite_tick()');
