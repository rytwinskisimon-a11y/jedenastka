-- Jednorazowe okno „Co nowego w grze”: klucz n + data (n1230) w player_seen i seen_first. Konta młodsze niż dzień go nie widzą, bo dla nich wszystko jest nowe
alter table public.player_seen drop constraint player_seen_k_check;
alter table public.player_seen add constraint player_seen_k_check check (k in ('kd', 'jutro', 'dc') or k ~ '^n[0-9]{4}$');
create or replace function public.seen_first(p_k text) returns integer language plpgsql security definer set search_path to '' as $function$
declare v_new boolean; v_n boolean := p_k ~ '^n[0-9]{4}$';
begin
  if auth.uid() is null or p_k is null or not (v_n or p_k in ('kd', 'jutro', 'dc')) then return -1; end if;
  if v_n and p_k <> 'n1230' then return -1; end if;
  if not exists (select 1 from public.players p where p.user_id = auth.uid()) then return -1; end if;
  if v_n or p_k = 'jutro' then
    select u.created_at > now() - interval '24 hours' into v_new from auth.users u where u.id = auth.uid();
    if p_k = 'jutro' and not coalesce(v_new, false) then return 0; end if;
  end if;
  insert into public.player_seen (user_id, k) values (auth.uid(), p_k) on conflict do nothing;
  return case when found and not (v_n and coalesce(v_new, false)) then 1 else 0 end;
end $function$;
