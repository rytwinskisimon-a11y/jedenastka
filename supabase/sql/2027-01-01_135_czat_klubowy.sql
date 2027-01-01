-- Czat klubowy: pokój 'c' z numerem klubu. Czyta go tylko właściciel i zawodnicy tego klubu, wpisy od dnia dołączenia.
alter table public.chat add column if not exists club smallint references public.clubs(id) on delete cascade;
alter table public.chat drop constraint if exists chat_room_ok;
alter table public.chat add constraint chat_room_ok check (room in ('o', 'k', 'm', 'p', 's', 'c') and (room = 'c') = (club is not null));
create index if not exists chat_club_id on public.chat(club, id desc) where club is not null;
-- Klub gracza i od kiedy w nim jest
create or replace function public.chat_club_of(p_uid uuid) returns table(club smallint, since timestamptz) language sql stable set search_path to '' as $f$
  select z.id, z.at from (select k.id, k.joined_at as at, 0 as o from public.clubs k where k.owner = p_uid
    union all select m.club_id, m.joined_at, 1 from public.club_members m where m.user_id = p_uid) z order by z.o limit 1
$f$;
revoke all on function public.chat_club_of(uuid) from public, anon, authenticated;
grant execute on function public.chat_club_of(uuid) to service_role;
-- To samo dla zalogowanego gracza, tylko o nim samym; używa tego reguła odczytu
create or replace function public.chat_club() returns table(club smallint, since timestamptz) language sql stable security definer set search_path to '' as $f$
  select c.club, c.since from public.chat_club_of(auth.uid()) c
$f$;
revoke all on function public.chat_club() from public, anon;
grant execute on function public.chat_club() to authenticated, service_role;
drop policy if exists chat_read on public.chat;
create policy chat_read on public.chat for select to authenticated using (not hidden and (room <> 'c'
  or (club = (select c.club from public.chat_club() c) and at >= (select c.since from public.chat_club() c))));
do $p$ declare s text; n text; begin
  s := pg_get_functiondef((select oid from pg_proc where proname = 'player_api_chat' and pronamespace = 'public'::regnamespace));
  n := replace(s, 'v_admin boolean;', 'v_admin boolean; v_rm text := case when p_arg->>''room'' in (''o'', ''k'', ''m'', ''p'', ''c'') then p_arg->>''room'' else ''o'' end; v_cl smallint; v_gap int; x record;');
  if n = s then raise exception 'brak 1'; end if; s := n;
  n := replace(s, $a$    select max(at) into v_last from public.chat where pid = me.pid and room <> 's';
    if v_last is not null and v_last > now() - interval '15 seconds' then
      return jsonb_build_object('ok', false, 'err', 'Między wiadomościami jest 15 sekund przerwy. Następną wyślesz za ' || ceil(extract(epoch from (v_last + interval '15 seconds' - now())))::int || ' s.'); end if;$a$,
    $a$    if v_rm = 'c' then
      select c.club into v_cl from public.chat_club_of(p_uid) c;
      if v_cl is null then return jsonb_build_object('ok', false, 'err', 'Czat klubowy działa, gdy grasz w klubie.'); end if;
    end if;
    -- w klubie rozmawia kilka osób, więc przerwa jest krótsza
    v_gap := case when v_rm = 'c' then 5 else 15 end;
    select max(at) into v_last from public.chat where pid = me.pid and room <> 's';
    if v_last is not null and v_last > now() - make_interval(secs => v_gap) then
      return jsonb_build_object('ok', false, 'err', 'Między wiadomościami jest ' || v_gap || ' sekund przerwy. Następną wyślesz za ' || ceil(extract(epoch from (v_last + make_interval(secs => v_gap) - now())))::int || ' s.'); end if;$a$);
  if n = s then raise exception 'brak 2'; end if; s := n;
  n := replace(s, $a$insert into public.chat(pid, name, body, room) values (me.pid, me.name, v_txt, case when p_arg->>'room' in ('o', 'k', 'm', 'p') then p_arg->>'room' else 'o' end);$a$,
    $a$insert into public.chat(pid, name, body, room, club) values (me.pid, me.name, v_txt, v_rm, v_cl);$a$);
  if n = s then raise exception 'brak 3'; end if; s := n;
  n := replace(s, $a$    if p_commit then update public.chat set rep = rep + 1 where id = v_id; end if;$a$,
    $a$    -- wpis z czatu klubowego zgłasza tylko ktoś z tego klubu; administrator nie widzi tej rozmowy, więc dostaje treść zgłoszonego wpisu
    select c.id, c.room, c.club, c.name, c.body, c.rep, c.hidden into x from public.chat c where c.id = v_id;
    if x.room = 'c' then
      if x.hidden or x.club is distinct from (select c.club from public.chat_club_of(p_uid) c) then return jsonb_build_object('ok', false, 'err', 'Nie ma takiego wpisu.'); end if;
      if p_commit and x.rep = 0 then
        insert into public.rewards(user_id, d) select a.user_id, jsonb_build_object('t', format('Zgłoszony wpis nr %s w czacie klubu %s. Autor: %s. Treść: %s', x.id, (select k.name from public.clubs k where k.id = x.club), x.name, x.body), 'k', 'info', 'rk', 'cz') from public.admins a;
      end if;
    end if;
    if p_commit then update public.chat set rep = rep + 1 where id = v_id; end if;$a$);
  if n = s then raise exception 'brak 4'; end if; execute n;
  -- zgłoszenie znika po 30 dniach tak jak wpis
  s := pg_get_functiondef((select oid from pg_proc where proname = 'retention_tick' and pronamespace = 'public'::regnamespace));
  n := replace(s, $a$  delete from public.pm where at < now() - interval '180 days';$a$, $a$  delete from public.rewards where d->>'rk' = 'cz' and at < now() - interval '30 days';
  delete from public.pm where at < now() - interval '180 days';$a$);
  if n = s then raise exception 'brak 5'; end if; execute n;
  -- usunięcie konta: zgłoszenia jego wpisów też
  s := pg_get_functiondef((select oid from pg_proc where proname = 'player_api_acc' and pronamespace = 'public'::regnamespace));
  n := replace(s, $a$    delete from public.chat where pid = me.pid;$a$, $a$    delete from public.rewards r where r.d->>'rk' = 'cz' and exists (select 1 from public.chat c where c.pid = me.pid and r.d->>'t' like 'Zgłoszony wpis nr ' || c.id || ' %');
    delete from public.chat where pid = me.pid;$a$);
  if n = s then raise exception 'brak 6'; end if; execute n;
end $p$;
