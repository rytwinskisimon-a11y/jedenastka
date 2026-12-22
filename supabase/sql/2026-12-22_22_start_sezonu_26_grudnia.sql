-- Start sezonu 1 przełożony z 23 na 26 grudnia 2026 (2026-12-22). Wykonane, gdy żaden mecz nie był rozegrany.
update public.league_matches set kickoff = kickoff + interval '3 days' where season = 1;  -- 1440 meczów
update public.cup_matches set kickoff = kickoff + interval '3 days' where season = 1;     -- 90 meczów
update public.league_meta set starts_on = date '2026-12-26';
delete from public.api_cache;
