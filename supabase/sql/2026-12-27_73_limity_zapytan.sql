-- Przeglądarka nie czyta już tabeli players: cały stan gry podaje serwer gry. Dwie funkcje wołane wprost z przeglądarki mają limit na konto.
revoke select on public.players from authenticated, anon;

create unlogged table if not exists public.rpc_hits (user_id uuid not null, fn text not null, at timestamptz not null default now(), n integer not null default 1, primary key (user_id, fn));
alter table public.rpc_hits enable row level security;
revoke all on public.rpc_hits from public, anon, authenticated;

create or replace function public.rpc_ok(p_fn text, p_max integer) returns boolean
language plpgsql security definer set search_path to '' as $f$
declare v integer;
begin
  if auth.uid() is null then return false; end if;
  insert into public.rpc_hits as h (user_id, fn) values (auth.uid(), p_fn)
  on conflict (user_id, fn) do update set n = case when h.at < now() - interval '10 minutes' then 1 else least(h.n + 1, 1000000) end,
                                          at = case when h.at < now() - interval '10 minutes' then now() else h.at end
  returning n into v;
  return v <= p_max;
end $f$;
revoke all on function public.rpc_ok(text, integer) from public, anon, authenticated;

create or replace function public.chat_avatars(p_pids bigint[]) returns table(pid bigint, av text)
language plpgsql volatile security definer set search_path to '' as $f$
#variable_conflict use_column
begin
  if not public.rpc_ok('av', 60) then return; end if;
  return query select p.pid, p.state->>'avatar' from public.players p
   where p.pid = any(p_pids[1:12])
     and length(p.state->>'avatar') <= 60000 and p.state->>'avatar' ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'
     and exists(select 1 from public.chat c where c.pid = p.pid and not c.hidden);
end $f$;

-- club_pick_in to dawna treść club_pick; club_pick tylko pilnuje limitu i ją woła
do $m$ declare d text := pg_get_functiondef('public.club_pick()'::regprocedure); begin
  if position('club_pick_in' in d) = 0 then
    execute replace(d, 'FUNCTION public.club_pick()', 'FUNCTION public.club_pick_in()');
    execute 'revoke all on function public.club_pick_in() from public, anon, authenticated';
    execute 'create or replace function public.club_pick() returns jsonb language plpgsql volatile security definer set search_path to '''' as $q$ begin if not public.rpc_ok(''club'', 60) then return null; end if; return public.club_pick_in(); end $q$';
  end if;
end $m$;
revoke all on function public.chat_avatars(bigint[]), public.club_pick() from public, anon;
grant execute on function public.chat_avatars(bigint[]), public.club_pick() to authenticated;
