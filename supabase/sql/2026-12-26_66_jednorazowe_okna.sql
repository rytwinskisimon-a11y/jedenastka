-- Okna, które każdy gracz widzi raz, na dowolnym urządzeniu. seen_first zwraca 1 tylko za pierwszym razem. Klucz 'kd': samouczek pojedynków na karty.
create table public.player_seen (
  user_id uuid not null references auth.users(id) on delete cascade,
  k text not null check (k in ('kd')),
  at timestamptz not null default now(),
  primary key (user_id, k)
);
alter table public.player_seen enable row level security;
revoke all on table public.player_seen from public, anon, authenticated;
grant select, insert, update, delete on table public.player_seen to service_role;
create function public.seen_first(p_k text) returns integer
language plpgsql security definer set search_path to '' as $f$
begin
  if auth.uid() is null or p_k is null or p_k not in ('kd') then return -1; end if;
  if not exists (select 1 from public.players p where p.user_id = auth.uid()) then return -1; end if;
  insert into public.player_seen (user_id, k) values (auth.uid(), p_k) on conflict do nothing;
  return case when found then 1 else 0 end;
end $f$;
revoke all on function public.seen_first(text) from public, anon;
grant execute on function public.seen_first(text) to authenticated;
