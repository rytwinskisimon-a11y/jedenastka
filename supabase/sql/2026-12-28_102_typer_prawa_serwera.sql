-- Serwer gry działa jako service_role i czyta odznaki typera w profilu gracza oraz typy w pobieranych danych konta.
-- Nowe tabele i funkcje nie dostają tego prawa same: zawsze dopisz grant dla service_role i sprawdź funkcję z „set local role service_role”.
grant execute on function public.tip_aw(uuid) to service_role;
grant select, insert, update, delete on public.tips, public.tip_awards, public.tip_matches, public.tip_weeks to service_role;
