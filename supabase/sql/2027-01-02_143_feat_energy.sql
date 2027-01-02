-- Ogłoszenie dla wszystkich, gdy ktoś wyciągnie 150 energii z paczki. Ten sam dziennik co legendy (feats), pozycja 'en150'.
-- Działa tylko wtedy, gdy zmieniła się ostatnio otwarta paczka (S.ep.l), i nigdy nie blokuje zapisu gry.
alter table public.feats drop constraint feats_k_check;
alter table public.feats add constraint feats_k_check check (k in ('leg', 'en'));
create function public.feat_energy() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  if coalesce((new.state->'ep'->'l'->>'x')::numeric, 0) >= 150
     and not exists (select 1 from public.admins a where a.user_id = new.user_id) then
    insert into public.feats (user_id, k, c) values (new.user_id, 'en', 'en150');
  end if;
  return null;
exception when others then return null;
end $f$;
revoke all on function public.feat_energy() from public, anon, authenticated;
create trigger players_feat_energy after update of state on public.players for each row
  when ((old.state->'ep'->'l') is distinct from (new.state->'ep'->'l')) execute function public.feat_energy();
