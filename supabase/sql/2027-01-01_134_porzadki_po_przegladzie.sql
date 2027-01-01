-- Przegląd bezpieczeństwa i porządku, 1.01.2027
delete from public.rpc_hits h where not exists (select 1 from auth.users u where u.id = h.user_id);
alter table public.rpc_hits add constraint rpc_hits_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
drop function if exists public.rand_poisson(double precision);
drop function if exists public.par_strength(numeric);
drop function if exists public.club_slots(smallint);
drop function if exists public.club_top(numeric);
create index if not exists league_matches_home on public.league_matches(home);
create index if not exists league_matches_away on public.league_matches(away);
create index if not exists cup_matches_home on public.cup_matches(home);
create index if not exists cup_matches_away on public.cup_matches(away);
-- stara wersja sparingów w player_api_solo_in, do której nic już nie prowadziło (obsługuje je spar_api)
do $p$ declare s text; a int; b int; begin
  s := pg_get_functiondef((select oid from pg_proc where proname = 'player_api_solo_in' and pronamespace = 'public'::regnamespace));
  a := position(E'  if p_op in (''spar'', ''sparinfo'') then\n' in s); b := position(E'  if p_op <> ''mlive'' then return public.player_api_tit' in s);
  if a = 0 or b < a then raise exception 'brak'; end if;
  execute substr(s, 1, a - 1) || substr(s, b);
end $p$;
