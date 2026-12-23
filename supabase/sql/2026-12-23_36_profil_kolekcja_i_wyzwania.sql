-- Profil gracza (akcja find, funkcja player_api_pf): dochodzą pola
--   cd: numery kart, które gracz ma w kolekcji (same identyfikatory, najwyżej 400),
--   gw: pokonane gwiazdy, dw: wygrane pojedynki na triki, kg/kn: trafione i wykonane rzuty karne, lt: treningi z legendą.
-- Zmiana jest dopisana do istniejącej funkcji w migracji profil_gracza_kolekcja_i_wyzwania.
--   onl: czy gracz był w grze w ostatnich 5 minutach (tabela presence; service_role dostał do niej prawo odczytu). Migracja profil_gracza_online.
grant select on table public.presence to service_role;
