-- Okno „Co czeka jutro” dla nowych graczy: klucz 'jutro' w seen_first. Zwraca 1 tylko raz i tylko dla konta założonego w ostatniej dobie.
alter table public.player_seen drop constraint player_seen_k_check;
alter table public.player_seen add constraint player_seen_k_check check (k in ('kd', 'jutro'));
create or replace function public.seen_first(p_k text) returns integer
language plpgsql security definer set search_path to '' as $f$
declare v_new boolean;
begin
  if auth.uid() is null or p_k is null or p_k not in ('kd', 'jutro') then return -1; end if;
  if not exists (select 1 from public.players p where p.user_id = auth.uid()) then return -1; end if;
  if p_k = 'jutro' then
    select u.created_at > now() - interval '24 hours' into v_new from auth.users u where u.id = auth.uid();
    if not coalesce(v_new, false) then return 0; end if;
  end if;
  insert into public.player_seen (user_id, k) values (auth.uid(), p_k) on conflict do nothing;
  return case when found then 1 else 0 end;
end $f$;
revoke all on function public.seen_first(text) from public, anon;
grant execute on function public.seen_first(text) to authenticated;
