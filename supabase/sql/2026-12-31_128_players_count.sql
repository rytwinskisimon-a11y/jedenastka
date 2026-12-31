-- Licznik graczy dla administratora (dymek w grze). Każdy inny dostaje null
create or replace function public.players_count() returns integer language sql stable security definer set search_path to '' as $$
  select case when exists (select 1 from public.admins a where a.user_id = auth.uid())
    then (select count(*)::integer from public.players p where not exists (select 1 from public.admins a where a.user_id = p.user_id)) end $$;
revoke execute on function public.players_count() from public, anon;
grant execute on function public.players_count() to authenticated;
