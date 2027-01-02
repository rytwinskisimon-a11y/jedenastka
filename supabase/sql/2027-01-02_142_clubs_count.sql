-- Ile klubów ma 3, 2, 1 i 0 graczy (razem z właścicielem), tylko dla administratora (okienko obok licznika graczy). Każdy inny dostaje null
create or replace function public.clubs_count() returns jsonb language sql stable security definer set search_path to '' as $$
  select case when exists (select 1 from public.admins a where a.user_id = auth.uid())
    then (select jsonb_object_agg(x.n, x.k) from (
      select s.n, count(*)::integer as k from (
        select c.id, case when c.owner is null then 0 else 1 + (select count(*) from public.club_members m where m.club_id = c.id and m.user_id <> c.owner) end as n
        from public.clubs c where c.lg is not null) s group by s.n) x) end $$;
revoke execute on function public.clubs_count() from public, anon;
grant execute on function public.clubs_count() to authenticated;
