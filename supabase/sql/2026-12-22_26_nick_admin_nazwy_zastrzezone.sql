-- Konto administratora dostało nick ADMIN (2026-12-22); w grze ten nick jest pisany na czerwono.
-- Nazwy podszywające się pod obsługę gry (admin, adm1n, moderator, support, obsługa gry) może mieć tylko administrator.
-- Błąd ma kod i treść jak przy zajętej nazwie, więc gracz zobaczy „Ta nazwa piłkarza jest już zajęta”.
create or replace function public.players_name_guard() returns trigger language plpgsql set search_path to '' as $f$
begin
  if lower(new.name) ~ '(adm[i1l!|]n|moderator|support|obs[lł]uga gry)' and not exists(select 1 from public.admins a where a.user_id = new.user_id) then
    raise exception 'duplicate key value violates unique constraint "players_name_key"' using errcode = '23505';
  end if;
  return new;
end $f$;
revoke all on function public.players_name_guard() from public, anon, authenticated;
drop trigger if exists players_name_guard on public.players;
create trigger players_name_guard before insert or update of name on public.players for each row execute function public.players_name_guard();
