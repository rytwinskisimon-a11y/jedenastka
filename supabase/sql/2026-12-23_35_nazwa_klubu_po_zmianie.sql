-- Zmiana nazwy klubu przez właściciela trafia od razu do tabeli klubów (liga, rankingi, profil klubu).
-- Wcześniej nowa nazwa zostawała tylko w zapisie gracza, więc ranking pokazywał ją, a odnośnik mówił „nie ma takiego klubu”.
create or replace function public.club_name_sync_trg() returns trigger language plpgsql security definer set search_path to '' as $f$
declare nm text;
begin
  if new.pub is null or (new.pub->>'club') is not distinct from (old.pub->>'club') then return new; end if;
  nm := left(btrim(regexp_replace(coalesce(new.pub->>'club', ''), '\s+', ' ', 'g')), 24);
  if length(nm) < 3 then return new; end if;
  update public.clubs c set name = nm
   where c.owner = new.user_id and c.name <> nm
     and not exists (select 1 from public.clubs o where o.id <> c.id and (lower(o.name) = lower(nm) or lower(o.bot_name) = lower(nm)));
  if found then delete from public.api_cache where k = 'clubrank'; end if;
  return new;
end $f$;
revoke all on function public.club_name_sync_trg() from public, anon, authenticated;
drop trigger if exists players_club_name on public.players;
create trigger players_club_name after update of pub on public.players for each row execute function public.club_name_sync_trg();
-- top_players dodatkowo nadpisuje pole club nazwą z tabeli klubów (pełna treść w migracji nazwa_klubu_po_zmianie).

-- Czy nazwę klubu ma już inny klub (obecną albo pierwotną), z pominięciem klubu pytającego właściciela. Pyta o to funkcja Edge przed akcją ren.
create or replace function public.club_name_taken(p_name text, p_uid uuid) returns boolean language sql stable set search_path to '' as $f$
  select exists(select 1 from public.clubs c
    where c.owner is distinct from p_uid
      and lower(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'))) in (lower(c.name), lower(c.bot_name)))
$f$;
revoke all on function public.club_name_taken(text, uuid) from public, anon, authenticated;
grant execute on function public.club_name_taken(text, uuid) to service_role;
