-- Historia zwycięzców rozgrywek (2026-12-22).
-- Tabela honours trzyma podium ligi (comp 'L', miejsca 1-3) oraz zdobywcę i finalistę pucharu kraju (comp 'C'),
-- z nazwą klubu i właściciela z dnia zapisu. Puchar Mistrzów ('M') i Puchar Europejski ('E') zapisze się pod lg 'EU'.
-- honours_save woła league_tick tuż przed przejściem na kolejny sezon; honours_list wraca w league_info jako hist.
-- Stan funkcji odczytany z bazy po wdrożeniu.

create table if not exists public.honours (
  comp text not null, lg text not null, season integer not null, place smallint not null,
  club smallint, club_name text not null, owner_name text, pts integer,
  at timestamp with time zone not null default now(),
  primary key (comp, lg, season, place));
alter table public.honours enable row level security;
revoke all on public.honours from public, anon, authenticated;
grant all on public.honours to service_role;

CREATE OR REPLACE FUNCTION public.honours_save(p_season integer)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$;

CREATE OR REPLACE FUNCTION public.honours_list(p_lg text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$;

revoke all on function public.honours_save(integer) from public, anon, authenticated;
revoke all on function public.honours_list(text) from public, anon, authenticated;
grant execute on function public.honours_save(integer) to service_role;
grant execute on function public.honours_list(text) to service_role;

-- W league_tick przed zmianą sezonu dopisane: perform public.honours_save(<kończący się sezon>);
-- W league_info do wyniku dopisane: 'hist', public.honours_list(<liga>).
