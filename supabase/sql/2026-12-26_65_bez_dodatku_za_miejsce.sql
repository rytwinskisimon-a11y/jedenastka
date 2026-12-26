-- Decyzja właściciela: nagrodą sezonu w pojedynkach na karty jest dywizja (core.js: kdvTick), bez osobnego dodatku za miejsca w rankingu.
select cron.unschedule('card-season');
drop function public.card_season_pay();
drop table public.card_duel_paid;
