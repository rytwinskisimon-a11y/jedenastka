-- Podtrzymywanie serwera gry. Funkcja serwera usypia po kilku minutach bez ruchu i pierwsze zapytanie po przerwie trwa nawet kilka sekund.
-- Baza co minutę wysyła do niej puste zapytanie (OPTIONS, bez logowania i bez żadnych danych), więc serwer nie zasypia.
-- Zapytanie idzie do regionu eu-west-2: tego samego, w którym jest baza i do którego kieruje graczy strona gry (forceFunctionRegion).
-- Rozszerzenie http leży w schemacie extensions, którego interfejs REST nie wystawia (sprawdzone: odpowiedź 406), a game_warm mogą wywołać tylko role serwera.
create extension if not exists http with schema extensions;
create or replace function public.game_warm() returns int language plpgsql set search_path to '' as $f$
declare st int;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '8000');
  select h.status into st from extensions.http(('OPTIONS', 'https://cigvdsnchpjxofxmbxim.supabase.co/functions/v1/game?forceFunctionRegion=eu-west-2',
    array[extensions.http_header('Origin', 'https://www.mojajedenastka.pl'), extensions.http_header('Access-Control-Request-Method', 'POST')], null, null)::extensions.http_request) h;
  return st;
exception when others then return null;
end $f$;
revoke all on function public.game_warm() from public, anon, authenticated;
select cron.schedule('game-warm', '* * * * *', 'select public.game_warm()');
