-- Cztery najmocniejsze kluby każdej ligi (poziom bazowy 1,10 i wyżej) prowadzi komputer: gracz nie może ich przejąć.
-- Dzięki temu liga nie traci najmocniejszych rywali, gdy nowi gracze wybierają kluby. Kluby przejęte wcześniej zostają u właścicieli.
create or replace function public.club_top(p_factor numeric) returns boolean language sql immutable set search_path to '' as $f$ select p_factor >= 1.10 $f$;
revoke all on function public.club_top(numeric) from public, anon, authenticated;
grant execute on function public.club_top(numeric) to service_role;

create or replace function public.league_join(p_uid uuid, p_id smallint) returns text language plpgsql set search_path to '' as $function$
declare nm text;
begin
  update public.clubs set owner = p_uid, joined_at = now()
   where id = p_id and owner is null and not public.club_top(factor) and not exists(select 1 from public.clubs x where x.owner = p_uid) returning name into nm;
  return nm;
end $function$;
-- Do tego: ranking klubów (player_api, clubrank) podaje szósty element 1 dla klubu czołówki bez właściciela,
-- a league_info pole lk. Pełna treść podmiany jest w migracji kluby_czolowki_nie_do_przejecia w bazie.
