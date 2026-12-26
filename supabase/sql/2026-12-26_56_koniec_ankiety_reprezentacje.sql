-- Koniec ankiety o reprezentacjach (26 grudnia 2026): 39 za, 5 przeciw. Głosy zostają w poll_votes, nowych serwer nie przyjmuje.
create or replace function public.poll_state(p_poll text) returns integer
language sql stable security definer set search_path to '' as $function$
  select -1
$function$;
create or replace function public.poll_vote(p_poll text, p_v boolean) returns boolean
language sql security definer set search_path to '' as $function$
  select false
$function$;
