-- Czat w czterech pokojach: o = ogólny, k = kluby, m = mecze, p = pomoc. Dotychczasowe wpisy zostają w ogólnym.
alter table public.chat add column if not exists room text not null default 'o';
alter table public.chat add constraint chat_room_ok check (room in ('o', 'k', 'm', 'p'));
create index if not exists chat_room_id on public.chat (room, id desc);
grant select (room) on public.chat to authenticated;
do $m$ declare d text; o text := 'insert into public.chat(pid, name, body) values (me.pid, me.name, v_txt)';
begin
  select pg_get_functiondef('public.player_api_chat(uuid,text,jsonb,boolean)'::regprocedure) into d;
  if (length(d) - length(replace(d, o, ''))) / length(o) <> 1 then raise exception 'chat'; end if;
  execute replace(d, o, 'insert into public.chat(pid, name, body, room) values (me.pid, me.name, v_txt, case when p_arg->>''room'' in (''o'', ''k'', ''m'', ''p'') then p_arg->>''room'' else ''o'' end)');
end $m$;
