-- Rynek transferowy, etap 1 (WDROŻONE 23 grudnia 2026).
-- Pełna treść funkcji jest w migracjach bazy: `rynek_transferowy_etap_1` i `rynek_rezerwowy_bez_wymagania_sily`
-- (tabela supabase_migrations.schema_migrations). Tu: tabele, stałe i opis działania.

create table if not exists public.market_offers (
  id bigserial primary key, lg text not null, day date not null, pos text not null, cls smallint not null, seed int not null,
  sold_to smallint, sold_at timestamptz);
create index if not exists market_offers_lg_day on public.market_offers (lg, day);
create table if not exists public.club_signings (
  id bigserial primary key, club smallint not null, pos text not null, cls smallint not null, seed int not null, price int not null, at timestamptz not null default now());
create index if not exists club_signings_club on public.club_signings (club);
alter table public.market_offers enable row level security;
alter table public.club_signings enable row level security;
revoke all on table public.market_offers, public.club_signings from public, anon, authenticated;
-- BEZ TEGO SERWER GRY ZWRACA BŁĄD 500 (lekcja z club_dev):
grant select, insert, update, delete on table public.market_offers, public.club_signings to service_role;
grant usage, select on sequence public.market_offers_id_seq, public.club_signings_id_seq to service_role;

-- Klasy 0..5: Rezerwowy, Ligowiec, Solidny, Czołowy, Gwiazda ligi, Legenda
--   market_mult(cls)  = 0.6, 0.8, 1.0, 1.2, 1.4, 1.6   (siła zawodnika = mnożnik razy league_ref ligi)
--   market_price(cls) = 300, 800, 2000, 5000, 10000, 20000 stawek (pierwsza wersja: 300, 900, 2500, 7000, 18000, 45000) (stawka = płaca gracza za punkt energii)
--   market_req(cls, ref) = 0 dla Rezerwowego, dla reszty round(0.7 * mnożnik * ref): tyle siły (średnia A, D, M z club_team) musi mieć klub
--
-- market_gen(lg, dzień): lista dnia dla ligi, tworzona przy pierwszym wejściu (blokada doradcza na ligę).
--   4 Rezerwowych, 3 Ligowców, 2 Solidnych, 1 Czołowy; Gwiazda ligi w 2 dni z 7, Legenda w 1 dzień z 7 (hash ligi i daty).
--   Pozycje z ziarna: BR 10%, OBR 35%, POM 35%, NAP 20%. Dzień liczony w strefie Europe/Warsaw.
-- market_state(uid): wszystko dla ekranu rynku: lista dnia (z nazwą klubu, który kupił), transfery gracza, siła klubu, miejsca.
--   Miejsca: 1 + po jednym za stadion na poziomie 3, 6 i 10 (state->club->st), najwyżej 4.
-- market_refund(uid, stawki, tekst): zwrot przez tabelę rewards, w kawałkach po najwyżej 5000 stawek.
-- market_api(uid, op, arg, commit): mkinfo, mkbuy, mksell. Wołane z player_api (dwie fazy: sprawdzenie i koszt, potem zapis).
--   mkbuy: koszt {w: cena} pobiera rdzeń gry z euro gracza przed zapisem. Zapis jest atomowy
--   (update ... where sold_to is null). Gdy ktoś był szybszy albo warunek przestał być spełniony, pieniądze wracają przez rewards.
--   W klubie może być tylko jedna Gwiazda ligi albo Legenda.
--   mksell: usuwa transfer i zwraca połowę ceny (w stawkach) przez rewards.
-- club_team: dla klubu z właścicielem transfery (do 4) wchodzą do listy zawodników komputera z numerami 50..53,
--   każdy w miejsce najsłabszego kolegi ze swojej pozycji. Siła = mnożnik * ref * 1.03 * (0.5 + 0.005 * forma) * (0.97..1.03 z ziarna).
--   W danych składu (xi, bench) taki zawodnik ma pola sg (ziarno: nazwisko i twarz) i cl (klasa).
-- Strona: nazwisko i twarz z ziarna (sgName, sgFace), ekran vRynek w Mieście, profil zawodnika komputera aiProfile.
--
-- Dopracowanie (migracje `rynek_umiejetnosci_zawodnika_na_liscie`, `rynek_skaut_ceny_i_ochrona_przed_slabszym`):
alter table public.market_offers add column if not exists club smallint;  -- null = lista ligi, numer klubu = propozycja skauta
create unique index if not exists market_offers_scout on public.market_offers (club, day) where club is not null;
-- market_state: pola k (umiejętności z role_attrs), rep (najsłabszy zawodnik komputera w jedenastce na pozycję), cap (zasięg skauta), sc (oferta skauta).
--   Skaut: 1 oferta dziennie na najsłabszą pozycję, klasa = najwyższa spełniona siłą, najwyżej cap (stadion <3: 1, <6: 2, <10: 3, od 10: 4).
-- market_api mkbuy: blokada na klub przy zapisie, odmowa gdy siła nowego <= rep albo rep jest puste; każda odmowa po pobraniu pieniędzy = zwrot.
-- club_team: nowy zawodnik zastępuje najsłabszego z numerów 0-10 (przy składzie ręcznym najpierw z wybranych w lx); gracz klubu usuwa kupionych na końcu.
