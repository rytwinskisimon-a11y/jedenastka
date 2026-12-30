-- Avatary do toplist: do 60 graczy naraz, tylko ci, którzy wgrali własny. Avatar i tak widać w profilu gracza.
create or replace function public.top_avatars(p_pids bigint[]) returns table(pid bigint, av text) language plpgsql security definer set search_path to '' as $function$
#variable_conflict use_column
begin
  if not public.rpc_ok('tav', 60) then return; end if;
  return query select p.pid, p.state->>'avatar' from public.players p
   where p.pid = any(p_pids[1:60]) and p.pub is not null
     and length(p.state->>'avatar') <= 60000 and p.state->>'avatar' ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'
     and not exists (select 1 from public.admins a where a.user_id = p.user_id);
end $function$;
revoke all on function public.top_avatars(bigint[]) from public, anon;
grant execute on function public.top_avatars(bigint[]) to authenticated;
