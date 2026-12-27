-- Czat: krótkie wpisy z gry (pokój s) o tym, co udało się graczom: próg umiejętności, nowy klub, karta legendarna, nowy gracz.
-- Treść to kod, na przykład 'um|2000'. Zdanie układa z niego gra. Wpis jest przypisany do gracza, więc znika razem z jego kontem i po 30 dniach.
alter table public.chat drop constraint chat_room_ok;
alter table public.chat add constraint chat_room_ok check (room in ('o', 'k', 'm', 'p', 's'));
create or replace function public.chat_sys(p_uid uuid, p_body text) returns void language plpgsql set search_path to '' as $f$
begin
  insert into public.chat(pid, name, body, room)
    select p.pid, p.name, left(p_body, 120), 's' from public.players p
     where p.user_id = p_uid and p.pid is not null and p.name is not null
       and not exists (select 1 from public.admins a where a.user_id = p_uid)
       and not exists (select 1 from public.chat c where c.pid = p.pid and c.room = 's' and c.body = left(p_body, 120) and c.at > now() - case when p_body like 'leg|%' then interval '1 minute' else interval '30 days' end);
exception when others then null;
end $f$;
revoke all on function public.chat_sys(uuid, text) from public, anon, authenticated;
-- próg umiejętności: liczy się tylko najwyższy przekroczony
create or replace function public.chat_um_trg() returns trigger language plpgsql security definer set search_path to '' as $f$
declare t int;
begin
  if jsonb_typeof(new.pub->'um') <> 'number' or jsonb_typeof(old.pub->'um') <> 'number' then return null; end if;
  select max(x) into t from unnest(array[500, 1000, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000, 50000, 75000, 100000, 150000, 200000, 300000, 500000, 750000, 1000000]) x
   where x > (old.pub->>'um')::numeric and x <= (new.pub->>'um')::numeric;
  if t is not null then perform public.chat_sys(new.user_id, 'um|' || t); end if;
  return null;
exception when others then return null;
end $f$;
create trigger players_chat_um after update of pub on public.players for each row
  when ((old.pub->'um') is distinct from (new.pub->'um')) execute function public.chat_um_trg();
-- nowy gracz: najwyżej 3 wpisy na godzinę
create or replace function public.chat_new_trg() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  if (select count(*) from public.chat where room = 's' and body = 'nowy|' and at > now() - interval '1 hour') < 3 then perform public.chat_sys(new.user_id, 'nowy|'); end if;
  return null;
exception when others then return null;
end $f$;
create trigger players_chat_new after insert on public.players for each row execute function public.chat_new_trg();
create or replace function public.chat_club_trg() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  perform public.chat_sys(new.owner, 'klub|' || new.name);
  return null;
exception when others then return null;
end $f$;
create trigger clubs_chat_owner after update of owner on public.clubs for each row
  when (new.owner is not null and new.owner is distinct from old.owner) execute function public.chat_club_trg();
create or replace function public.chat_leg_trg() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  if new.k = 'leg' then perform public.chat_sys(new.user_id, 'leg|' || new.c); end if;
  return null;
exception when others then return null;
end $f$;
create trigger feats_chat after insert on public.feats for each row execute function public.chat_leg_trg();
revoke all on function public.chat_um_trg(), public.chat_new_trg(), public.chat_club_trg(), public.chat_leg_trg() from public, anon, authenticated;
-- wpisy z gry nie liczą się do przerwy między wiadomościami, limitu nowych kont ani ostrzeżenia o zalewie czatu
do $m$ declare d text; a text; b text; begin
  select pg_get_functiondef('public.player_api_chat(uuid,text,jsonb,boolean)'::regprocedure) into d;
  a := 'select max(at) into v_last from public.chat where pid = me.pid;'; b := '(select count(*) from public.chat where pid = me.pid) >= 10';
  if (length(d) - length(replace(d, a, ''))) <> length(a) or (length(d) - length(replace(d, b, ''))) <> length(b) then raise exception 'czat'; end if;
  d := replace(replace(d, a, 'select max(at) into v_last from public.chat where pid = me.pid and room <> ''s'';'), b, '(select count(*) from public.chat where pid = me.pid and room <> ''s'') >= 10');
  execute d;
  select pg_get_functiondef('public.guard_tick()'::regprocedure) into d;
  a := 'from public.chat where at > now() - interval ''10 minutes'';';
  if (length(d) - length(replace(d, a, ''))) <> length(a) then raise exception 'straznik'; end if;
  execute replace(d, a, 'from public.chat where room <> ''s'' and at > now() - interval ''10 minutes'';');
end $m$;
-- na start: dzisiejsze zdarzenia, w kolejności czasu
insert into public.chat(pid, name, body, room, at)
  select p.pid, p.name, z.b, 's', z.at from (
    select user_id, 'nowy|' as b, created_at as at from public.players where created_at > '2026-12-27 05:00+00'
    union all select owner, 'klub|' || name, joined_at from public.clubs where owner is not null and joined_at > '2026-12-27 05:00+00'
    union all select user_id, 'leg|' || c, at from public.feats where at > '2026-12-27 05:00+00') z
  join public.players p on p.user_id = z.user_id
 where p.pid is not null and p.name is not null and not exists (select 1 from public.admins a where a.user_id = z.user_id) order by z.at;
