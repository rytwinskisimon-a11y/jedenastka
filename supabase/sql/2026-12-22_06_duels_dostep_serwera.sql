-- Serwer gry (rola service_role) stracił dostęp do tabeli pojedynków, przez co ekran pojedynków na triki zgłaszał błąd.
-- Przywracam mu te same uprawnienia, jakie ma do pozostałych tabel gry. Przeglądarka nadal nie ma do tej tabeli dostępu.
grant select, insert, update, delete on table public.duels to service_role;
grant usage, select on all sequences in schema public to service_role;
