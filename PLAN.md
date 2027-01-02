# Plan na kolejne sezony

Notatki o tym, co jest ustalone na przyszłość, żeby bieżące zmiany tego nie psuły.

## Sezon 2: druga liga w każdym kraju

Ustalone 22.12.2026.

- W sezonie 2 w każdym z sześciu krajów dochodzi druga liga.
- ~~Spadków i awansów jeszcze nie ma. Obecne kluby zostają w pierwszej lidze.~~ Zmienione 28.12.2026: podział na ligi według siły (szczegóły na końcu pliku, „Dwie ligi w kraju: próby”).
- Kluby drugiej ligi są słabsze od klubów pierwszej ligi.
- Start sezonu 1 przełożony z 23 na 26 grudnia 2026 (prośba właściciela gry, żeby doszło więcej graczy). Sezon 1 kończy się 9 stycznia 2027 wieczorem, więc druga liga i puchary europejskie muszą być gotowe przed 10 stycznia.

### Co z tego wynika dla tego, co już działa

- **Siła klubów komputera.** Poziom każdej ligi liczy się dziś osobno (funkcja `league_span`). Druga liga dostaje własny, niższy poziom, tak żeby jej najmocniejszy klub komputera był słabszy od najsłabszego w pierwszej lidze albo mu równy.
- **Rozwój klubów komputera z sezonu na sezon** (`club_factor`, do 7% na sezon w górę albo w dół) zostaje bez zmian. Kluby pierwszej ligi wchodzą w sezon 2 już po pierwszej takiej zmianie.
- **Stadiony klubów komputera** (`club_stadium`) zależą od poziomu klubu, więc kluby drugiej ligi same dostaną małe stadiony (poziom 1 albo 2). W pierwszej lidze stadiony rosną o poziom co dwa sezony.
- **Kluby czołówki nie do przejęcia** (`club_top`): blokada dotyczy czterech najmocniejszych klubów ligi. W drugiej lidze trzeba zdecydować, czy też obowiązuje.
- **Lista wolnych klubów.** Dziś do wyboru jest 72 klubów (po 12 w lidze). Druga liga daje kolejne miejsca dla nowych graczy.
- **Puchar kraju i terminarz.** Mecze ligowe zaczynają się co pół godziny między 12:00 a 15:30 oraz 18:00 a 21:30, puchar rano. Druga liga potrzebuje własnych godzin albo gry równolegle.

### Do ustalenia przed sezonem 2

- Czy nowi gracze od sezonu 2 zaczynają w drugiej lidze, czy dalej mogą przejąć wolny klub pierwszej ligi.
- Ile klubów ma druga liga (16 jak pierwsza?).
- Od którego sezonu wchodzą spadki i awanse i ile klubów zmienia ligę.

## Puchar Mistrzów i Puchar Europejski

Ustalone 22.12.2026.

- Międzynarodowe rozgrywki nazywają się **Puchar Mistrzów** i **Puchar Europejski**. Nie używamy nazw prawdziwych rozgrywek.
- Pierwsza edycja po sezonie 1, czyli w trakcie sezonu 2.
- W zasadach gry (core.js) starszy puchar ma jeszcze nazwę „Puchar Europy”. Ekran pokazuje już „Puchar Europejski”; samą nazwę w zasadach zmienić przy najbliższym wydaniu zasad.

### Ustalone 22.12.2026 wieczorem

- **Awans tylko z tabeli ligi, bez loterii.** Z każdej z sześciu pierwszych lig awansuje osiem klubów: miejsca 1–4 do Pucharu Mistrzów, miejsca 5–8 do Pucharu Europejskiego. Razem po 24 kluby w każdym pucharze.
- **Oba puchary mają fazę grupową**, potem mecze pucharowe do finału.
- **Puchar kraju daje tylko nagrody.** Nie daje miejsca w pucharach międzynarodowych.
- Tabela ligi zaznacza te miejsca już teraz (złoty i niebieski pas, legenda pod tabelą).

### Propozycja szczegółów (do potwierdzenia)

- Sześć grup po cztery kluby. W każdej grupie po jednym klubie z miejsc 1, 2, 3 i 4 (w Pucharze Europejskim 5, 6, 7 i 8), każdy z innego kraju.
- W grupie każdy gra z każdym raz: trzy mecze.
- Z grupy wychodzą dwa najlepsze kluby (12) i cztery najlepsze z trzecich miejsc: razem 16. Dalej 1/8 finału, ćwierćfinały, półfinały i finał, jeden mecz, przy remisie rzuty karne.
- Siedem terminów w 15-dniowym sezonie, mniej więcej co drugi dzień, o 16:30 (Puchar Mistrzów) i 17:00 (Puchar Europejski), między kolejkami ligi.
- Nagrody do ustalenia.

## Ekonomia klubu: wynik przeglądu z 22 grudnia 2026

- Wszystkie ceny klubu liczą się w stawkach gracza (euro za punkt energii z najlepszej pracy), więc rosną razem z nim.
- Pełna rozbudowa (stadion 15, siedem budynków po 10 poziomów) kosztuje około 211 tys. stawek i około 26 tys. materiałów.
- Symulacja przy 40% wygranych: z samych dochodów klubu około 290 dni, z wpłatami właściciela 200 stawek dziennie około 230 dni, z 500 stawek około 190 dni.
- Najrzadszym materiałem jest stal: 25% zapotrzebowania przy 15% w mieszance z meczów i składu. To celowe, stal się dokupuje.
- Zmiana w rdzeniu 48: mnożnik kosztu Sklepu kibica 1 → 1,5, Loży biznesowych 2 → 1,25 (zwrot ze sklepu był około 31 dni, z lóż około 147).
- Nieużywane: trening zgrania (zgTrain) nie ma przycisku, a jego cena nie rośnie ze stawką. Gdyby wrócił, cenę trzeba przeliczyć na stawki.


## Silnik meczu i kluby komputera: stan z 22 grudnia 2026

- Wagi umiejętności (core `POS`, bez zmian): napastnik atak 30, skuteczność 25, strzały 20, celność 15, szybkość 10; pomocnik podania 30, dośrodkowania 20, atak 15, obrona 15, celność 10, szybkość 10; obrońca obrona 45, szybkość 20, podania 20, dośrodkowania 15; bramkarz bronienie 60, podania 15, szybkość 15, obrona 10. Trening pokazuje je w panelu „Co liczy się na pozycji” (`posGuide`, opisy w `SKDO`).
- Szybkość (`k.v`) jest wysyłana do silnika i liczy się w pojedynkach, sytuacjach sam na sam i przy odbiorze. Kondycja nie trafia do silnika.
- Kluby komputera: styl `(id*7+3)%5` (zrównoważony, wysoki pressing, kontra, posiadanie, skrzydła). Lustro w kliencie: `aiStyle`, `aiTx`. Zmiana wzoru po stronie serwera wymaga tej samej zmiany w kliencie.
- Trener komputera decyduje w 46., 60., 70. i 80. minucie. Z rywalem słabszym ponad 1,4 raza nie gra ofensywnie od pierwszej minuty.
- Drużyna prowadząca dwoma golami strzela z mnożnikiem 0,90, trzema i więcej 0,72 (dotyczy też klubów graczy).
- Pomiar po zmianach, wszystkie pary w sześciu ligach (1326 meczów komputera): 2,87 gola na mecz, remisy 18%, 0:0 6%, 6+ goli w 6,6% meczów. Mecze z klubem gracza: 3,4 gola (próba 114).
- Statystyki: liga liczyła zawodników komputera już wcześniej; puchar kraju ma `cup_stats` i pole `cstats` w `league_info`.
- SQL: `supabase/sql/2026-12-22_29_silnik_szybkosc_style_ai_trener.sql` (pełne definicje funkcji po zmianach).
- Czerwona kartka (22 grudnia wieczorem): mocniejsze osłabienie linii i mnożnik gry w przewadze 0,85 na każdą kartkę różnicy. Pomiar z 2652 meczów: drużyna po czerwonej strzela 0,75 zwykłej liczby goli, rywal 1,27 (wcześniej 0,82 i 1,13). Czerwoną kartkę ma około 22% meczów, dwie około 3%; do rozważenia, czy to nie za często.
- Karta „Najbliższy mecz” (`nextCard`, `liveSc`, `nextGo`): mecz ligowy na żywo, sparing na żywo, sparing w przygotowaniu, potem termin. Odświeża się co sekundę w `tick`.
- Wyniki bez „hokeja” (23 grudnia): um nadal decydują o wygranej, ale duża przewaga coraz słabiej zamienia się w gole. Prowadzący strzela z mnożnikiem 0,84 / 0,58 / 0,38 / 0,24 / 0,14 przy 2 / 3 / 4 / 5 / 6+ golach przewagi, a przewaga ataku nad obroną powyżej 1,25 rośnie z potęgą 0,35. Pomiar: drużyna 1,5 raza mocniejsza wygrywa 70% (2,3:0,7), 2 razy 84% (2,8:0,5), 3 razy 94% (3,4:0,3), 5 razy 99% (4,0:0,2), 10 razy 99% (4,7:0,2, najwyżej 8 goli). Jeden napastnik 50 razy mocniejszy od reszty: 99%, 4,5:0,45, najwyżej 8 (wcześniej 6,2 i do 15). Liga komputera: 2,69 gola na mecz, 6+ goli w 4,8% meczów. Mnożenie wszystkich um razy 10 i razy 1000 nie zmienia wyników (silnik liczy ze stosunków).
- Taktyka i kartki (23 grudnia): nastawienie ofensywne atak ×1,15 / obrona ×0,87, defensywne atak ×0,85 / obrona ×1,18, tempo ±9% akcji; mnożniki taktyki nie podlegają spłaszczeniu przewagi. Te same liczby są w kliencie (`txLines`, opisy opcji). Pomiar słabszej drużyny (372 mecze na wariant): z rywalem 2 razy mocniejszym gra defensywna z niskim pressingiem i wolnym tempem daje 0,47:2,44 zamiast 0,56:2,79, porażek trzema golami 39% zamiast 48%, remisów 13% zamiast 7%; gra ofensywna 0,61:3,19 i 56% wysokich porażek. Przy równych siłach żadna taktyka nie dominuje (1,35–1,44 pkt na mecz).
- Komputer wybiera nastawienie i pressing z pojedynków linii z konkretnym rywalem; lustro `aiTx` zgodne z serwerem w 885 z 885 par.
- Kartki po zmianie: 2,1 żółtej i 0,13 czerwonej na mecz (wcześniej 0,24 czerwonej), czerwona w 12,5% meczów, dwie w 0,7%. Żółtych jest mniej niż w prawdziwej piłce (około 4 na mecz).
- Żółte kartki bez serii (23 grudnia): sparing z „Gwiazdami wyższej ligi” dał rywalowi 6 żółtych i 12 fauli. To był rzadki przypadek (w 300 powtórkach tego meczu średnio 1,3 żółtej i 5,5 faula, 6 żółtych ani razu), ale możliwy. Teraz po trzeciej żółtej kartce drużyny kolejna pada o połowę rzadziej, po piątej cztery razy rzadziej. Pomiar: 1,0 żółtej na drużynę, najwyżej 5 w 2880 próbach, cztery lub więcej w 0,5%.
- Rzuty rożne (23 grudnia): około 10 na mecz (było 3,5). Co czwarta akcja pod bramką kończy się rożnym, akcji jest więcej, a gol po rożnym pada rzadziej, więc średnia goli została (2,72). Faule przed polem karnym, rzuty karne (0,36 na mecz) i kartki bez zmian. W statystykach meczu rożne i wolne są osobno.
- Lekki faworyt komputera (23 grudnia): przy przewadze 1,1 do 1,4 raza gra ofensywnie, wysokim pressingiem i szybko tylko wtedy, gdy jego obrona radzi sobie z atakiem rywala (ld). Lustro `aiTx` zgodne w 1365 z 1365 par. Liga komputera 2,75 gola na mecz.
- Przykład 230 kontra 260 (FC Admin z rywalem przeskalowanym do 260, po 300 meczów): u siebie 31% wygranych, 17% remisów (1,75:2,27), na wyjeździe 22% i 18% (1,67:2,63). Warianty taktyki u siebie dają 0,92 do 1,09 pkt na mecz, czyli różnice w granicach błędu pomiaru; zgranie 100% daje 1,16.
- Karty taktyczne usunięte (23 grudnia, decyzja właściciela: „przesadzone”). Silnik nie daje karty nowym meczom (gracz ani komputer), zakładka i wzmianki zniknęły ze strony. W `core.js` zostały nieużywane akcje `tcbuy`/`tcon` i nagroda karty za mecz z gwiazdami; do usunięcia przy najbliższym wydaniu core. Nikt z graczy nie miał kupionych kart, więc nie było czego zwracać.


## Rynek transferowy: plan i decyzje z 23 grudnia 2026

Stan dzisiaj: gracz jest około 3 razy mocniejszy od kolegów (wszyscy mają 30% własnego potencjału), kluby komputera idą za liderem ligi. Pomiar: klub gracza gra jak klub komputera o sile zawodników równej średniej jego jedenastki, czyli (14 cs − 3 pot) / 11.

Decyzje właściciela:
- Lista zawodników w mieście jest **wspólna dla ligi** (kto pierwszy, ten kupuje).
- Zakup **na stałe**, bez kontraktów na czas. Sprzedaż zwraca połowę ceny.
- Poziom ligi: „z głową”, patrz drabina niżej.
- Każdy zawodnik komputera ma własną twarz (zrobione: `botFace`, `botSeed`, `clubHue` w `ui.js`; twarz wynika z ligi, numeru klubu i miejsca w kadrze).
- Właściciel zawsze gra w swoim klubie (zrobione w `club_team`).

Zasady rynku (do zbudowania):
- Wejście z Miasta (kafelek „Rynek transferowy” już jest, zablokowany) i zakładka w klubie.
- Kupiony zawodnik zajmuje miejsce jednego z 10 kolegów na swojej pozycji; ma nazwisko, twarz, pozycję, siłę, formę.
- Siła = klasa × poziom ligi (ten sam `ref`, co u klubów komputera), więc rośnie razem z ligą.
- Klasy i mnożniki: Rezerwowy 0,6; Ligowiec 0,8; Solidny 1,0; Czołowy 1,2; Gwiazda ligi 1,4; Legenda 1,6.
- Wymagana siła klubu: 70% siły zawodnika. Ceny startowe w stawkach: 300, 900, 2 500, 7 000, 18 000, 45 000. Płaci budżet klubu.
- Limit: 1 miejsce na start, kolejne za rozbudowę stadionu, najwyżej 4; Gwiazda albo Legenda tylko jedna naraz.
- Podaż: Rezerwowi i Ligowcy zawsze, Gwiazda około dwa razy w tygodniu, Legenda raz.
- Etap 2: wykup zawodnika z klubu komputera za podwójną cenę klasy (klub dostaje słabszego zmiennika; limit jeden na sezon, nie od najbliższego rywala).
- Pomiar wpływu (liga polska, 240 meczów na wariant): lider bez transferów 61 pkt w 30 meczach, z czterema Czołowymi 65, Gwiazdami 70, Legendami 74; FC Admin 17 pkt, z czterema Rezerwowymi 21, Solidnymi 29.

Drabina ligi (przygotowana, **niewdrożona**: baza zapytała o potwierdzenie i nie dostała odpowiedzi; SQL w `supabase/sql/2026-12-23_30_wlasciciel_w_skladzie_i_drabina_ligi.sql`):
- cztery najmocniejsze kluby komputera (mnożnik od 1,05) nadal gonią lidera ligi;
- kluby środka ustawiają się wokół typowego właściciela (mediana poziomów klubów graczy);
- najsłabsze stają tuż pod najsłabszym właścicielem;
- w lidze bez właścicieli albo z jednym nic się nie zmienia.
- Poprawka po pytaniu właściciela: środek i dół drabiny liczą się z **poziomu bazowego** klubu gracza (on sam plus koledzy na minimum 30%), a nie z faktycznej siły kadry. Dzięki temu trening drużyny, budynki i transfery nigdy nie podnoszą poziomu klubów komputera: komputer goni tylko własny potencjał graczy.
- Wyliczenie dla ligi polskiej z 23 grudnia: kluby komputera 153, 167, 202, 236, 241, 283, 354, 382, 525, 550, 555, 594; właściciele 211, 223, 264, 472. FC Admin przechodzi z 12. na około 9. miejsce pod względem siły, lider zostaje 5. za czterema najmocniejszymi. Po wdrożeniu trzeba to potwierdzić symulacją punktów.


## Drabina ligi i rozwój klubów komputera: wdrożone 23 grudnia 2026

- **Drabina** (`league_levels`, `club_factor`): cztery najmocniejsze kluby komputera (mnożnik od 1,05) gonią lidera ligi; środek ustawia się wokół typowego właściciela (mediana poziomów bazowych); dół tuż pod najsłabszym. Poziom bazowy = (potencjał + 10 × max(220, 30% potencjału)) / 11, czyli rozbudowa kadry i transfery nie podnoszą klubów komputera.
- Pomiar po wdrożeniu (liga polska, 192 mecze na klub): Meteor Klonowa 64 pkt w 30 meczach (było 61), FC Admin 32 (było 17), Huragan Dębowa 24, Tempo Lipiny 17. Liga francuska ma jednego właściciela, więc bez zmian.
- **Rozwój między sezonami** (`club_dev`, `club_dev_roll` wołane z `league_tick` na koniec sezonu): 0,8% za każde miejsce powyżej lub poniżej oczekiwanego z siły (najwyżej 5%), los do 3%, rzadko sezon przełomowy albo kryzys 9–15% (próba na sucho: 6 zdarzeń na 91 klubów). W sezonie 1 działa dawna losowa zmiana ±7%.
- W profilu klubu komputera: wiersz „Rozwój w tym sezonie” (rośnie / stoi / słabnie) i tabela historii (`devTrend`, `devHist`, pole `dv` w `league_info`).
- **Wpadka przy wdrożeniu:** nowa tabela `club_dev` nie miała praw dla `service_role` i serwer gry zwracał błąd 500 przez około dwie minuty (8 nieudanych zapytań). Zasada na przyszłość: każda nowa tabela od razu dostaje `grant ... to service_role`, a po migracji sprawdzam ścieżkę jako `service_role`, nie jako administrator.
- Do sprawdzenia po pierwszym prawdziwym końcu sezonu: czy `club_dev_roll` zapisał wiersze i czy zmiany wyglądają rozsądnie.

## Rynek transferowy, etap 1: wdrożony 23 grudnia 2026

- Działa w Mieście (kafel „Rynek transferowy”, ekran `vRynek` w `ui.js`). Tylko baza i strona: rdzeń gry i funkcja serwera bez zmian (koszt pobiera istniejący mechanizm dwóch faz w `player_api`).
- Baza: tabele `market_offers`, `club_signings`; funkcje `market_mult`, `market_price`, `market_req`, `market_gen`, `market_state`, `market_refund`, `market_api`; łatka `club_team` (transfery jako zawodnicy 50..53 z polami `sg`, `cl`) i `player_api` (operacje `mkinfo`, `mkbuy`, `mksell`). Opis w `supabase/sql/2026-12-23_32_rynek_transferowy_etap_1.sql`.
- Zmiana wobec planu: Rezerwowy nie ma wymagania siły klubu. Przy wymaganiu 70% dwa najsłabsze kluby właścicieli w lidze polskiej (siła 176 i 192, potrzeba 206) nie mogłyby kupić nikogo.
- Ceny w stawkach: 300 / 900 / 2 500 / 7 000 / 18 000 / 45 000. Przy pełnym dniu pracy (około 300 punktów energii) to mniej więcej 1 dzień, 3 dni, 8 dni, 3 tygodnie, 2 miesiące i 5 miesięcy zarabiania.
- Sprawdzone na bazie jako `service_role` (z wycofaniem): zakup, miejsce w składzie, sprzedaż ze zwrotem, wyścig dwóch kupujących (drugi dostaje zwrot), blokada za słabego klubu. Tempo Lipiny po jednym Rezerwowym: siła 176,4 → 180,0; FC Admin 231,8 → 239,1.
- Nie sprawdzone na żywym koncie: prawdziwy zakup przez stronę (pobranie euro przez rdzeń i zwrot w nagrodach).
- Profil zawodnika komputera (`aiProfile`, akcja `aipf`): otwiera się z nazwiska w kadrze klubu, własnym składzie i statystykach. Inny wygląd niż profil gracza (niebieski akcent, znaczek AI, paski umiejętności, bez poczty, kariery i sprzętu).
- Znane uproszczenie: statystyki strzelców liczą się po miejscu w jedenastce, więc nazwisko kupionego zawodnika pokazuje się w nich według dzisiejszego ustawienia.
- Etap 2 (później): wykup zawodnika z klubu komputera za dwukrotność ceny klasy; `mkinfo` do `API_READ` przy najbliższym wydaniu serwera; usunąć z rdzenia nieużywane karty taktyczne.
- Dopisane po uwadze gracza: karta zawodnika na rynku pokazuje też UM (suma umiejętności meczowych z `role_attrs`, pole `k` w `market_state`) i cztery najmocniejsze umiejętności; w nagłówku listy informacja, że nowa lista jest o północy czasu polskiego. Profil zawodnika komputera ma kafel UM.

### Rynek: dopracowanie z 23 grudnia (analiza cen, skaut, zakładka w klubie)

- **Ceny w stawkach po analizie: 300 / 800 / 2 000 / 5 000 / 10 000 / 20 000** (było 300 / 900 / 2 500 / 7 000 / 18 000 / 45 000). Punkt odniesienia to reszta wydatków klubu, też w stawkach: stadion na poziom 10 łącznie 17 100, trening kadry 10 poziomów łącznie 11 550, pojedynczy budynek najwyżej 4 000–8 000. Legenda za 45 000 kosztowała tyle, co cztery pełne treningi kadry, a dawała +8–19% siły drużyny.
- Pomiar: jeden zawodnik na najsłabszą pozycję (siła drużyny przed → po kolejnych klasach). FC Admin 231,8 → 239,7 / 246,8 / 253,8 / 260,9 / 268,0 / 275,0. Tempo Lipiny 176,4 → 182,2 … 220,3. Huragan Dębowa 192,0 → 198,7 … 232,0. Meteor Klonowa 412,0: Rezerwowy siada na ławce, Ligowiec 414,0, Solidny 422,3, Czołowy 430,6, Gwiazda 438,8, Legenda 447,1. Olympique Valmont 536,1: Ligowiec 538,6 … Legenda 571,2.
- Wniosek: słabszym klubom każda klasa daje około +3% siły drużyny na szczebel; liderowi ligi dopiero Solidny i wyżej (jego koledzy mają 30% jego potencjału, czyli około 0,8 poziomu ligi). Rynek jest więc sposobem na gonienie lidera, a lider rozwija głównie własną kadrę.
- Obserwacja z kont graczy (1–3 dni gry): prawie całą energię wydają na trening, w pracy 20–50 punktów energii dziennie; na kontach 3–18 tys. €. Rezerwowy (300 stawek) to dla nich kilka dni zwykłej gry albo jeden dzień nastawiony na pracę.
- **Ochrona przed złym zakupem:** `market_state` podaje `rep` (najsłabszy zawodnik komputera w jedenastce na każdej pozycji); zakup jest blokowany, gdy siła nowego nie przekracza `rep` albo na pozycji nie ma kogo zastąpić. Karta pokazuje „Zastąpi zawodnika o sile X: +Y”.
- **Skaut klubu:** jedna propozycja dziennie tylko dla klubu (`market_offers.club`), na najsłabszą pozycję, w najwyższej klasie, którą klub spełnia siłą, ale nie wyżej niż zasięg: stadion 1–2 Ligowiec, 3–5 Solidny, 6–9 Czołowy, od 10 Gwiazda ligi. Legenda tylko z listy ligi.
- `club_team`: nowy zawodnik wchodzi za najsłabszego z podstawowej jedenastki (przy składzie ręcznym: za najsłabszego z wybranych), a gracz klubu nie wypycha z kadry zawodnika kupionego.
- Zakup w fazie zapisu jest pod blokadą na klub (`pg_advisory_xact_lock(7313, klub)`), a każda odmowa po pobraniu pieniędzy kończy się zwrotem.
- Zakładka „Rynek transferowy” w menu klubu (grupa Drużyna, `clubTab='rt'`, wspólny `rynekPanel()`).
- Do rozważenia później: płatność z budżetu klubu zamiast z euro gracza (wymaga wydania rdzenia), cechy szczególne zawodników (np. szybki, snajper), wykup z klubów komputera.

### Rynek: płatność z budżetu klubu (decyzja właściciela gry, 23 grudnia)

- „Za zawodnika płaci się z budżetu klubowego.” Rdzeń 49 (`CORE_V 49`, `core.js?v=58`): `payApply` rozumie pole `bw` (stawki z budżetu klubu; bez klubu albo bez pieniędzy odmowa), a `inboxApply` pole `bw` w nagrodzie (zwrot do budżetu w stawkach).
- Serwer gry: funkcja `game` w wersji 52, przypięta do zapisu `a82548f95773aefb836778aea671f327568ff9f6`; `mkinfo` dopisane do `API_READ` (jedno zapytanie do bazy, bez czytania całej ligi). To usuwa długie ładowanie rynku: sama baza odpowiada w około 40 ms.
- Baza: `market_api` zwraca koszt `{bw: cena}`, `market_refund` wstawia jedną nagrodę z polem `bw`. Kolejność wdrożenia była: rdzeń i serwer, potem baza, na końcu strona.
- Strona: kafel „Budżet klubu” zamiast „Twoje euro”, link „Wpłać do budżetu” (Finanse i sponsor), lista rynku zapamiętana w przeglądarce (otwiera się od razu, odświeża w tle), a odświeżenie strony zostawia gracza w tej samej zakładce Miasta i Klubu (`jd-sub` w sessionStorage).
- Uwaga do równowagi: budżety klubów są dziś małe (0–440 €), więc na pierwszy transfer właściciel musi wpłacić własne euro albo uzbierać z meczów i sponsora.

### Profil klubu: ostatnie mecze zamiast panelu sezonu (23 grudnia)

- Na prośbę właściciela gry panel „Sezon N” w profilu klubu zastąpiły „Ostatnie mecze”: trzy ostatnie rozegrane (liga, puchar, sparingi), w tym samym wyglądzie co „Najbliższe mecze”, z wynikiem i kolorem (wygrana, remis, porażka).
- Sparingi klubu podaje `player_api_tit` w polu `sp` odpowiedzi `clubinfo` (trzy ostatnie, dopiero 16 minut po starcie, żeby nie zdradzać wyniku meczu, który jeszcze trwa).
- Liczby sezonu (punkty, bilans, bramki i szczegóły) zostały niżej jako „Sezon N w liczbach”, ale pokazują się dopiero po pierwszym meczu ligowym.

### Mecz na żywo: co serwer wie z góry i jak działają zmiany (sprawdzone 23 grudnia)

- Przy pierwszym gwizdku serwer liczy cały mecz jako plan przy ówczesnych ustawieniach. Plan leży tylko w bazie: strona dostaje przebieg do bieżącej minuty plus 3 (`match_pub`), a wynik w tabeli sparingów pojawia się 15 minut po starcie (`spar_tick`).
- Zmiana taktyki albo zawodnika przez właściciela (do 3 na mecz) woła `match_resim`: wszystko przed tą minutą zostaje, reszta meczu liczy się od nowa z nowymi ustawieniami. Trener komputera reaguje w 46., 60., 70. i 80. minucie na aktualny wynik, także po przeliczeniu.
- Próba na sparingu Polonez Sadowa – Grom Wierzbowa (4:1): osiem przeliczeń od 43. minuty dało 2:1, 1:1, 1:1, 3:1, 1:2, 1:2, 1:1, 2:1; 47 zdarzeń sprzed 43. minuty zostało bez zmian.
- Poprawka: zmiana gracza działa teraz po 3 minutach meczu (około pół minuty zegara), czyli dopiero za oknem, które strona już dostała. Wcześniej ktoś, kto podejrzał dane strony, mógł zmianą taktyki „przelosować” akcję z najbliższych 3 minut (`player_api_solo_in`, zmienna `cur`). Nie sprawdzone na żywym meczu.

### Rejestracja i poczta: stan z 23 grudnia

- 19 kont, 11 potwierdzonych, 8 bez potwierdzenia (6 w Gmailu, 1 w o2, 1 z literówką w adresie). W Resend 17 wiadomości „Potwierdź konto”: 16 dostarczonych, 1 odbita (adres z literówką; ta osoba założyła potem konto na poprawny adres).
- Wniosek: poczta dochodzi do serwerów odbiorców. Niepotwierdzeni najpewniej mają wiadomość w Spamie albo w zakładce Oferty, albo nie dokończyli rejestracji.
- Dodane na stronie: odnośnik „Nie dostałem wiadomości z potwierdzeniem” (ponowna wysyłka przez `sb.auth.resend`), podpowiedź o Spamie i zakładce Oferty po rejestracji, wykrywanie literówek w adresie (`mailTypo`). Ponowna wysyłka nie była sprawdzona na żywym koncie.
- Strona główna, „O grze”, poradnik i oba samouczki uzupełnione o rynek transferowy, skauta, rozwój klubów komputera i przeliczanie meczu po zmianie taktyki; usunięta wzmianka o kartach taktycznych; nowy zrzut „Rynek transferowy” w galerii (`img/gra/rynek.webp`, robi go `rynek_shot.py`).

### Zrzuty na stronie głównej i przyciski galerii (23 grudnia)

- Wszystkie 13 zrzutów galerii zrobione od nowa z aktualnej gry skryptem `gal4.py` (atrapa, profil `/demo2`): zawodnik z początku gry, 1 880 um, energia 100/101 (Kondycja 20), 21 400 €, budżet klubu 148 000 €. Wcześniejsze zrzuty pokazywały konto z 13 765 um i energią 141, co właściciel gry uznał za niezgodne z tym, co widzi gracz.
- Maksymalna energia to 100 + 1 za każde 15 punktów Kondycji (plus premia z samolotu), najwyżej 600.
- Galeria: krzyżyk i strzałki mają ten sam rozmiar (48 px, na telefonie 42 px), krzyżyk stoi w jednej linii z prawą strzałką, ikony są rysowane i wyśrodkowane (wcześniej krzyżyk był znakiem tekstowym „×”).

### SEO: stan z 23 grudnia

- Google Search Console: usługa `https://www.mojajedenastka.pl/` (prefiks adresu) założona na koncie Google właściciela gry i zweryfikowana plikiem `googlee6f475520ff6086b.html` w repozytorium: **tego pliku nie wolno usuwać**. Mapa `sitemap.xml` przesłana.
- Na stronie głównej: tytuł i opis pod frazy „gra piłkarska online” i „menedżer”, adres kanoniczny, znaczniki podglądu linku (obrazek `img/og.jpg` 1200×630), oznaczenie gry (JSON-LD `VideoGame`), `robots.txt`, sekcja „Dowiedz się więcej” z odnośnikami do podstron.
- Statyczne podstrony bez skryptów (własny arkusz `strony.css`): `/o-grze/`, `/poradnik/`, `/aktualnosci/`, `/menedzer-pilkarski-online/`, `/gra-pilkarska-przegladarkowa/`, `/gra-o-karierze-pilkarza/`. Buduje je skrypt `strony.py` (poza repozytorium) razem z mapą strony. **Po każdej zmianie `news.json` albo zasad opisanych na podstronach trzeba je zbudować od nowa**, inaczej Aktualności na podstronie zostaną w tyle.
- Frazy z Senuto (Polska, miesięcznie): gry przeglądarkowe 5 400, gry piłkarskie 2 900, gra piłkarska 2 400, manager piłkarski 320, gra piłkarska online 210, menedżer piłkarski online 210, manager piłkarski online 140. Starsze menedżery żyją głównie z własnej nazwy; na ogólnych polskich frazach czołówkę trzyma Hattrick.
- Następny krok poza kodem: odnośniki z innych stron (katalogi i rankingi gier przeglądarkowych, fora, grupa na Facebooku).

### Rynek: kupiony zawodnik korzysta z rozwoju drużyny (23 grudnia, po pytaniu gracza)

- Pytanie gracza: czy kupiony zawodnik dostaje „bonus od właściciela” tak jak koledzy. Odpowiedź przed zmianą: nie; koledzy mieli udział w potencjale właściciela (30% plus rozwój), kupiony tylko klasę razy poziom ligi, więc wraz z rozwojem drużyny rynek tracił sens.
- Zmiana: `market_bonus(klub)` = o ile koledzy są mocniejsi od swojej bazy (30% potencjału właściciela, nie mniej niż 220). Tyle punktów siły dostaje każdy kupiony (`club_team`), tyle samo dolicza karta na rynku (`market_state`, pole `bonus`) i sprawdzenie przy zakupie (`market_api`). Dziś u wszystkich właścicieli wzmocnienie wynosi 0, bo nikt nie rozwinął jeszcze kadry ponad bazę.
- Próba (wycofana): przy drużynie rozwiniętej do 45% potencjału właściciela wzmocnienie wyszło 294 (15% potencjału), a klasy przesunęły się równo z kolegami: Rezerwowy 738 przy najsłabszym koledze 732.

### Kluby komputera: rozbudowa stadionu i budynków (23 grudnia)

- `club_stadium` dla klubu bez właściciela: poziom = 1 + round((siła bazowa − 0,5)/0,25) + (sezon − 1) × (0,25 + 0,35 × siła bazowa w granicach 0,5–1,5) + suma dodatnich zmian z `club_dev` podzielona przez 10; zaokrąglenie w dół, najwyżej 12, nigdy nie spada. Pole `up` to przyrost poziomów na sezon.
- Budynki (`bl`): siedem budynków, poziom = poziom stadionu × stały dla klubu i budynku ułamek 0,30–0,95, nie więcej niż stadion i nie więcej niż 10. To obraz rozwoju; siła klubu w meczu dalej wynika z drabiny ligi i `club_dev`.
- Liga polska: sezon 1 poziomy 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 1; sezon 4: 6, 5, 4, 4, 4, 4, 3, 3, 3, 3, 2; sezon 10: 10, 9, 8, 8, 8, 8, 6, 6, 6, 6, 5 (bez premii za wyniki).

### SEO: rozbudowane poradniki (23 grudnia)

- `/poradnik/` jest teraz stroną zbiorczą (kafle poradników plus „pierwsze kroki”), a pod nią osiem osobnych poradników po 800–970 słów, z tabelami liczb z gry, zrzutami i sekcją pytań (oznaczenie `FAQPage`): `trening-pilkarza`, `pozycje-i-umiejetnosci`, `jak-prowadzic-klub`, `sklad-i-taktyka`, `rynek-transferowy`, `mecz-na-zywo`, `liga-i-puchary`, `miasto-i-pieniadze`.
- Teksty są w `poradniki.py` obok `strony.py` (poza repozytorium). Liczby w poradnikach pochodzą z kodu gry: **po zmianie zasad (ceny transferów, wagi pozycji, taktyka, nagrody, budynki) trzeba poprawić odpowiedni poradnik i zbudować strony od nowa.**
- W grze zakładka „Poradnik” na stronie głównej ma odnośniki do wszystkich ośmiu. Mapa strony ma 15 adresów.
- Przy okazji poprawiony opis w meczu na żywo: decyzja działa po około trzech minutach meczu, nie „od następnej minuty”.

### Toplisty bez kont administracji (23 grudnia)

- `top_players` pomija konta z tabeli `admins`, więc administrator nie jest liczony w żadnej topliście ani na liście „Kluby graczy”. Jego klub dalej gra normalnie w lidze i pucharach.
- Profil znaleziony przez wyszukiwarkę lub z czatu, którego nie ma w rankingu, otwiera się, ale nie jest dopisywany do list (`x` w wierszu).
- Statystyki kariery (gole, asysty, odbiory, obrony, mecze) liczą się tylko z ligi i pucharów. Sparingi celowo ich nie nabijają: rywala wybiera się samemu, więc dałoby się je „farmić”.

### Rankingi: trzy zakładki i Top tygodnia (23 grudnia)

- Toplisty mają zakładki: **Ranking graczy**, **Ranking klubów**, **Top tygodnia**.
- Ranking graczy: dotychczasowe listy plus cztery listy „główna umiejętność na pozycji” (bronienie bramkarzy, obrona obrońców, podania pomocników, atak napastników). Wartości z wizytówki (`pub.sk`), czyli z bonusem ze sprzętu, tak jak w meczu.
- Ranking klubów: wszystkie kluby serwera albo same kluby graczy (dane z `clubrank`); klub konta administracji jest tu pomijany (siódme pole wiersza).
- Top tygodnia: **jedna lista bez podziału na pozycje**. Liczy się każdy trwały przyrost um od poniedziałku 00:00 czasu polskiego (trening z kolejki, trenerzy w ośrodku, trening weekendowy, trening z legendą, nagroda za pełny dzień, zadania, wymiana kart). Bonusy ze sprzętu, talent i potencjał się nie liczą.
- Jak to liczy serwer: tabela `um_week` trzyma stan um z początku tygodnia (wyzwalacz `players_um_week`), `top_players` dokłada `wu` i `wp`. Bez zmian w `core.js` i w funkcji Edge.
- Nagrody (celowo skromne; właściciel nie chciał stawek): 1. miejsce talent +30 i 5 losowań kart, 2. miejsce +20 i 3, 3. miejsce +10 i 2. Dla porównania zwykły trening daje około 40 talentu dziennie, a ranking pojedynków 150/80/40. Wypłaca `um_week_pay()` z crona `um-week-pay` co 10 minut, raz na tydzień (`um_week_paid`). Pierwsza wypłata 28 grudnia.
- Na telefonie i tablecie tabela rankingu jest zaraz pod wyborem listy, a „Twoje miejsca” i wyszukiwarka niżej.

### Top tygodnia w nowym układzie, ciemne zakładki, stopka gry (23 grudnia)

- Top tygodnia: po lewej lista z wyróżnionym liderem, po prawej panel „Informacje” z zakładkami Nagrody i Historia (poprzedni tydzień, do 10 miejsc), wynikiem gracza i trzema nagrodami. Na telefonie i tablecie panele są jeden pod drugim, lista pierwsza.
- Zakładki Ranking graczy, Ranking klubów, Top tygodnia: ciemny pasek w kolorze paneli, wybrana zakładka ma ciemne tło i zieloną linię (bez zielonego wypełnienia).
- W nagrodach jest wyjaśnienie stawki i przeliczenie na euro dla oglądającego.
- Stopka w grze: nazwa i rok, odnośniki (Regulamin, Poradnik, Aktualności), zegar serwera co sekundę, liczba graczy online i wersja. Przed logowaniem zostaje „za darmo, bez mikropłatności” i odnośniki stron publicznych. Discord dojdzie później.
- Z bocznego menu zniknęła osobna pozycja „Ranking klubów”; ranking klubów jest zakładką w Toplistach, a stary adres `#ranking` i przycisk w zakładce Klub prowadzą właśnie tam.
- Odnośniki w całej grze i na podstronach nie mają podkreślenia (życzenie właściciela): wyróżnia je zielony kolor, po najechaniu robią się białe, a przy obsłudze z klawiatury dostają obwódkę.

### Klub konta administracji: odłożone (23 grudnia)

- Właściciel chce, żeby jego klub nie zajmował miejsca w lidze ani w rankingach, ale żeby nadal miał klub „bez ligi”. Gra tego dziś nie umie: klub i liga są spięte w około 40 funkcjach serwera, a odejście z klubu kasuje budżet, stadion i budynki.
- Decyzja: **na razie zostaje jak jest**, klub gra normalnie w lidze. Do tematu wracamy po pierwszych kolejkach (ukryty klub poza ligą albo zwykłe odejście z klubu).
- Zrobione już teraz: konto administracji nie jest liczone w toplistach graczy, w rankingu klubów w Toplistach ani w Top tygodnia.
- Licznik online pamięta ostatnią wartość w przeglądarce (`jd-onl`, do 15 minut), więc po odświeżeniu strony jest widoczny od razu.

### Kadra: avatar gracza i kolumna „Kto” po lewej (23 grudnia)

- Gracz w tabelach kadry, składu i klasyfikacji ligi/pucharu ma avatar jak zawodnicy komputera: własne zdjęcie (u siebie), zdjęcie poznane z profilu albo inicjały w zielonej obwódce (`plFace`).
- W kadrze klubu kolumna „Kto” (AI, właściciel, gracz, klasa transferu) jest zaraz po numerze. Zniknęła pusta przerwa po numerze (stare `min-width:200px` pierwszej kolumny), więc tabela mieści się na komputerze bez przesuwania.

### Zmiana nazwy klubu nie docierała na serwer (23 grudnia)

- Błąd: akcja `ren` zmieniała nazwę tylko w zapisie gracza. Tabela klubów miała starą nazwę, więc liga pokazywała starą, ranking graczy nową, a kliknięcie nowej kończyło się komunikatem „nie ma takiego klubu”.
- Poprawka w bazie: wyzwalacz `players_club_name` przenosi nową nazwę do tabeli klubów od razu po zapisie (gdy nazwa jest wolna), a `top_players` zawsze bierze nazwę klubu z tabeli klubów. Zaległa zmiana jednego klubu została nadrobiona.
- Funkcja Edge `game` w wersji 53: przed akcją `ren` pyta bazę (`club_name_taken(nazwa, konto)`), czy nazwy nie ma inny klub, także w innej lidze i także jako nazwy pierwotnej; własny klub jest pomijany. Odmowa: „Ta nazwa klubu jest już zajęta. Wybierz inną.”, bez pobierania opłaty. Po zmianie nazwy odpowiedź niesie świeżą ligę. `core.js` bez zmian (CORE_V 49, ten sam przypięty zapis).
- Profil gracza: sponsor zawodnika jest pod avatarem jako baner z logo, tak samo jak na własnej karcie w Statystykach. Gdy logo nie da się dopasować albo sponsora nie ma, zostaje wiersz tekstowy „Sponsor”.

### Profil zawodnika w nowym układzie (23 grudnia)

- U góry pasek z nazwą gracza, przyciskiem powrotu i „Wyślij wiadomość”, pod nim ciemne zakładki: Profil, Statystyki, Kariera, Poza boiskiem. Boczne menu profilu zniknęło.
- Zakładka Profil to trzy panele: Zawodnik (avatar, pozycja, sponsor, narodowość, klub, miejsce w rankingu, wiek, wartość), Umiejętności (suma um, potencjał, talent, lista z wyróżnioną główną umiejętnością pozycji), Szatnia (postać w sprzęcie i przedmioty).
- Komputer: trzy kolumny. Zawodnik i Umiejętności mają równą wysokość, pod nimi są dwa kafle, które dopełniają wysokość tak, żeby dół zrównał się z Szatnią: „Poza boiskiem” (dom, pojazd, samolot, poznane triki) i „Wyzwania” (pokonane gwiazdy, wygrane pojedynki, trafione karne, treningi z legendą).
- Zakładki profilu: Profil, Statystyki, Kariera, Karty. Zakładka „Poza boiskiem” zniknęła (jej treść jest w kaflu), a „Karty” pokazują kolekcję gracza w tym samym układzie co w Mieście: liczniki rzadkości, numery kart i podgląd wybranej karty. Serwer wysyła tylko numery posiadanych kart (`cd`).
- Wiadomość do gracza wysyła się kopertą pod avatarem (zamiast dużego przycisku). Tablet: dwa w rzędzie i szatnia pod nimi na całą szerokość. Telefon: jeden pod drugim.
- W panelu Zawodnik jest wiersz „Status”: online (zielona kropka), gdy gracz był w grze w ostatnich 5 minutach, inaczej offline. Właściciel się na to zgodził. Serwer wysyła samo tak/nie (`onl`), bez godziny ostatniej wizyty.
- Profil zawodnika: nick z flagą jest pod avatarem w panelu Zawodnik (nad pozycją), a nie w pasku nad zakładkami; w pasku został sam przycisk powrotu.

### Ankieta: reprezentacje narodowe (23 grudnia)

- Okno z pytaniem „Czy chcesz, żeby w grze pojawiły się reprezentacje narodowe i możliwość ich prowadzenia?” i przyciskami Tak / Nie. Pokazuje się raz graczom, którzy mają co najmniej 100 um; nowym dopiero po przekroczeniu 100 um. Nie wyskakuje w trakcie samouczka ani na ekranie meczu na żywo.
- „Zapytaj mnie później” (albo Escape, albo kliknięcie obok) odkłada pytanie do następnej wizyty.
- Głos zapisuje serwer w `poll_votes` (jeden na konto, pierwszy się liczy, próg 100 um sprawdzany także na serwerze). Gracze nie widzą wyników.
- Wynik sprawdza się w bazie: `select v, count(*) from public.poll_votes where poll = 'rep' group by v;`
- Zakończona 26 grudnia na decyzję właściciela: 39 za, 5 przeciw. `POLL=null` w ui.js, a `poll_state` i `poll_vote` niczego nie przyjmują (migracja 56, treść z progiem 100 um jest w migracji ankieta_reprezentacje).
- Kolejną ankietę dodaje się przez nowy identyfikator w `POLL` (ui.js) i na liście dozwolonych w obu funkcjach bazy.

### Karty legend w nowym wyglądzie i kolekcja jako galeria (23 grudnia)

- Każda karta legendy ma własną postać wyliczoną z numeru karty (karnacja, kolor i kształt fryzury, opaska, zarost) w barwach kraju. To dalej umowny rysunek wektorowy, nie podobizna i nie grafika z generatora.
- Karta: ramka w kolorze rzadkości (szara, niebieska, fioletowa, złota), proporzec z numerem, bez rombów (właściciel ich nie chciał), pasy w barwach narodowych w tle, tabliczka z nazwiskiem i flagą; duża karta ma też występy, gole i umiejętność, którą trenuje. Rzadsze karty mają iskry i lekką poświatę, po najechaniu przebiega po karcie błysk.
- Kolekcja (Miasto, Karty oraz zakładka Karty w profilu gracza) to galeria kart zamiast siatki numerów: filtr Wszystkie / W kolekcji / Brakujące, licznik sztuk na karcie, brakujące karty jako ciemna sylwetka, wybrana karta w dużym rozmiarze obok (na telefonie nad galerią).
- Funkcje: `kcFig`, `kCard`, `kGallery` w ui.js. Karty klubowe (zakładka w Klubie) mają jeszcze stary wygląd.
- Rzadsze karty są podświetlone: rzadka ma niebieską poświatę, epicka pulsuje na fioletowo, legendarna na złoto, ma złote nazwisko i co kilka sekund przebiega po niej błysk. Przy ustawieniu „ogranicz ruch” animacje są wyłączone.

### Karty na szablonach właściciela (23 grudnia)

- Właściciel dostarczył cztery malowane szablony kart (zwykła srebrna, rzadka niebieska, epicka fioletowa, legendarna złota; romby w rogu oznaczają rzadkość). Są w `img/karty/kN.webp` (600×840, duża karta) i `kNs.webp` (300×420, galeria), N = 0..3. Oryginały miały 1060×1484 i po 3 MB.
- Karta składa się z szablonu jako tła i naszych warstw w jego ramkach: numer w sześciokącie, postać na tle stadionu, nazwisko z flagą na tabliczce, trzy pola (występy, gole, a trzecie to liczba sztuk w galerii albo trenowana umiejętność na dużej karcie). Położenia są w procentach, a pismo liczy się od szerokości karty (`cqw`), więc ta sama karta działa w każdym rozmiarze.
- Lista `KTP` w ui.js mówi, które rzadkości mają szablon; bez szablonu karta rysuje się samym stylem strony (stary wygląd zapasowy).
- Poświata: zwykła ma cień, rzadka niebieską, epicka fioletową, legendarna złotą; duża epicka i legendarna pulsują. Brakujące karty są szare i przyciemnione z czarną sylwetką.
- Galeria „Moje karty” pokazuje zawsze wszystkie karty (filtry W kolekcji / Brakujące usunięte na życzenie właściciela).
- „Moje kolekcje” pod galerią to cztery bloki (Snajperzy, Rozgrywający, Żelazna defensywa, Ludzie z bramki) z prawdziwymi kartami i paskiem postępu zamiast dawnych pól tekstowych.
- Zakładka „Wymień kolekcję”: zamiast tabeli są grupy (Sety, Pozycje, Numery, Serie kart, Legendy krajów, Polska według pozycji), a każda kolekcja to blok z nagrodą, postępem, przyciskiem „Wymień” i kartami. Przy kolekcjach większych niż 12 kart widać tylko brakujące (najwyżej 12), żeby strona nie była ciężka.
- Losowanie kart: wylosowana karta pokazuje się jako prawdziwa karta (jedna w dużym rozmiarze, kilka jako małe) z podpisem „nowa w kolekcji” albo „duplikat”. Pierwsze pojawienie ma animację obrotu; przy kolejnych odświeżeniach widoku animacja nie wraca.
- Awans kart: zamiast małych kwadratów jest stos czterech ramek danej rzadkości (podświetlonych tyle, ile jest powtórek), strzałka i ramka rzadszej karty ze znakiem zapytania, do tego pasek postępu powtórek. Na telefonie części wiersza stoją jedna pod drugą.
- Zasady gry 50 (23 grudnia): po awansie serwer odsyła zdobytą kartę (`fx.ld` dla każdej akcji z flagą `ld`, karta z awansu ma znacznik `up`), więc pokazuje się u góry zakładki Awans kart z animacją jak przy losowaniu.
- Zasady gry 50: grupa kolekcji „Klasy kart”: komplet rzadkich (10 kart) daje 500 energii, komplet epickich (6) daje 15 losowań, komplet legend (4) daje um warte 160 treningów. Stawki za kartę nie są wyższe niż w najlepszych dotychczasowych zestawach (legenda liczy się jak w komplecie wszystkich kart, epicka jak w seriach za euro, rzadka jak w zestawach numerów), więc nie dochodzi nowe źródło um ani euro. Komplet legend musi dawać więcej niż cztery Treningi z legendą (4 × 30 treningów), inaczej nikt by go nie wymieniał. Symulacja 180 dni gracza, który wyciska wszystko: bez zmian na plus; gracz oddający karty najpierw do klas wychodzi gorzej, bo traci zestawy za euro.
- Zasady gry 51 (23 grudnia, decyzja właściciela): każdy zestaw kart można wymienić raz w sezonie. Sezon kart liczy się w `core.js` z kalendarza (`KSEZ0` = 26 grudnia 2026, `KSEZ_DAYS` = 15, dni przed startem to sezon 0), a nie z bazy ligi. Jeśli liga zmieni długość sezonu albo start się przesunie, trzeba poprawić te dwie stałe. Stan: `S.sx={s:numer sezonu,d:[id zestawów]}`.
- Kolekcje pokazują wszystkie karty każdego zestawu (wcześniej przy dużych zestawach tylko brakujące).
- Analiza tempa (symulacja zbierania, 180 dni, z awansem nadwyżek): gracz z 3 losowaniami dziennie robi około 4 wymian na sezon, z 8 około 10, z 12 około 13. Z samych zestawów wychodzi najwyżej około 2 treningi um dziennie przy 40 z energii, czyli do 5%. Pierwszy sprzęt legendy: przy 8 losowaniach dziennie zwykle w 2 do 4 tygodni, przy 3 około 6 tygodni. Zestawy bramkarzy i obrońców nie mają kart legendarnych, więc ich sprzęt przychodzi najszybciej; pomocnicy, napastnicy i komplet wszystkich kart wymagają legend i to są miesiące. Do decyzji właściciela, czy sprzęt legendy za bramkarzy i obrońców spowolnić (np. dopiero za drugą albo trzecią wymianę zestawu).
- Szatnia z manekinem (23 grudnia). Grafiki dostarczył właściciel gry w dwóch paczkach: płaskie zdjęcia przedmiotów (ikony) i manekin z każdym przedmiotem założonym osobno. Ikony: `img/sprzet/m/<id>.webp` (144 px). Manekin: `img/sprzet/manekin.webp` plus warstwy `img/sprzet/w/<id>.webp` (opaska na rękawie: `w/r_<id>.webp`), wycięte z paczki przez porównanie z gołym manekinem i przycięte do stałej ramki rodzaju (`MQ_BOX` w `ui.js`). Dzięki warstwom można mieszać klasy. Kolejność: getry, korki, spodenki, koszulka, opaska, piłka. Stary rysowany piłkarz (`playerSvg`, `sceneSvg`) usunięty; rysunki koszulek zostały dla trenerów i klubów.
- Skrypty do ponownego wycięcia warstw, gdyby przyszła nowa paczka, nie są w repozytorium (były w katalogu roboczym sesji). Zasada: maska = różnica względem gołego manekina, obrys wspólny z większości klas, cień pod krawędzią jako półprzezroczysta czerń.
- Zwykły trening (23 grudnia, pomysł właściciela): kafle „Co liczy się na pozycji” nad tabelą zniknęły, a ich treść jest w wierszach tabeli: opis umiejętności pod nazwą i kolumna „U Ciebie” (Twój udział i rada: trenuj więcej, masz zapas, w sam raz). Na telefonie opis stoi pod wierszem, a „u Ciebie” pod wagą.
- Poprawka po wgraniu manekina: styl kontenera Szatni (`.lock`) łapał też zablokowane wiersze Sklepu (`.shoprow.lock`) i rozsypywał je. Kontener Szatni ma teraz własną klasę `szl`. **Nauka: klasa `lock` oznacza w grze także „zablokowany wiersz”, więc nie stylować samego `.lock`.** Sklep na telefonie i tablecie: znacznik albo przycisk stoi obok kosztu (wcześniej lądował w wąskiej kolumnie pod ikoną).
- Zwykły trening na telefonie: przycisk ma dwie linie („Trenuj” i cena), a 10 energii stoi raz nad tabelą.
- Samouczek gracza ma 10 kroków: doszedł krok „Karty legend” (Miasto, Karty, Losuj kartę, wskazuje przycisk losowania). Krok samouczka może teraz otworzyć miejsce w Mieście (`city`, `kt`). Nowy piłkarz ma na start 3 losowania (tak było wcześniej), więc nic nie dopisywałem do zasad.
- Po zmianach z 23 grudnia odświeżone: zrzuty z gry na stronie głównej i w poradnikach (`gal4.py`), akapit „Karty i sprzęt” na stronie głównej, poradnik „Miasto i pieniądze” (awans kart, zestawy raz w sezonie, klasy kart, sprzęt na piłkarzu), aktualności.
- Szatnia za manekinem (prośba właściciela): tłem jest ten sam rysunek, który był w pierwszej szatni (szafki z numerami, ławki, torba, podłoga), bez dawnego rysowanego piłkarza (`lockerBg` w `ui.js`). Rozmyta wersja i zdjęcie drewnianej szatni z Canvy zostały odrzucone.
- Łatki w Fabryce mają grafiki od właściciela gry: `img/latki/latka-01.webp` do `latka-22.webp` (klasy 1–22, przycięte i zmniejszone do 168 px), funkcja `patchIcon` w `ui.js`.
- Fabryka, przegląd z 23 grudnia (bez zmian w zasadach i cenach): „Moje łatki” nie wychodzą już poza ekran na komputerze i nie rozsypują się na telefonie; w panelu bocznym jest Magazyn z przyciskiem odbioru zarobku, więc nie trzeba wchodzić w osobną zakładkę; pierwsza zakładka pokazuje instrukcję tylko nowym, a potem szytą łatkę i wolne łatki do przyszycia; na wąskim ekranie Nici i Magazyn stoją pod treścią; nagłówek „Szyj łatkę” pokazuje stan nici.
- Do zrobienia na prośbę właściciela (22:35): Giełda kart tylko między graczami, z ceną w widełkach zależnych od wartości karty. Wymaga tabeli w bazie, zasad gry i serwera; projekt do potwierdzenia przed budową.
- Giełda kart wyłączona (23 grudnia, decyzja właściciela) do czasu przebudowy na oferty między graczami: zakładka zniknęła z Kart. Panel `pG` i akcja `trade` w zasadach zostały w kodzie, ale nie ma do nich wejścia ze strony. Przy przebudowie usunąć kolekcjonerów (`offers`, `trade`) z `core.js`.
- Zasady gry 52, pojedynki na triki (przegląd z 23 grudnia). Błąd: broniący z mniej niż trzema trikami oddawał brakujące rundy bez walki, więc atak jednym trikiem poziomu 1 wygrywał zawsze, nawet z trikiem poziomu 5, i brał pełną nagrodę. Teraz obie strony wystawiają swoje triki po kolei jeszcze raz, a siła zestawu (`setPow`) to suma poziomów z trzech rund. Szczęście w rundzie 0–30 (było 0–20), przewaga rodzaju 8 (było 12): przy równych poziomach przewaga rodzaju we wszystkich rundach daje około 82% zamiast 98%, a gracz słabszy o jeden poziom wygrywa około 13% zamiast 4%. Nagrody za wygraną i limity bez zmian.
- Konta administracji nie są rywalami w pojedynkach (serwer gry) i nie ma ich w rankingu pojedynków (`duel_rank`).
- Zasady gry 53 (decyzja właściciela): nagrody tygodniowe rankingu pojedynków są niższe niż w Top tygodnia. 1. miejsce (od 30 pkt) 20 talentu i 3 losowania, miejsca 2–3 (od 20 pkt) 8 talentu i 1 losowanie, miejsca 4–10 (od 10 pkt) 4 talentu, każdy z punktami 2 talentu. Wcześniej 150/80/40/10 talentu i 10/6/3/1 losowań.
- Zakładka Postać (23 grudnia, decyzja właściciela): dawne Statystyki. U góry zakładki Postać, Sponsor, Kariera (`postacTabs`), pod nimi trzy panele: Informacje główne, Umiejętności i podgląd Szatni (manekin, sześć miejsc, „Zmień sprzęt”), a pod dwoma lewymi Sezon i kariera. Kariera zniknęła z menu bocznego, jest w zakładkach u góry i podświetla w menu Postać. Szatnia zostaje osobną zakładką do zarządzania sprzętem. Uwaga: klasa `.empty` jest w grze stylem pustego komunikatu, więc nie używać jej do oznaczania pustych miejsc.
- Dołączanie do klubu innego gracza (23 grudnia, decyzja właściciela): gracz bez klubu prosi o dołączenie w profilu klubu, właściciel przyjmuje albo odrzuca w zakładce Kadra. Na start w klubie gra **właściciel i jeden gracz** (baza: `v_max` w `player_api`, strona: `CLUB_GUESTS`); właściciel zapowiedział zwiększenie, gdy będzie więcej graczy. Mechanika podań i członkostwa (`club_apps`, `club_members`, akcje apply, unapply, accept, reject, kick, quit) była w bazie od początku, wyłączała ją tylko blokada na górze `player_api`. Kontrakty z pensją (offer, sign) i powiększanie kadry (expand) zostają wyłączone. Odejście trwa 3 godziny. Kto ma własny klub, musi go najpierw oddać.
- Dołączanie do klubu, ciąg dalszy (23 grudnia): gracz bez klubu ma w zakładce Klub pozycję „Dołącz do klubu gracza” (lista klubów graczy, kluby z kompletem na końcu z plakietką, klub administratora ukryty). `clubrank` zwraca ósme pole: liczbę graczy poza właścicielem. Próba na bazie (cofnięta): kadra zostaje 18, słaby gracz siada na ławce, mocny wchodzi do jedenastki, 40 z 40 meczów silnika poprawnych, mecz ligowy z nagrodami dla obu przeszedł. Otwarte: gracz z ławki dostaje pełną nagrodę za mecz (bez zmęczenia); przy ręcznym składzie właściciel sam wstawia przyjętego gracza.
- Strona główna przed logowaniem (23 grudnia, decyzja właściciela): bez licznika graczy online (zostaje tylko w grze) i na razie bez kafelków „Zawodnicy, Kluby, Rozegrane mecze”. W „Jak działa gra” zamiast kafla „Twój zawodnik” jest „Karty legend” ze zrzutem zakładki kart, a „Karty i sprzęt” to teraz samo „Sprzęt”.
- Zakładka Rozgrywki (24 grudnia): w bocznym menu jedna pozycja „Rozgrywki” (adres dalej `#liga`), a Liga, Puchar kraju, Puchar Mistrzów i Puchar Europejski wybiera się w belce u góry (`rzTabs`, akcja `rz`). Liga: z lewej kraj i terminarz z paskiem dni (`rzRow`, akcje `lgdayset`, `lgtoday`, `rzall`), z prawej tabela z kolumną Forma i zakładkami Tabela, Statystyki, Nagrody, Kluby. Stara zakładka Terminarz (`lgTab='m'`) nie istnieje, kod zamienia ją na tabelę. Na ekranach do 1240 px terminarz pokazuje pięć najważniejszych meczów dnia i przycisk „Pokaż wszystkie”. Puchary zostały przy starym układzie z drabinką, doszła tylko belka. Wzór układu podejrzany u konkurencji, bez kopiowania grafik ani zakładów.
- Nowe menu w podglądzie (24 grudnia): wąski pasek ikon z boku (Postać, Szatnia, Trening, Miasto, Klub, Sparing, Rozgrywki, Toplisty), górny pasek bez logo i bez ramek, z wizytówką gracza i skrótami Zadania, Kalendarz, Poczta, Czat; „Na żywo” w belce Rozgrywek. Na telefonie i tablecie liczby są w jednym wierszu przesuwanym palcem, um i potencjał na początku. Wszystko siedzi pod klasą `body.nav2` i flagą `NAV2` w `ui.js`: włącza je adres z `?menu=nowe`, wyłącza `?menu=stare`, a dla wszystkich graczy wystarczy `NAV2_ALL=true`. Elementy przenosi `nav2Place()` (na szerokości od 1025 px do górnego paska, poniżej z powrotem do wysuwanego menu). Sprawdzone od 360 do 1920 px, z samouczkiem. Decyzja właściciela: budować; włączenie wszystkim po pierwszych kolejkach 26 grudnia albo na jego hasło.
- Rozgrywki, poprawka (24 grudnia): terminarz szerszy (36% szerokości, od 364 do 520 px), tabela węższa; układ jednokolumnowy od 1340 px w dół. Kolumna numeru w tabelach ligi nie ma już sztywnych 200 px.
- Nowe menu włączone wszystkim 24 grudnia na polecenie właściciela (`NAV2_ALL=true`). Stare menu zostaje w kodzie pod `?menu=stare` do czasu, aż będzie pewne, że nowe się sprawdza; potem stare style i flagę można usunąć.
- Telefon i tablet, przegląd (24 grudnia): do 1024 px górny pasek bez logo i bez górnego przycisku menu (jest w dolnym pasku); wygaszenie prawej krawędzi tylko wtedy, gdy jest co przewijać (klasa `hmore`, także na przewijanych paskach zakładek `.vmenu`, a wybrana zakładka sama wjeżdża w widok). Zadania na telefonie to karty zamiast tabeli przesuwanej w bok. Kalendarz ma krótkie nazwy dni. Tabela wolnych klubów i historia mistrzów mieszczą się na telefonie. Lekcja: reguła `.lgt td:first-child{min-width:0}` zepsuła tabelę wolnych klubów, więc takie poprawki zawężać do konkretnej tabeli (`.lgst`).
- Logo sponsorów zawodnika (24 grudnia): 13 gotowych grafik SVG od właściciela w `img/sponsorzy/zawodnik/`, mapa nazw `SP_IMG` w `ui.js`; `spLogo` zwraca obrazek, a dla nazwy spoza listy dawne logo rysowane w kodzie (`spLogoGen`). Sponsorzy klubu zostają samym tekstem (decyzja właściciela), grafiki klubowe z paczki nie zostały wgrane.
- Ikony menu (24 grudnia): dziewięć ikon od właściciela (paczka `ikony.json`, klucz to `href`) wstawione w `#nav` i, dla tych samych pozycji, w dolnym pasku telefonu. Kolor i rozmiar dalej z CSS. Dolny pasek na telefonie jest nieprzezroczysty, bo treść strony przebijała pod ikonami.
- Ikony górnego paska (24 grudnia): sześć ikon od właściciela (paczka `ikony.json`, klucz to identyfikator liczby, np. `#s-um`) wstawione w `#status`. Lekcja: przy podmianie SVG wyrażeniem regularnym nie używać `.*?` przez kilka elementów naraz, tylko wzorca, który nie przechodzi przez `</svg>`, i sprawdzać, czy zestaw identyfikatorów się nie zmienił.
- Miasto, nowe kafle (24 grudnia): 11 grafik od właściciela w `img/kafle/` (te same nazwy plików co wcześniej, stare zdjęcia zostały w historii repozytorium). Układ: tytuł na belce u góry, z lewej ikona w sześciokącie, z prawej opis i zielona linijka ze stanem. Trzy kolumny na komputerze, dwie do 1180 px, jedna do 640 px. Style w bloku „Miasto: kafle z ikoną w sześciokącie” (pod `#view .city`), z zapasem dla przeglądarek bez jednostek `cqw`. Układ treści podejrzany u konkurencji, grafiki własne.
- Miasto (24 grudnia, decyzja właściciela): same kafle prosto na tle stadionu, bez ramki panelu i bez banera „Centrum miasta”; Szpital zdjęty z listy do czasu, aż będzie gotowy (zostaje w `CITY`, odfiltrowany w widoku). Grafiki kafli mają w adresie `?v=2`; przy każdej podmianie pliku pod tą samą nazwą trzeba podnieść ten numer, inaczej przeglądarki pokazują stare obrazki.

## 2026-12-24 Trening: kafle umiejętności
- Zwykły trening to same kafle na tle stadionu (jak Miasto): bez panelu, bez czterech rubryk i bez belek grup. Kolejność kafli według wagi na pozycji, pasek koloru na belce kafla mówi o grupie.
- Na kaflu: poziom, waga i „u Ciebie”, przycisk Trenuj, zysk um i koszt w euro. Cały kafel jest klikalny (`data-act="train"`).
- Opis zasad i talentu siedzi w zwiniętym „Jak działa trening” (stan otwarcia trzyma zmienna `trHow`, nasłuch `toggle` na dokumencie, bo CSP nie pozwala na zdarzenia w znacznikach).
- Grafiki od właściciela: `img/trening/um/*.webp` (11 umiejętności), `img/trening/tryb/*.webp` (5 rodzajów treningu, w menu treningu), tło kafla `img/trening/kafel.webp` (szablon z paczki Miasta).
- Pozostałe rodzaje treningu (ośrodek, triki, weekend) dalej korzystają z tabeli `skTable`.
- Postęp treningu jest na kaflu trenowanej umiejętności (pasek i odliczanie, `#q-bar`/`#q-left`), nie w pasku nad kaflami. Znacznik na belce: „trening”, „w kolejce”. „Anuluj” na kaflu zdejmuje ostatni trening tej umiejętności z kolejki.
- Koszt energii stoi na przycisku Trenuj (błyskawica i liczba). Kafel to `div`, a klik w cały kafel daje `::after` przycisku. Uwaga: `filter` na przycisku zawęża ten `::after`, więc efekt najechania zmienia tylko tło.

## 2026-12-24 Trening: zakładki u góry, premie w jednym pasku; nowy styl zakładek wszędzie
- Trening nie ma już lewej kolumny. Układ `.trv3`: zakładki rodzajów treningu u góry, treść na całą szerokość, na dole jeden pasek `.trday` (postęp dnia z progami 150/300/400, nagroda za pełny trening, obóz talentów). Przycisk „Odbierz” widać dopiero, gdy jest co odebrać. Panel „Rada trenera” usunięty: zastępuje go znacznik „polecane” na kaflu i opis w „Jak działa trening”.
- Kafle: 4 kolumny od 1800 px, 3 od 1240, 2 od 641, 1 na telefonie.
- Zakładki `.toptabs` we wszystkich sekcjach (Postać, Trening, Rozgrywki, Toplisty, profil gracza) to jeden wąski pasek na środku, bez ramek, sam tekst, aktywna na zielono z kreską. Na telefonie krótkie zestawy stoją w rzędzie, a długie (`.trtabs`, `.rzt`) jedna pod drugą z pełną nazwą. Kropka przy zakładce treningu = trening raz dziennie jeszcze dziś dostępny.
- Uwaga na nazwy klas: `.ts` i `.tl` są już zajęte (kafle statystyk), dlatego etykiety zakładek to `.lbf` i `.lbs`.
- Ikony rodzajów treningu (`img/trening/tryb/`) zostają w repo, ale nie są teraz używane (właściciel wolał zakładki bez grafik).
- Znane, sprzed tej zmiany: tabela Trików przewija się w bok na telefonie, tabele Ośrodka przy 360 px.

## 2026-12-24 Zimowe tło w grze
- W grze (po zalogowaniu, `body.playing`) tłem jest zimowy stadion od właściciela: `img/stadion-zima.webp` i `img/stadion-zima-1280.webp`. Strona główna, strony publiczne i poradniki zostają przy `img/stadion.webp` (stadion nocą).
- Powrót do starego tła w grze: usunąć dwie reguły `body.playing::before` na końcu stylów w `index.html`.
- Jasne tło wymaga ciemnego podkładu pod każdym tekstem, który stoi bezpośrednio na tle. W grze wszystko siedzi w panelach lub kaflach.
- Do zrobienia: przebudowa strony głównej z nowymi grafikami od właściciela.

## 2026-12-24 Trening: ośrodek, triki i weekend w stylu kafli
- Ośrodek: trzy karty trenerów (`.coachc`, wybór w zmiennej `coachSel`, akcja `coachsel`), pod spodem kafle umiejętności z ceną wybranego trenera. Przełącznik „moja pozycja / wszystkie” usunięty (zmienna `coachAll` nieużywana).
- Triki: lista jako kafle, trwająca nauka pokazuje pasek na kaflu (`#tr-bar`, `#tr-left`). Formularz nauki triku bez zmian.
- Weekend: jeden pasek `.trday` z wyborem umiejętności i trzema pakietami (`.wk2`).
- Wspólne klocki kafla w `vTrening`: `tile()`, `wline()`, `lvl()`, `en()`. Funkcja `skTable` jest już nieużywana.
- Następne w kolejce minimalistycznej przebudowy: Klub (menu boczne na zakładki u góry), wnętrza Miasta od Pracy, Zadania, lewa kolumna Rozgrywek.

## 2026-12-24 Klub: zakładki u góry zamiast bocznego menu
- Właściciel: trzy grupy jako `.toptabs` (Klub, Drużyna, Stadion i finanse), pod nimi rząd podzakładek `.subtabs` wybranej grupy; układ `.trv3 klv`, treść na całą szerokość. Ostatnia grupa zapamiętana w `klGrp` (dla widoków spoza grup, np. mecz).
- Z menu klubu zniknęła grupa Rozgrywki (tabela, terminarz, puchary, ranking): to samo jest w głównym menu w Rozgrywkach i Toplistach.
- Podpowiedzi przy pozycjach menu usunięte, została tylko liczba zaproszeń na sparing (żółta plakietka) i kropka na zakładce Klub.
- Gracz bez klubu: trzy zakładki u góry (Przejmij klub, Dołącz do klubu gracza, Co daje klub).
- Materiały na telefonie do 420 px: pole ilości i przycisk jedno pod drugim (wcześniej karta wystawała przy 360 px).
- Znane, sprzed zmiany: tabele w Składzie, Stadionie i Finansach przewijają się w bok na telefonie.

## 2026-12-24 Nowa strona główna
- Układ `.land2`: ekran powitalny `.lhero` (tekst po lewej, dwóch piłkarzy po prawej), sekcje w `.lbody` na półprzezroczystej ciemnej warstwie. Tłem całej strony głównej jest `img/start/tlo.webp` (telefon: `tlo-tel.webp`) przypięte do okna przez `body:has(.land2)::before`.
- Konto w okienku: formularz (`authPanel`) jest zawsze w dokumencie w `#lauth`, a klasa `.on` go odsłania. Stan trzyma `authOpen`; otwiera `authClick`, zamyka `authShut` (krzyżyk, Esc, klik w tło). Okienko otwiera się samo, gdy jest komunikat (`authMsg`) albo ustawianie nowego hasła.
- W górnym pasku strony publicznej są przyciski „Zaloguj się” i „Załóż konto” (`#pubnav .pna`, na telefonie ukryte, bo są w ekranie powitalnym).
- Aktualności na stronie głównej to trzy kafle z banerem. Baner wybiera pole `img` we wpisie `news.json` (`nowe-menu`, `rozgrywki-ligowe`, `wspolny-klub`), bez pola idzie `ogolny`.
- Grafiki od właściciela w `img/start/` (tła, piłkarze, 4 ilustracje, 4 banery). Postacie są wymyślone, bez herbów i znaków marek.
- Testy: w całym zestawie `wait_for_selector('#authform')` czeka teraz na obecność w dokumencie, a nie na widoczność; strona główna to `.land2`.
- Po publikacji sprawdzić na żywej stronie, czy weryfikacja antybotowa pokazuje się w okienku rejestracji.
- Sekcje strony głównej to osobne pasy na całą szerokość, każdy z własnym tłem (`.lwhy`, `.lco` z czterema pasami `.lf`, `.lnw`, `.lrk`, `.lgl`, `.startp`, `.lmr`). W pasach „Co robisz w grze” ilustracja wypełnia połowę pasa i wtapia się w kolor tła (`--b`). Odstęp boczny liczy zmienna `--lp`.
- Nowe tło stadionu (`img/start/tlo.webp`, telefon `tlo-tel.webp`) jest na wszystkich stronach przed zalogowaniem (`body:not(.playing)::before`) oraz na stronach poradników i SEO (`strony.css`, źródło w `seo/strony.py`). Stare `img/stadion.webp` nie jest już używane, zostaje w repo.
- Klub: obie belki zakładek siedzą w jednym bloku `.ktabs`. Przegląd na ekranie od 1240 px ma dwie kolumny: po lewej klub (`.kov`), po prawej „Najbliższe mecze” (`.knx`, mecze jako lista bez ramek); niżej jedno pod drugim.
- Przegląd klubu bez rubryk: nagłówek `.kh` (herb, nazwa, gwiazdki, liga, forma), sześć liczb `.kst` bez ramek, jedna linijka `.ksub` (ustawienie, taktyka, linie, sponsor), klasa klubu bez ramki. Z przeglądu zniknęły wiersze „Liga” i „Właściciel” (powtórzenia).
- Blok zakładek Klubu `.ktabs` ma stałą szerokość 444 px i stałą wysokość (80 px), oba rzędy na środku, żeby nie skakał przy zmianie grupy. Na telefonie podzakładki mają krótkie nazwy (`NAVS`, klasy `.lbf`/`.lbs`), więc zawsze mieszczą się w jednym wierszu.
- `html{scrollbar-gutter:stable}`: miejsce na pasek przewijania jest zarezerwowane zawsze, żeby układ nie przesuwał się między krótką a długą stroną (było widać przy zmianie zakładek Klubu).
- Przegląd klubu: pod „Najbliższymi meczami” jest mała tabela `.kmt` (`myTable5()`): pięć miejsc wokół klubu gracza z danych jego ligi, odnośnik „Cała tabela”. Na szerokim ekranie lewy panel zajmuje dwa wiersze siatki.
- Przegląd klubu to cztery kafle 2 × 2 (od 1240 px): `.kov` klub, `.knx` najbliższe mecze, `.kev` wydarzenia klubowe (własna belka z filtrem i stronami), `.kmt` tabela. Kafle w wierszu mają tę samą wysokość; niżej stoją jeden pod drugim.
- Uwaga na nazwy klas: `.wkf` to formularz Pracy. Pole wyboru w treningu weekendowym dostało przez pomyłkę tę samą klasę i zwęziło Pracę do 320 px (naprawione, pole nazywa się `.wksel`). Przed dodaniem nowej klasy sprawdzić, czy nazwa nie jest już używana w `index.html`.
- Paski zakładek `.seg.span` (Karty, Szatnia) i odnośniki powrotu („‹ Miasto”, „‹ Tabela”) mają ciemne tło jak `.toptabs`, bo na jasnym zimowym tle nie było ich widać. Test `bare_ui.py` przechodzi 30 ekranów i szuka tekstu stojącego prosto na tle.
- Decyzja właściciela (24.12.2026): zmiany publikować od razu po testach, bez pytania o zgodę.
- Domyślny avatar gracza bez własnego zdjęcia: `img/avatar.webp` (grafika od właściciela), stała `AV0`. Zastępuje inicjały w górnym pasku, Postaci, Koncie, profilu gracza, na czacie, przy nazwiskach na listach (`plFace`) i na ekranie tworzenia piłkarza. Inicjały zostały w „Top tygodnia” (`.wkav`) i u zawodników komputera.

## 2026-12-24 Trening: zakładka Talent
- Nowa zakładka `trainTab==='a'`: pasek z punktami talentu, mnożnikiem, przykładowym zyskiem i skalą progów (0, 400, 1000, 2000, 4000, 8000 pkt; wzór `1+0,43·(pkt/400)^0,9` z `potMult`), pod spodem dziesięć kafli ze źródłami talentu i przyciskiem do miejsca, gdzie się go zdobywa.
- Ikony kafli w `img/trening/tal/` pochodzą z paczek właściciela (rodzaje treningu i ikony Miasta). Ikony `dzienny-cel`, `oboz` i `talent` są z osobnej paczki właściciela (talent stoi w nagłówku paska).
- Naprawione przy okazji: na szerokości 701–1100 px zakładki Treningu traciły napisy (reguła `.toptabs .lbs` z Klubu przykrywała regułę skrótów). Test `tr5_ui.py` sprawdza teraz, czy zakładki mają tekst.

## 2026-12-24 Praca w stylu kafli
- `workView`: bez bocznej kolumny. Zakładki „Idź do pracy” i „Oferty pracy” u góry (`.jobbar` razem z powrotem do Miasta), kafel pracy `.jobm`, kafel „Następna oferta” `.jobx` tej samej wysokości, pasek dnia `.trday`. Oferty to kafle `.sktile`: najpierw dostępne od najlepszej, potem zablokowane od najbliższej. Wybór oferty wraca do „Idź do pracy”.
- Ikony prac: `img/praca/NN.webp` (01–25). Dopóki numeru nie ma na liście `JOB_ICO` w `ui.js`, pokazuje się wspólna teczka `praca.webp`. Po paczce od właściciela wystarczy dodać pliki i numery.

## 2026-12-24 Bank w nowym stylu
- `bankView`: kafel „Lokata” na całą szerokość (cztery liczby, pasek zapełnienia limitu, zasady pod „Jak działa bank”), pod nim równe kafle „Wpłać” i „Wypłać” z przyciskami 25%, 50%, Wszystko. Przyciski tylko wpisują kwotę (`bkIn`, `bkOut`, akcja `bkq`), operację robi dopiero główny przycisk. Przy wpłacie widać, o ile wzrosną dzienne odsetki. Wypłata całej kwoty idzie jako `null`, żeby nie zostały grosze z narastających odsetek. Zasady banku bez zmian.

## 2026-12-24 Fabryka łatek w stylu kafli
- `fabView`: trzy zakładki u góry (Fabryka, Szyj łatkę, Moje łatki; zielona kropka = wolna łatka do przyszycia). Dawne „Magazyn i rozbudowa” i panele boczne Nici oraz Magazyn są w zakładce Fabryka: kafel `.jobm` z odbiorem i rozbudową, kafel Nici, pasek szycia z odliczaniem (`#pt-bar`, `#pt-left`).
- Szycie i łatki to kafle `.sktile.pttl` z obrazkiem łatki w sześciokącie. Na zablokowanym kaflu stoi powód (um, poziom fabryki, karty, nici, euro). W kaflach łatek klika się tylko przyciski, nie cały kafel, bo jest tam lista przedmiotów.
- Ikona fabryki to na razie szpulka z Miasta (`img/fabryka/nici.webp`).

## 2026-12-24 Sklep w stylu kafli
- `shopPanel` (ten sam w Mieście i w Szatni): pasek `.shopbar` z rodzajem sprzętu, wyborem um i stroną (po 12 klas), pod nim kafle `.sktile.pttl.shtl`. Baner i tabela usunięte. „Polecane” = najwyższa klasa, na którą gracz ma um i karty, jeśli jest lepsza od założonej.
- Kupuje tylko przycisk „Kup”, nie cały kafel, bo zakupu i wybranej umiejętności nie da się cofnąć. Kupione rzeczy można założyć i zdjąć prosto ze sklepu.

## 2026-12-24 Ikony prac i fabryki
- `img/praca/01..25.webp` (176 px, kolejność jak `JOBS`), `img/fabryka/fabryka.webp` na głównym kaflu, szpulka `nici.webp` na kaflu Nici. Z buta nr 17 usunięte białe paski na boku, żeby nie przypominał prawdziwej marki.
- Zakładki `.toptabs` w całej grze bez podkreślenia (życzenie właściciela): wybraną wyróżnia zielony napis i lekkie tło.

## 2026-12-24 Dom i majątek w stylu kafli
- `propView`: zakładki Mój dom / Domy / Pojazdy / Samoloty (domyślnie Mój dom). Mój dom: obecny dom z odpoczynkiem, następny dom, kafle pojazdu i samolotu, pasek „Co daje Twój majątek”. Listy: kafle `.sktile.mjt` ze zdjęciem zamiast sześciokąta, tylko to, co masz, i lepsze; gorszych rzeczy nie pokazujemy.
- Kupuje tylko przycisk „Kup” (stary dom przepada bez zwrotu). `eurK` skraca kwoty od miliona.

## 2026-12-24 Pojedynek na triki w stylu kafli
- `pvpView`: zakładki Gracze / Zestaw / Sparing / Ranking / Historia, bez bocznej kolumny. Gracze to `.sktile.dpl` (avatar, siła, nagroda, cały kafel wyzywa), pierwsze 12 i przycisk „Pokaż wszystkich”. Rywale ze sparingu to `.dcard` z trzema trikami. Rundy pokazuje `roundsHtml` w jednym wierszu: mój trik, wynik, trik rywala. Historia rozwija rundy po kliknięciu (`pvpHist`).
- `trPic(id)` daje ikonę triku; na razie to ikona trenowanej umiejętności, więc część trików ma tę samą. Własne ikony trików: 14 sztuk do zrobienia przez właściciela.

## 2026-12-24 Pojedynki z gwiazdami w stylu kafli
- `starsView`: zakładki Drabinka / Pokonane. U góry następna gwiazda (`.jobm`) i kafel Dziś, pod nimi wybór dziesiątki i 10 kart `.gwc` (5 w rzędzie, na tablecie i telefonie 2). Złoty pasek ma lider dziesiątki i pokonane gwiazdy.

## 2026-12-24 Rynek transferowy w stylu kafli
- `rynekPanel(inKlub)`: w Mieście zakładki Do kupienia / Moi zawodnicy obok powrotu, w Klubie te same jako przyciski w pasku. Karty `.dcard.mkn`; kolejność: do kupienia od największego wzmocnienia, brak budżetu, skaut, zablokowani, sprzedani. Powód blokady daje `mkWhy(o)`. Zakup i sprzedaż nadal wymagają potwierdzenia.

## 2026-12-24 Szatnia w stylu kafli
- `vSzatnia`: z lewej zawodnik w szafkach (bez zmian w grafice), z prawej suma um i sześć kafli `.sktile.pttl.shtl`, pod spodem „W zapasie” (tylko gdy coś jest). Puste miejsce ma przycisk „Do sklepu”, który otwiera właściwy rodzaj sprzętu (`szbuy`). „Lepsze” oznacza zapas lepszy od założonego. Wysokość sceny wyznaczają kafle, dlatego manekin w `.szm` jest pozycjonowany bezwzględnie.

## 2026-12-24 Postać, Sponsor i Kariera w stylu kafli
- `vStatystyki`: karta zawodnika (avatar klika się do zmiany), umiejętności z ikonami (kluczowe pierwsze i zielone, dwunaste miejsce to Talent), ten sezon z karierą w opisie, z prawej zawodnik w szatni z „Zmień sprzęt”. Bramkarz widzi puszczone gole i mecze bez straty gola zamiast goli i asyst.
- `sponsorView`: karty `.dcard.spc2`, najpierw firmy dostępne od razu. `vKariera`: liczby razem i dwie krótkie tabele `.drk` (na telefonie bez kolumn `.kdt`).
- Manekin w `.szm` skaluje się do wysokości i szerokości ramki (container query).

## 2026-12-24 Zadania w stylu kafli
- `vOsiagniecia`: zakładki Do zrobienia / Zakończone, kategorie jako `.subtabs` z kropką, gdy czeka nagroda. Karty `.dcard.qst` (`questCard`): gotowe do odbioru pierwsze, dalej według postępu. Ikony zadań (`QICO`, `qImg`) to gotowe grafiki z treningu, pracy i fabryki.
- Samouczek: kroki Zadania i Rynek wskazują teraz `.trday`, bo te ekrany nie mają już `.panel>h2`.

## 2026-12-24 Profil innego gracza w stylu kafli
- `playerProfile`: ten sam układ co własna Postać (`.szg.pog`), powrót „‹ Toplisty” i zakładki w jednym pasku. Majątek ze zdjęciami i wyzwania w jednym pasku; szczegóły sprzętu (kafle) przeszły do Statystyk, prowadzi do nich „Zobacz sprzęt”. Wiadomość wysyła przycisk „Napisz” (zastąpił kopertę).

## 2026-12-24 Klub w stylu kafli (część 1: Stadion, Budynki, Materiały, Finanse, Rozwój, Zarząd, Karty klubowe)
- Kafle `.dcard.clc` (ikona w sześciokącie, duża liczba, przycisk albo powód blokady), pasek trwającej budowy `buildBox()` nad treścią, `upWhy(k)` zwraca powód, dla którego nie można budować. `clSt` = liczba z podpisem, `clHow` = rozwijane zasady.
- Zarząd połączył wizytówkę i sprawy klubu; obóz szkoleniowy jest tylko w Rozwoju, sponsor tylko w Finansach. Usunięty nieużywany ekran kontraktów (`konView`).
- Stadion w profilu innego klubu ma te same kafle. Budynki mają na razie ikony rysowane kreską; własne grafiki do dostarczenia przez właściciela.

## 2026-12-24 Klub w stylu kafli (część 2: Skład, Taktyka, Sparingi, gracz bez klubu)
- Skład: `skSwitch` (siła drużyny i przełącznik), boisko z ławką obok (`squadBoard`), krótka lista zawodników `.skz`; kolumny umiejętności pod „Pokaż umiejętności” (`skAll`). Zasady zamiany i `lineup` bez zmian.
- Taktyka (`tacLive`): rywal i pojedynki linii, „Czego się spodziewać”, sześć kafli `.txc`; pod nazwą jest skutek wybranej opcji.
- Bez klubu: wolne kluby i kluby graczy jako kafle; gracz w cudzym klubie ma własny ekran. Usunięte `contractBox` i `wizView`.

## 2026-12-24 Górny pasek
- Bez pionowych kresek i pasków, podpisy jednowyrazowe (Um, Potencjał, Energia z odliczaniem, Forma, Euro, Talent); szczegóły w dymku po najechaniu. Ustawienia konta i wylogowanie to na komputerze dwie ikony obok kalendarza, poczty i czatu (`#acc-go`, `#logout` przenosi `nav2Place`), na telefonie odnośniki w menu.
- Na telefonie wszystkie sześć liczb mieści się bez przewijania; miliony w skrócie (`big`).

## 2026-12-24 Sparing w stylu kafli
- `vMecz`: pasek z liczbami, wybór Wszyscy / Kluby komputera / Kluby graczy (`sparWho`) i rywale jako `.dcard.clc` z porównaniem siły (±10% to „równy Wam”). Zaproszenia (`sparInvPanel`) są kaflami, tak samo w Sparingu i w Klubie.
- `sparPrepPage`: odliczanie z herbami i pełna taktyka pod rywala. Trwający mecz pokazuje dalej wspólny ekran meczu (`lgMatchPage`), jeszcze w starym wyglądzie.

## 2026-12-24 Klub, Przegląd w stylu kafli
- Klub z herbem, cztery liczby, gwiazdki z paskiem; najbliższe mecze jako wiersze; wydarzenia i tabela pod spodem. `myNext3` zwraca same wiersze (bez nagłówka).

## 2026-12-24 Rozgrywki w stylu kafli
- `rzTabs(cur,sub)`: rozgrywki i podzakładki ligi w jednym bloku, wybór kraju to `lgPick` (`.rzfl`). Terminarz jest tylko przy tabeli i ma jej wysokość; zasady, historia i nagrody pucharu są w „Zasady…”.
- Statystyki: `stCard` (lider na górze, dalej lista; na telefonie pierwsza piątka). Kluby jako kafle. Puchar: drabinka `.bk2`, na wąskim ekranie jedna runda naraz (`bkR`). Klikalny też rozegrany mecz pucharu.
- Profil klubu (`clubProfile`), zawodnik komputera (`aiProfile`) i strona meczu (`lgMatchPage`, wspólna dla ligi, pucharu, sparingu i Na żywo) w tym samym układzie. Usunięte `kstInfo`, `starscale`.

## 2026-12-24 Strona główna: pokaz gry
- Pod ekranem powitalnym „Zobacz grę” (`SHOW`, `showHtml`, `data-show`): ten sam ekran na komputerze (`img/gra/<nazwa>.webp`) i telefonie (`t-<nazwa>.webp`), na wąskim ekranie tylko telefon. Zrzuty robi `gal5.py`; po podmianie podnieść `?v=` w `showHtml` i `galHtml`.
- Odliczanie do startu sezonu 1 znika samo 26 grudnia. Krótsze opisy, bez ramek i kresek.

## 2026-12-24 Toplisty w stylu kafli
- Zakładki Gracze / Kluby / Top tygodnia, pod nimi rodzaj rankingu; „Atut pozycji” łączy cztery rankingi głównych umiejętności. `topPod`: pierwsza trójka jako kafle, awatary z `chat_avatars` (`topAvLoad`), dalej tabela od 4. miejsca. Ranking Asyst, Odbiorów i Obron pokazuje tylko graczy z wynikiem powyżej zera.

## 2026-12-24 Skład: numery kupionych zawodników
- `aiId`: zawodnicy z rynku mają numery 50–53, więc odejmowanie 30 dotyczy tylko 30–40. Wcześniej zamiana z kupionym zawodnikiem mogła wysłać cudzy numer. Sprawdzone: opis klubu zapisuje się na serwerze poprawnie.

## 2026-12-24 Karty, Rzuty karne, Kalendarz, Poczta, Czat i Konto w stylu kafli
- Karty: Moje karty z filtrem pozycji (`kFlt`), Losuj, Awans, Kolekcje, Wymiana. Usunięty drugi spis „Moje kolekcje”. Giełda (`pG`) dalej wyłączona.
- Karne: bramkarz to rękawice z `img/trening/um/bronienie.webp`. Kalendarz: dzień obok miesiąca, nagrody i wydarzenia jako siedem pól (`.cldy`). Poczta: foldery u góry i przycisk „Napisz wiadomość”. Zasady czatu są zwinięte.
- Ikona oka przy haśle działa też w Koncie. Samouczek: krok „Mecze na żywo” wskazuje `.trday`.
- W starym układzie została tylko strona regulaminu.

## 2026-12-24 Fabryka: nici liczyły się od nowa (CORE_V 54)
- Zgłoszenie gracza: ciągle 30 nici. Powód: `S.nici` powstawało dopiero w `nici()`, czyli tylko w przeglądarce, i nie zapisywało się na koncie, dopóki gracz nic nie uszył ani nie kupił. Teraz zakłada je `ensureTrain`, więc zapisują się przy pierwszej akcji. Konta sprzed poprawki dostają pełny magazyn (`niciCap`).

## 2026-12-24 Przegląd mechanik i ekonomii (CORE_V 55)
- Sprawdzone: symulacja 180 dni (gracz stały 432 tys. um, bardzo aktywny 838 tys. um, cel „1 mln um w około 6 miesięcy”), losowe akcje (6 graczy po 25 dni), pełny sezon ligi polskiej z pucharem w bazie (z wycofaniem; 3,6 gola na mecz, bo słabe kluby graczy trafiają na mocne kluby komputera). Lista rynku, `spar_tick` i `um_week_pay` uruchamiają się bez błędu, ale samej wypłaty Top tygodnia (pierwsza 28 grudnia) i zakupu zawodnika nie przećwiczono do końca.
- Koniec sezonu: `league_tick` dopisuje do nagrody `sez` {s, pl, lg} dla właściciela i (bez premii) dla zawodnika klubu, a finał pucharu `tro`. `inboxApply` robi z tego wpis w karierze, zeruje statystyki „tego sezonu”, liczy mistrzostwa, puchary i sezony w ósemce, ustawia `S.lg.season` (od tego zależy obóz klubu raz na sezon).
- Zadanie `awans` to teraz „Czołówka ligi” (sezon w pierwszej ósemce), bo we wspólnej lidze nie ma awansów. Wcześniej zadania `awans`, `tyt`, `puchar`, `wierny` były nie do zrobienia.
- Dzień meczowy: `match_reward` daje w niedzielę +25% premii za mecz ligowy (wcześniej działało tylko w dawnej lidze offline).
- „Skąd brać losowania” poprawione według prawdziwych nagród.
- DO ZROBIENIA: Puchar Mistrzów i Puchar Europejski nie mają jeszcze serwera, a gra zapowiada je na sezon 2 (start 10 stycznia 2027).

## 2026-12-24 Profil gracza: sprzęt przy zawodniku
- Założony sprzęt stoi w pionie po prawej stronie zawodnika (`.gvs` w `playerProfile`), z nazwą, premią i umiejętnością. Zawsze widać wszystkie sześć miejsc, puste jako jasny cień danej rzeczy z dopiskiem „puste”. Kafle sprzętu zniknęły z zakładki Statystyki, żeby nie pokazywać tego samego dwa razy.

## 2026-12-24 Silnik meczu: zmęczenie, karne, mniej pogromów (CORE_V 56)
- Zmęczenie od 45. minuty: zawodnik traci do 90. minuty najwyżej 50% (POM), 40% (OBR, NAP), 10% (BR). Pełna Kondycja zdejmuje 90% tej straty. Cel: 6% potencjału u POM, 4,5% u OBR i NAP, 1,25% u BR (`fat_coef` w bazie, `KND`, `KNL`, `kondNeed` w core, `mFit` na stronie meczu; liczby muszą być te same). Wysoki pressing ×1,25, niski ×0,85, szybkie tempo ×1,15, wolne ×0,88. Zawodnicy komputera mają 85% celu. Wizytówka gracza wysyła Kondycję jako dziesiątą umiejętność; bez niej liczy się 85%.
- Zmęczenie działa na linie drużyny, rozegranie, straty, pojedynki, celność i wykończenie. Zmiany nie dają już stałego +1%, za to rezerwowy wchodzi świeży. Komputer zmienia tylko wtedy, gdy to się opłaca. Najwyżej pięć zmian na drużynę (kontuzje osobno). Właściciel może wpuścić zawodnika komputera z ławki na jego pozycję (`mlive`, `in` ujemne = numer z protokołu + 1).
- Pomiar: pełna Kondycja kontra żadna u gracza 5 razy mocniejszego od kolegów: POM +0,09 gola na mecz, NAP +0,07, OBR +0,07, BR około 0.
- Pogromy: prowadzący strzela z mnożnikiem 0,62 / 0,28 / 0,14 / 0,08 / 0,05 przy 2 / 3 / 4 / 5 / 6+ golach przewagi, a przewaga linii ponad 1,25 rośnie z potęgą 0,12. Mecze gracz–komputer: 3,65 → 3,2 gola, różnica 4+ goli 28% → 18%, faworyt wygrywa 95% jak wcześniej. Komputer–komputer 2,6 gola, 18% remisów.
- Karne w pucharze: `match_pens` po ostatnim gwizdku, `pen` i `pt` w zapisie meczu, strzał co 8 sekund, mecz kończy się po serii.

## 2026-12-24 Kluby komputera, rynek i rozwój kadry: przegląd (CORE_V 57)
- Symulacja 24 sezonów (400 powtórzeń): kluby komputera nie odskakują. Najmocniejszy ma mnożnik średnio 1,21–1,24, sufit 1,40 prawie nigdy nie jest osiągany, z pierwszej czwórki po 12 sezonach zostają średnio 2,6 kluby.
- Szansa na pierwsze miejsce w sile: lider ligi wśród graczy wyprzedza najmocniejszy klub komputera przy udziale kolegów 38–43% (zależnie od zgrania). Aktywny właściciel dochodzi tam w około 1–2 tygodnie, spokojny w 2–3, a kto nic nie robi w klubie, zostaje w tyle przez około 3 miesiące. Po pełnej rozbudowie lider jest około 1,9 raza mocniejszy od komputera, wtedy rywalami są już inni gracze.
- Naprawione: przy potencjale właściciela poniżej 733 trening kadry i ośrodek treningowy kosztowały, a nie podnosiły siły (`aiQ` brało większą z dwóch liczb: 220 albo potencjał × udział). Teraz rozwój mnoży podstawę max(220, 30% potencjału). Drabina ligi się przez to nie podnosi, bo liczy się z samego potencjału.
- Rynek sprawdzony w bazie z wycofaniem na trzech klubach: zakup, blokady (za słaby klub, zawodnik słabszy od obecnych), sprzedaż ze zwrotem połowy. Granit Zalesie 191 → 215 po Rezerwowym; Unia Kalinowo 703 → 704 / 710 / 725 po Ligowcu, Solidnym, Czołowym.

## 2026-12-24 Pierwsze kroki nowego gracza (CORE_V 58)
- Analiza rankingu (35 kont bez administracji): 18 nie doszło do 100 um, w tym 3 nie zrobiły żadnego treningu; większość z nich wyszła po najwyżej 10 minutach, często z pełną kolejką. Kolejna grupa odpadła między 100 a 250 um, gdy skończyła się energia. Regularnie gra 5 osób i wszystkie mają klub.
- `FS` w core: sześć kroków (pierwszy trening, 50 um, 100 um, klub, trening kadry, 250 um), nagrody łącznie +130 energii, 400 stawek do budżetu klubu (zawodnik cudzego klubu dostaje 100 stawek na konto) i 3 losowania. Akcja `fsClaim` odbiera wszystkie gotowe kroki naraz. `S.fs` to numer kroku; konta z co najmniej 300 um mają listę zakończoną.
- Do 100 um trening trwa 15 zamiast 60 sekund (`FAST_UM`, `FAST_K`). Symulacja: klub po 2–3 minutach, 250 um po około 15 minutach, energia kończy się przy około 280–300 um.
- `fsBar` w `render()`: pasek nad każdą zakładką. Gdy energia się skończy, mówi, kiedy wróci. Nowy gracz widzi trzy dymki (`TUTN`), pełny samouczek zostaje w Ustawieniach konta.

## 2026-12-24 Karty klubowe od nowa (CORE_V 59)
- Wcześniej losowanie za 20 stawek oddawało najwyżej około 12 i wszystkie karty miały tę samą szansę.
- Rzadkości (`KRAR`): w lidze 5 zwykłych, 3 rzadkie, 1 epicka, 1 legendarna. Szanse `KRW` 70 / 22 / 6,5 / 1,5%, gwarancja rzadkiej co `KPITY`=15 (`K.kp`). Losowania: 2 za wygraną, 1 za remis; kupno 15 stawek, 5 dziennie.
- Kolekcje `KSETS` (20: zwykłe, rzadkie i cała liga po 6, epickie, legendarne), każda raz w sezonie kart (`K.kx`). Powtórki za materiały: 4 / 12 / 45 / 150 (`kcRecycle`, akcja `kcrec`, ostatnia sztuka zostaje).
- Symulacja 90 dni: przy 5 kupionych dziennie dodatkowe losowanie oddaje około 17 stawek za 15, udział kadry rośnie o około 3 punkty procentowe po 6 sezonach (limit 6 bez zmian).
- Grafiki właściciela w `img/kk`: `rN` ramki z wyciętym oknem, `tN` tła lig, `hNR` herby (1–60 jak `KCARDS.no`); `s` na końcu to mała wersja. Karta to trzy obrazy i teksty (`kkCard`, klasy `.qk*`).

## Boisko w składzie (24.12.2026)
- Murawa z grafiki właściciela: `img/murawa.webp` (skład) i `img/murawa-pion.webp` (tworzenie piłkarza). Linie rysuje `pitchLn()` w proporcjach 105 × 68 m, bez spłaszczania.
- Zamiast kółek koszulki `img/mecz/k-*.webp` (biała – pole, czarna – bramkarz, złota – Ty) zrobione z szarej koszulki ze sprzętu. Podmiana grafiki = te same nazwy plików + `?v=` w CSS.

## Karty legend z rysowanymi piłkarzami (24.12.2026)
- `img/legendy/N.webp` (duża karta) i `Ns.webp` (galeria), N = numer karty. Grafiki od właściciela, wymyślone postacie, białe koszulki pokolorowane na barwy krajów. Rysuje je `kcFig()`.
- Od 26.12.2026 nazwiska są całkiem wymyślone (decyzja właściciela, powody prawne); wcześniej były przeróbkami prawdziwych. Liczby występów i goli są wymyślone i służą tylko do wyświetlania, więc serwer nie wymagał zmiany.
- Od 25.12 portrety z drugiej paczki (różne pozy i kroje koszulek). Podmiana portretów = zwiększyć `?v=` w `kcFig()`.

## Ikony budynków i materiałów (24.12.2026)
- `img/klub/`: `st` stadion, `a–g` budynki w kolejności `BLD`, `mc mm ms md` cegły, cement, stal, drewno. Wpina je `kico()` w `BLD_ICO` i `MAT_ICO`.

## Trofea (24.12.2026)
- `img/puchary/`: `liga`, `kraj`, `mistrzow`, `europejski` (400 px) i małe `-m` (120 px). Gablota w Karierze (`trCase`), nagłówki pucharów, nagrody ligi, tytuły w profilu klubu, zadania „Mistrz ligi” i „Zdobywca pucharów”.
- Puchar Mistrzów nie ma kuli z gwiazd (za bardzo przypominała znak prawdziwych rozgrywek), sama czara ze szmaragdami.

## Ikony trików (24.12.2026)
- `img/triki/<id>.webp`: komplet 14 ikon (grafiki od właściciela), id takie jak w `TRICKS`.

## Trofea i medale z krajem (25.12.2026, rdzeń 60)
- `S.hon = {t:{lPL:2,...}, m:{l1PL:1,...}}`: `t` trofea klubu, `m` medale zawodnika. Klucz: rozgrywki (`l` liga, `k` puchar kraju, `m` Puchar Mistrzów, `e` Puchar Europejski), w medalach miejsce, na końcu kraj (tylko liga i puchar kraju). Zapisuje `honAdd()`.
- Liga: medal za miejsca 1–3 od `MED_MIN` = 5 meczów w sezonie, z pola `sez`. Puchary: miejsca 1–2 z pola `fin` = `{c,pl,lg,ok}`, które dla finału pucharu kraju wysyła `match_reward`; `ok` = zawodnik zagrał w tej edycji choć raz.
- Puchary europejskie: serwer ma po finale wysłać obu drużynom `fin` z `c` = `m` albo `e`. Reszta (gablota, profil, obrazki) już działa.
- `hon` jest w wizytówce (`pubCard`), więc widać go w profilach innych graczy. Obrazki: `img/medale/{l1,l2,l3,k1,k2,m1,m2,e1,e2}.webp`.

## Nagrody za rozgrywki (25.12.2026, rdzeń 61)
- Jedno źródło kwot: `public.prize(rozgrywki, etap)` w bazie i te same liczby w `PRZ` w `core.js` (do pokazania na stronie). Format: [stawki dla gracza, stawki do budżetu klubu, talent, losowania]. Zmieniać w obu miejscach naraz.
- Zasada: premię gracza dostaje właściciel i drugi gracz, każdy pełną, według własnej stawki. Premia klubu (`kb` w nagrodzie) idzie do budżetu właściciela, raz na klub.
- Ranga (razem dla zwycięzcy: gracz / klub / talent): Puchar Mistrzów 1760 / 4300 / 74, liga z meczami 1478 / 1800 / 87, Puchar Europejski 1050 / 1620 / 49, puchar kraju 600 / 1010 / 25. Środek tabeli zbiera około 560 stawek na sezon (12% dnia pracy dziennie), mistrz 1478 (33%), trzy tytuły naraz 3838 (85%). Dzień pracy = około 300 stawek.
- 26.12.2026 (rdzeń 70, migracja 54): talent i losowania za ligę i puchary około dwa razy wyższe, bo mistrz ligi dostawał tyle, co 1. miejsce w Topie tygodnia, a aktywny gracz zbiera około 100 talentu dziennie. Euro bez zmian. Sam awans do pucharów europejskich płaci też zawodnikowi (`in`). Limity w `inboxApply`: 100 talentu i 25 losowań na jedną nagrodę; przy większych premiach najpierw podnieść limit i wdrożyć serwer, potem bazę.
- Koniec sezonu: pełna premia od `PRZ_FULL` = 15 kolejek w klubie, za krótszy czas proporcjonalnie, żeby nie opłacało się przejmować klubu albo dołączać na ostatnią kolejkę.
- Puchary europejskie: serwer ma brać kwoty z `public.prize('m'|'e', 'in','w','d','x','r1'..'r4','f')` i wysyłać `w`, `pot`, `los`, a właścicielowi także `kb`.

## Ekran meczu (25.12.2026)
- Kolejność w `lgMatchPage`: tablica wyniku z osią czasu (`mTime`), boisko na żywo (`mPitch`), karne, decyzje, relacja, statystyki, składy z mapą piłki (`zonesSvg`).
- Boisko rysuje przebieg z `mStory`: `trk[m]={w:[[czas,strona,zawodnik,opis]],z,on,off}` i `txt[m]`. To tylko obraz, wynik i zdarzenia dalej liczy rdzeń. `mpFrame(M,T)` zwraca pozycje 22 zawodników i piłki dla czasu T, `mpTick` rysuje klatkę.
- Zawodnik przy piłce: średnia ważona wszystkich bliskich zdarzeń, żeby nikt nie przeskakiwał po boisku. Test ruchu: największy krok na 1/300 minuty ma być poniżej 2 m.
- Zdarzenia z relacji na boisku: `co` rożny, `fk` wolny (drużyny ustawiają się w polu karnym), `pk` karny (pole karne puste), `wg` skrzydło, `hd` wybicie głową, `P`/`R` słupek i odbicie, `ko` wznowienie. `trk[m].b` to ikony nad zawodnikami (gwizdek, kartki, spalony, apteczka, zmiana, rękawice, słupek). Podgląd wszystkich: `me8_ui.py`.
- Płynność (`me9_ui.py` mierzy przyspieszenia i klatki, także przy procesorze zwolnionym 6 razy): boisko dostaje ścieżkę także następnej minuty (`nxt`), cele liczone są 0,032 minuty naprzód i filtrowane, `M.ck2` to zegar bez skoków. W trakcie meczu `mPatch` podmienia tylko zmienione kafle zamiast rysować całą stronę. Bez cieni `filter` na koszulkach.
- **Zegar:** relacja minuty m trwa na zegarze meczu od m do m+1, a czas boiska dla tej minuty to m−1 do m, więc na żywo T = (teraz − start) / TK − 1. Poprawione 25.12 po zgłoszeniu właściciela (boisko szło minutę przed relacją).
- Ruch: `mpFrame` podaje tylko cele, a `mpDamp` prowadzi do nich koszulki z rozpędem i hamowaniem (17 m/s, przy akcji 34 m/s). Piłka nie ma własnej ścieżki na ekranie: przy zawodniku stoi zawsze przy jego nodze, a podanie leci do miejsca, w którym odbiorca naprawdę jest (`mpPos`). Zawodnicy bez piłki odsuwają się od siebie. Pomiar: `me7_ui.py`.
- Pojedynki: `trk[m].w` z opisem `tk` (odbiór) i `trk[m].f` (faul: czas, kto, na kim) dają listę `MP.du`. Odbierający dobiega i robi wejście, piłka odskakuje, a stracony zawodnik się chwieje; faulowany pada na chwilę. Podanie startuje szybko i zwalnia, czas lotu zależy od odległości.
- `mpKeep`: po `render()` zostaje ten sam element boiska, inaczej koszulki i piłka znikają przy każdym odświeżeniu. Zmiany w meczu testować na meczu, który biegnie (`me5_ui.py`: 75 s, piłka ma być w każdej klatce, minuta podpisu = minuta relacji, piłkę ma zawodnik z tekstu), a nie tylko na zakończonym.
- Po meczu „Obejrzyj skrót” (`mpRep`, `mpKey`): minuty ze strzałem, golem, karnym albo czerwoną kartką, 4,6 s na minutę.
- Układ od 1100 px: boisko i obok statystyki, niżej „Zmiany i taktyka” i obok relacja, na dole składy z mapą piłki (układ wybrany przez właściciela). Zmiany: (`mlBoard`, wygląd jak Skład i taktyka w Klubie: klik w zawodnika, klik w rezerwowego, „Zrób zmianę”). Bez prawa do zmian drugi rząd to relacja i składy. Na telefonie kafle idą jeden pod drugim. `mctKeep` zostawia kafel przy odświeżaniu, żeby klik nie przepadł. Reguły zmian liczy serwer (`mlive`).
- Gospodarze zawsze na biało, goście na niebiesko, bramkarze czarny i pomarańczowy, Twój zawodnik złoty (`img/mecz/k-*.webp`, te same koszulki są w Składzie). Ikony zdarzeń i tła: `img/mecz/`.

## Taktyka: odpowiedź na rywala (25.12.2026)
- Pomiar przed zmianą (równe drużyny, 440 meczów na wariant): żadne ustawienie nie dawało nic, 1,25–1,40 pkt, bez zmian 1,40. Powód: taktyka zmieniała tylko siłę linii, a plusy i minusy się znosiły.
- `public.tx_edge` (plik `2026-12-25_45_…`) mnoży jakość akcji w `match_sim`; suma od −0,3 do +0,3, co zyskuje jedna strona, traci druga. Siła efektu maleje, gdy drużyny różnią się siłą o więcej niż 8%.
- Po zmianie: jedna trafna odpowiedź 1,63 pkt, dwie 1,71, trzy 1,83; zmiana w 30. minucie podnosi wygrane z 32% do 46%; drużyna słabsza o 20%: 0,73 → 0,88.
- Te same liczby w `txEdge` (`ui.js`) służą tylko do oceny słownej w kaflu meczu, opisy ustawień w `TXH`. Zmieniać w obu miejscach naraz, razem z poradnikiem.
- `mlTac`: wszystkie pięć ustawień w meczu, wysyłane razem jako jedna zmiana (`tx` dla każdego ustawienia, potem `mlive`). Klub komputera nie dobiera kontry pod gracza; gdyby właściciele wygrywali za łatwo, to jest pierwsze miejsce do poprawy.
- Tablica składu (Klub i zmiany w meczu): na koszulce numer, pod nią ciemna plakietka `.plt` z potencjałem albo siłami (`plN`: od miliona w mln). Na samej koszulce mieszczą się najwyżej trzy cyfry (zgłoszenie gracza 25.12).

## Makieta ośrodka klubu (25.12.2026)
- Klub → Budynki klubowe: mapa miasta 2800×1700 (jednostki sceny), ulice na skos 2:1, stadion na dużym placu w środku, siedem działek klubu dookoła. Mapę się ciągnie (myszka, palec), przybliża przyciskami albo dwoma palcami. Widok: `osrX` {z, x, y}, `osrView`, `osrPos`.
- `teren.webp` jest zapisany 1,5× większy (4200×2550), telefony dostają `teren-m.webp` (2800×1700). Po podmianie podbić `?v=`.
- Obrazki `img/osrodek/<budynek><poziom>.webp?v=` są już wyostrzone, z cieniem i w rozmiarze na mapie (też 1,5×). Każdy poziom stadionu ma osobno wyprostowany kąt boiska, żeby linie szły równo z krawężnikami. `OSRS`: rozmiar i środek podstawy, `OSR`: środek i rozmiar działki.
- Dookoła stadionu jeździ 10 aut (`osrAuta`, arkusz `auta.webp`: 6 typów × 4 kierunki). Pozycja wynika z zegara.
- Ostrość i boiska (28 grudnia): `img/osrodek/hd/` to te same obrazki 3× (nazwy jak w `osrodek/`), dociągane przez `osrHd()` dopiero przy przybliżeniu; brak pliku = zostaje zwykły. Po zmianie obrazka zawsze zapisać obie wersje o tych samych proporcjach. Boiska na stadionie, w ośrodku i akademii mają jedną siatkę linii (narożniki + wymiary pól), dwie identyczne bramki otwarte do gry i maszty: przy tylnej linii widać światła, przy przedniej plecy. Linie są równoległe do krawędzi trawy, a pasy koszenia rysowane równo (stadion, ośrodek 2–8 i akademia 8: 12, ośrodek 9–10: 10, małe boiska akademii: 8), ze środkiem boiska na granicy pasów. Niskie poziomy budynków są pomniejszone tylko w `OSRS` (np. stragan 0,6), pliki bez zmian.
- Klik w budynek otwiera okno: co daje, koszt, materiały, czas, pasek poziomów. W profilu innego klubu (Stadion) ta sama mapa tylko do oglądania.
- Budowa: stadion ma `budowa.webp`, zwykłe budynki `plac.webp` (grafika właściciela, `OSRP`, skrypt `teren/plac.py`).

## Budynki klubowe: przegląd (25.12.2026, CORE_V 62)
- Symulacja 2 mecze dziennie, 45% wygranych, bez wpłat własnych: stadion 3 po dwóch tygodniach, 6 po dwóch miesiącach, 13 po czterech, komplet po około 230 dniach. Zwrot stadionu z samych biletów od 3 dni (poziom 2) do około 200 dni (poziom 15), przy pełnych trybunach.
- Marketing: +25% → +10% za poziom. Przyrost kibiców jest procentowy, więc przy +25% już trzeci poziom zapełniał każdy stadion i poziomy 4–10 nic nie dawały. Sam czas do kompletu prawie się nie zmienił (224 → 230 dni).
- Centrum odnowy: mnożnik kosztu 2 → 1,25. Dwa mecze ligi dziennie zabierają 16% formy, tyle samo wraca bez budynku; centrum przydaje się dopiero przy pucharze i sparingach.
- Ośrodek i akademia: +1,2 punktu rozwoju drużyny za poziom, czyli około +4% siły zawodników komputera (podstawa to 30%). Opis pokazuje teraz obie liczby.

## Nagrody indywidualne ligi (25.12.2026, CORE_V 63)
- Cztery klasyfikacje: gole (`g`), asysty (`a`), odbiory (`i`, w statystykach `iv`), czyste konta (`c`, w statystykach `cs`, bramkarz drużyny bez straconego gola). **Każda klasyfikacja jest dla jednej pozycji:** gole NAP, asysty POM, odbiory OBR, czyste konta BR (pozycja z chwili meczu; u komputera miejsce w ustawieniu, u rezerwowego pozycja z ławki). Filtr siedzi w `public.league_stats` (migracja 48), a w interfejsie w `INDK[…][3]`; gablota pokazuje medale tylko swojej pozycji i ewentualnie zdobyte wcześniej na innej. Pierwsza trójka w każdej lidze, przy równej liczbie miejsce wspólne. Zawodnicy komputera zajmują miejsca, ale nic nie dostają.
- Wypłata: `public.league_awards(sezon)` wołana w `league_tick` przed `honours_save`, wpis w `rewards` z polem `ind` = `{c,pl,lg}`. Kwoty `public.prize('s','p1'..'p3')` = `PRZ.s`: [150,0,8,2], [100,0,5,1], [60,0,3,1].
- Medale w `S.hon.m` pod kluczami `g1PL` itd., bez dokładania trofeum klubu. Obrazki `img/medale/{g,a,i,c}{1,2,3}.webp` z arkusza właściciela.

## Święta w Jedenastce (25.12.2026 – 6.01.2027, CORE_V 64)
- Trzy zadania dziennie (`xmTasks`), postęp z liczników dnia `S.day`; akcje serwera `xmt` (gwiazdka i +20 energii, komplet daje paczkę dnia `xmPak`) i `xmg` (prezenty za 5, 12, 20, 28 i 36 gwiazdek, `XM_G`). Stan w `S.xm` = {st,d,c,g,k}. Po 6 stycznia wszystko znika samo (`xmDay()` = -1).
- Ekonomia: kto zrobi całość, dostanie około 640 stawek w euro (16% zarobku z samej pracy przez 13 dni), 15 losowań, 77 talentu i 60 energii dziennie. Pierwsza wersja (19 losowań) była za hojna.
- Interfejs: pozycja Święta w menu (`#swieta`, zakładka kalendarza), pasek w Postaci, okno raz dziennie (`xmPop`, `jd-xm`). Kod można usunąć po 6 stycznia.

## Przegląd nagród i kalendarza (25.12.2026, CORE_V 65)
- `WEEK`: doszły wtorek (`duel`, `duelPrize` ×1,5) i czwartek (`pen`, `penPrize` ×2). `rewEur` 50 → 80 stawek, bo euro było najsłabszym wyborem za 400 energii. `LOGIN` dzień 5: 10 talentu zamiast 5.
- Zadania `odb` (odbiory) i `obr` (obrony), bo zadania za gole i asysty nie miały odpowiednika dla obrońcy i bramkarza.
- Kalendarz: `calMatches` pokazuje mecze klubu z terminarza ligi, `calXm` świąteczne paczki. Boczne menu dopasowuje wysokość pozycji do ekranu.

## Start ligi: odporność i wydajność (25.12.2026, migracja 49)
- `sim_safe`: błąd w jednym meczu nie zatrzymuje kolejki (trzy próby, potem sami zawodnicy komputera). Nagrody i kartki każdego meczu w osobnym bloku.
- `league_info` rozgrywa mecze tylko, gdy `tick_due()`, i nie czeka na blokadę. Szczegóły meczów zakończonych ponad 40 minut temu zastępuje znacznik `[1, karne, karne]` (`match_pub_l`); strona pobiera je po otwarciu (`livematch`, `mdFetch`, `MDC`).
- W funkcji `game` `live` i `livematch` są w `API_READ`: oglądanie na żywo nie odświeża całej ligi.
- Próba generalna z cofnięciem: 8 kolejek, puchar, koniec sezonu, terminarz sezonu 2 bez błędów; kolejka 48 meczów liczy się około 2,5 s.

## Klub poza ligą (migracja 50, 25.12.2026)
- `clubs.lg` może być puste: taki klub (id od 1001) nie ma tabeli, terminarza, pucharu ani rynku transferowego. Ma budynki, skład i sparingi.
- W stronie: `LGX` = klub bez ligi, `LG.mine` jest wtedy puste, a skład i siła pochodzą z danych sparingów (`SP.tm`, `SP.s`).

## Mecz na żywo: poprawki ruchu (25.12.2026, ui.js v362)
- Pomiar silnika przed startem ligi: 2,9 gola i 18 strzałów na mecz; przewaga siły 1,5× i więcej to ok. 93–97% wygranych, przy zbliżonych drużynach ok. 23% remisów. Silnik bez zmian.
- `mpBuild(trk,D,txt)`: w spokojnych minutach dochodzi wymiana z najbliższym partnerem albo dłuższe prowadzenie piłki (gdy mówi o nim relacja).
- Po golu ok. 1 s radości, potem plansza z wynikiem do wznowienia gry; kartka po faulu przed stałym fragmentem o czasie `trk[m].rt`.
- `BOTN`: 72 nazwiska na ligę, dwa kluby mają najwyżej 5 wspólnych; przy powtórce na koszulce jest inicjał. `LGNM` zostaje dla `sgName` (podpisani zawodnicy).
- Test: `lvm_ui.py` (20 meczów: podpis, wyjścia poza boisko, zgodność relacji z piłką), `lv_ui.py` (klatki scen).
- Rzut wolny bezpośredni: `['f', q, 2]`, potem `m/s/g` z rodzajem 4 albo `i` (mur). Dobitka: `s` i w tej samej minucie `m/s/g` z rodzajem 5. Migracja 51. Goli tyle samo co wcześniej (2,85 na mecz).
- `mRate(D,mn,fin)`: oceny 1–10 i zawodnik meczu, liczone w przeglądarce z zapisu meczu. Test `oc_ui.py`; `zg_ui.py` porównuje każde dotknięcie piłki z relacją.

## Czat w pokojach (25.12.2026, migracja 52)
- Pokoje `CHROOM`: Ogólny, Kluby, Mecze, Pomoc (`chat.room`). Kropka = nowe wpisy innych (`jd-chs` w przeglądarce), ostatni pokój w `jd-chr`. Przerwa 15 s jest wspólna dla wszystkich pokoi. Test `chr_ui.py`.

## Szatnia (25.12.2026)
- Tło za manekinem to grafika właściciela `img/sprzet/szatnia.webp` (`lockerBg`, `.szbg`), kwadrat przycinany po bokach; na szerokim polu (tablet) ma szerokość 124% wysokości i gaśnie na boki. W profilu gracza (`gvon`) przesunięte razem z manekinem. Test `szb_ui.py`, `gv_ui.py`.
- Czeka: 96 herbów klubów komputera (6 arkuszy po 16, tekst dla ligi polskiej podany właścicielowi 25.12).

## Serwer: porządek w zapytaniach (25.12.2026, migracja 53, funkcja `game` v71)
- `game` odpowiada tylko stronie gry (`SITES`), czyta treść kawałkami do 100 kB i po 40 odmowach z rzędu odcina konto na 10 minut. Po zmianie domeny dopisać ją do `SITES`.
- `has_link` to wspólny filtr linków (czat, wiadomości). `guard_tick` (co 10 minut) i `guard_note` piszą do administratora przez pocztę w grze.
- Gra nie działa wstawiona w ramkę na innej stronie.

## Karty legend: nowe szablony (25.12.2026)
k0–k3 nowe (750×1050 i 300×420, `?v=2`), wspólny motyw: ten sam stadion nocą. Układ pól taki sam we wszystkich. Rozmiar nazwiska: `--kn` liczone w `kCard`. Przy podmianie grafiki podnieść `?v=`.

## Laboratorium formy (25.12.2026, dla wszystkich)
- Pierwszy kafel w Mieście. Wyłącznik: `labOn()` w core.js (sprawdza go też serwer).
- Codziennie 8 ćwiczeń z nazwy gracza i daty (`labDay`), gracz wybiera 5 i kolejność. Zasady w `labCalc`: limit zmęczenia 50, szybkość po sile +30%, powtórka rodzaju −30%, odnowa −40, warunek dnia `LAB_W`. Najlepszy plan liczy `labBest` (6720 układów).
- Symulacja 1500 dni: losowy plan ma medianę 72% najlepszego i 90% osiąga w 4% dni; branie najmocniejszych ćwiczeń od góry nigdy nie daje 90%. Budżet dnia 32–72 punkty kosztu.
- Nagroda w zwykłych treningach: 3 za 100%, 2,5 za 90%, 1,5 za 80%, 0,5 za 70% i mniej, a pomiędzy rośnie równo (`labMul`, od 26.12.2026; wcześniej progi, przez które 88% dawało tyle samo co 80%); 5 dni od 90% z rzędu daje losowanie karty.
- Cena: punkt kosztu to 15% stawki (`labEur`). Symulacja 180 dni najbardziej aktywnego gracza (po kilka przebiegów): przy pełnej stawce idealne plany dawały około 11% um mniej niż gra bez trybu, bo euro lepiej pracuje u trenera; przy 15% po 90 dniach idealne plany dają około +6%, losowe około +1,5%, po 180 dniach obie grupy około +2–3%, czyli w granicach rozrzutu.
- Wyjaśnienie trybu: przykład krok po kroku (`LAB_EX`, `labExView`, pokazany raz, znacznik `jd-lab`), zasady w obrazkach (`labRules`), zdanie pod planem (`labHint`). Klasy stylów trybu zaczynają się od `lb`/`lab`; `lbf` i `lbs` należą do zakładek i nie wolno ich używać gdzie indziej. Przed publikacją nowego ekranu puścić `tabs_ui.py`.

## Nagrody bez klikania (26.12.2026)
- `autoGive()` w `advance()` odbiera Pierwsze kroki i gwiazdki świąteczne. Powód: 7 graczy miało gotowy pierwszy krok i nie odebrało nagrody (28 dalszych kont nie wróciło od czasu dodania listy, więc jej nie widziało), a pierwszego dnia świąt czekało 14 nieodebranych gwiazdek. Komunikat łączy się z komunikatem akcji (`outToasts`).

## Klub: zakładki i Historia (26.12.2026)
- Klub: Przegląd, Historia, Zarząd, Prośby, Karty klubowe. Drużyna: Skład, Rozwój, Rynek, Sparingi. Stadion i finanse bez zmian.
- `clHistV` korzysta z danych, które strona już ma (tytuły z `clubinfo`, terminarz, Kariera). Do zrobienia: grupa „Wspólnie” z zadaniami klubu (nagrody do policzenia) i czatem członków.

## Profil klubu: jedenastka w tarczach (26.12.2026)
- `xiBoard` (boisko, klasa `xit`), `xiSide` (porównanie, mecze między klubami, sparing). Twarze zawodników komputera to `faceSvg`; właściciel może dosłać arkusz portretów. Te same tarcze można dać w Składzie zamiast koszulek.

## Medale i puchary w barwach krajów (26.12.2026)
- `img/medale/{medal}-{kraj}.webp` i `img/puchary/{liga,kraj}-{kraj}(-m).webp` powstają z grafik właściciela skryptem `flagi.py` (wstążka w barwach kraju, tarcza z flagą na pucharze). Kraj podaje drugi albo trzeci argument `mdI`/`trI`; w gablocie jest to kraj, w którym gracz zdobył najwięcej takich trofeów, a przy kilku krajach flagi są też pod spodem. Puchary europejskie bez zmian.
- Nowa grafika medalu albo pucharu: podmienić plik bez kraju i puścić skrypt od nowa.

## Ikona strony (26.12.2026)
- Grafika właściciela (biała 11 na zieleni). Ze źródła powstają `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` i `img/ikona-*.png` (skrypt `favicon.py`), a `manifest.webmanifest` podaje ikonę telefonom. Po podmianie podbić `?v=` w `index.html` i `strony.py`.

## Zakładki przed zalogowaniem (26.12.2026)
- O grze (kafle z obrazkami i rozwijanymi szczegółami), Aktualności (`newsList`: najnowszy duży, reszta po dniach, `newsN`), Ranking (`rankPub`: Zawodnicy, Strzelcy, Ligi oraz ostatnie mecze), Poradnik (6 kroków, kolejne 6 w rozwinięciu, 8 kafli do podstron). Klasy zaczynają się od `og`, `n`, `rk`, `stp`, `gd`, `pod`, `lres`, `ltbs`.
- Obrazek wpisu w aktualnościach dobiera `newsPic` po słowach z tytułu (`NPIC`); `img` w `news.json` działa tylko dla `nowe-menu`, `rozgrywki-ligowe`, `wspolny-klub`.
- Dane ligi dla niezalogowanych: `public.public_league()` w `public_stats_cache.body.lig` = {n, last, sc, tb}; liczy się tylko po zakończonym meczu (40 ms). Migracja 55. Strona główna pokazuje „Ostatnie mecze ligi”.

## Rozegraj akcję (26.12.2026, CORE_V 71)
- Pierwszy kafel w Mieście (`akcja`), przed Laboratorium. Pomysł po odrzuceniu quizu (odpowiedzi z Google) i oceniania spalonych (zbyt banalne). Pięć ataków dziennie (`AK_N`), trzy zagrania i strzał (`AK_ST`). Ustawienie, przesunięcia obrony i losowanie robi serwer (`akcja` w core.js), stan akcji w `S.akA`, dzień w `S.day.ak` = {n,g,e,t,r}, suma w `S.ak` = {n,g,c}.
- Szanse: `akPass`, `akDrb`, `akXg`. Symulacja 6000 akcji na strategię (`build/akcja/ak.js`, `tune.sh`): na oślep 9% goli, od razu strzał 12%, najpewniejsze podania 11%, jeden ruch naprzód 26%, dwa ruchy 30%; mocny piłkarz do 35%. Umiejętności Podania, Szybkość i Strzały działają logarytmicznie, najwyżej kilka punktów procentowych.
- CORE_V 72: szanse ukryte przed zagraniem (na przyciskach są odległości, procent widać dopiero po zagraniu), szersze losowanie ustawienia i dwóch kolegów ściśle krytych. Symulacja `build/akcja/roz2.js`: gra na oko (błąd oceny 10-20 punktów) 22-29% goli, najlepszy stały schemat 17%, na oślep 9%.
- Nagrody (CORE_V 73, podniesione, bo tryb jest trudniejszy od karnych): gol 12 stawek i 4 talentu, celny strzał 3 stawki, drugi gol w dniu 1 losowanie, trzeci 2 losowania (`AK_E`, `AK_EO`, `AK_T`, `AK_W`). Pół roku gracza, który robi wszystko (`build/eco_now.mjs`, AK=1): 1,0 mln um zamiast 0,88 mln, zgodnie z celem 1 mln w 6 miesięcy. Kolejnych nagród już nie dokładać bez ponownego liczenia. Wersję w stopce (index.html) i `VER` zmieniać razem.
- Obraz: `akView`, rzut `akP`, animacja `akAt`/`akPut`. Grafiki właściciela: `img/mecz/akcja.webp` (linie są namalowane w obrazie skryptem `build/akcja/linie.py`, w tym samym rzucie co `akP`; po zmianie rzutu trzeba je namalować od nowa) i `img/mecz/ak-*.webp` (arkusz sześciu postaci, skrypt `akcja/tnij.py`).

## Rzuty karne: nowa scena (26.12.2026, tylko ui.js)
- Zasady w core.js bez zmian. `penView` rysuje scenę 1000x550, `penPose` ustawia bramkarza, `penBall` piłkę, `penPut` rusza wszystkim co klatkę, a pola strzału to przyciski HTML `.psz` nad obrazem. Na telefonie kadr jest węższy (`PVB`).
- Grafiki właściciela: tło `img/mecz/karne.webp` (skrypt `build/karne/tlo.py` naprawia siatkę i przycina), pozy bramkarza `img/mecz/br-1..6.webp` (`build/karne/tnij.py`): gotowy, rzut nisko, rzut wysoko, wyskok, blok na kolanach, zrezygnowany. Rzuty w lewo to odbicie.
- Komunikat o wyniku i zarobek pojawiają się dopiero, gdy piłka doleci (karne i Rozegraj akcję). Podgląd klatek: `build/pen_ui.py`.

## Strona główna: aktualizacja (26.12.2026)
- Wszystkie zrzuty gry zrobione od nowa skryptem `build/gal7.py` (bez świątecznego menu, żeby nie zestarzały się po 6 stycznia; tło zimowe zostało). Nowe ekrany w „Zobacz grę”: `akcja`, `karne`; w galerii też `lab`. Po podmianie podnieść `?v=` w `showHtml` i `galHtml` (teraz 7).
- Sekcja „Codzienne wyzwania” (`.lday`, `.ldg`): `img/start/il-akcja.webp`, `il-karne.webp`, `il-lab.webp`, wycięte ze zrzutów.
- W ekranie powitalnym napis „Sezon 1 trwa” znika sam 9 stycznia 2027 o 21:30. Przed sezonem 2 dodać nowy.

## Opinie graczy (26.12.2026, migracja 57)
- Okno „Jak podoba Ci się gra?” (ocena 1-5 i pole na pomysły do 500 znaków) wyskakuje raz od 200 um (`fbCheck`, `fbShow`), nie w trakcie trybów w Mieście ani meczu. Potem można pisać z linku „Opinia” w stopce, najwyżej 3 razy na dobę.
- Tabela `feedback`, funkcje `feedback_state`, `feedback_send`, `feedback_list` (lista tylko dla kont z `admins`). Administrator czyta w Czacie, panel „Opinie graczy”. Usunięcie konta kasuje opinie, a „Pobierz moje dane” je zawiera.

## Przegląd prawny (26.12.2026, regulamin v7, migracja 58)
- To nie jest porada prawna; przed pełną wersją regulamin powinien przeczytać prawnik.
- Zrobione: odstąpienie w 14 dni, zgłaszanie treści (linki „Zgłoś” w profilu gracza i klubu, trafiają do „Opinie graczy”), automatyczne uzasadnienie przy usunięciu wpisu i wyciszeniu, punkt kontaktowy, droga reklamacji, brak powiązań z prawdziwymi klubami i piłkarzami, opinie i ankiety w polityce prywatności.
- Zostaje dla właściciela: dane usługodawcy w regulaminie i polityce (`ADMIN_NAME`, dziś puste). Nazwy klubów graczy zostają, reagujemy na zgłoszenie.

## Wczytywanie rozegranych meczów (26.12.2026)
- Błąd: przebieg pobierał się najwyżej raz na 8 s dla wszystkich meczów, więc drugi mecz otwarty zaraz po pierwszym zostawał na „Wczytuję przebieg meczu”, a gdy trwało inne zapytanie, gra wracała na listę. Teraz `mdFetch` pilnuje każdego meczu osobno (`MDW`), czeka na wolne łącze, próbuje dwa razy i pokazuje „Spróbuj ponownie”. To samo dla „Na żywo” (`lvFetch`). Test: `build/mdf_ui.py`.

## Rozegrane mecze: wejście z terminarza i profilu klubu (26.12.2026, migracje 59 i 60)
- Terminarz i „Ostatnie mecze” w profilu klubu są klikalne (`.go`, strzałka); sparing z profilu otwiera `spopen`. Powrót prowadzi do tego samego profilu i zakładki (`mFrom`, `mback`).
- `match_pub` nie ma już limitu 26 godzin: przebieg jest dostępny przez cały sezon. `match_pub_l` daje w terminarzu tylko znacznik `[1]`. Jeden mecz to około 10 KB, sezon ligowy około 7 MB przed kompresją; po kilku sezonach można czyścić `sim` starych sezonów w `retention_tick`. Test: `build/mgo_ui.py`.

## Nowa wersja u gracza z otwartą kartą (26.12.2026)
- Wcześniej otwarta gra nigdy nie dowiadywała się o publikacji. Teraz co 4 minuty i po powrocie do karty czyta `wersja.json` (`verCheck`). Gdy numer `ui` jest większy niż `?v=` jej `ui.js`, odświeża się sama po minucie bezczynności albo po powrocie do karty, a gdy gracz coś robi, pokazuje pasek „Jest nowa wersja gry”. Nie przerywa meczu, trybów w Mieście ani pisania.
- `wersja.json` pisze `build/wersja.py` z numeru w index.html (hak `.git/hooks/pre-commit`; po nowym klonie założyć go od nowa albo uruchomić skrypt przed zapisem). Zmiana samego core.js też wymaga podniesienia `ui.js?v=`. Test: `build/ver_ui.py`.

## Podpowiedź dla właściciela w meczu na żywo (26.12.2026)
- `mlTip`: pasek przy wyniku (na telefonie nad wynikiem) z liczbą pozostałych zmian taktyki i zawodników i przyciskiem do tablicy zmian. Kolejność podpowiedzi: taktyka pasuje rywalowi, zawodnik poniżej 75% sił w drugiej połowie, zwykłe przypomnienie. Znika na cztery minuty przed końcem i gdy nie ma już czego zmienić.
- Własny mecz z listy „Na żywo” otwiera się w widoku klubu (`lvOwn`), bo zwykła transmisja nie ma taktyki i zmian. W menu bocznym właściciel widzi „Prowadź mecz”. Test: `build/tip_ui.py`.

## Większe ramki zawodników (26.12.2026)
- Ramki w Składzie i w profilu klubu rosną razem z boiskiem (container query na `.board.xitb`, skala). `x4` = najwyżej czterech w linii, wtedy rosną bardziej. Test nachodzenia: `build/rm_ui.py`.
- Próba kart z grafiki właściciela (złota, niebieska, zielona, czerwona) odłożona: właściciel woli ramki. Pocięte pliki i zmiany leżą w `build/karta/`.

- Rzuty karne: strzelający ma 264 jednostki wysokości (stoi bliżej kamery niż bramkarz, 169), osobny ostrzejszy plik `img/mecz/karne-ja.webp`. Na telefonie kadr przesunięty w dół, żeby było widać buty.

## Wybór klubu dla nowych graczy (26.12.2026)
- Powód: 10 graczy stało na kroku „Weź klub”, wszyscy z polską flagą, a przycisk prowadził do ligi polskiej, w której nie ma już wolnych klubów (zostały tylko cztery najmocniejsze, których nie da się przejąć). Do przejęcia były wtedy 33 kluby: DE 11, IT 9, FR 8, ES 5.
- `cpkShow` (okno), `cpkCheck` (samo wyskakuje od 100 um bez klubu, „Później” na 6 godzin, nie wyskakuje przy wysłanej prośbie o dołączenie). Dane: funkcja `club_pick` (migracja 61): najbliższy mecz wolnego klubu z trzech różnych lig, najpierw liga kraju gracza. Test: `build/cpk_ui.py`.
- Do sprawdzenia: ilu z tych 10 wzięło klub po zmianie.

## Rozegraj akcję: łatwiej (26.12.2026, CORE_V 75)
- Pierwsze 20 akcji graczy: 1 gol, 12 strat. Gracze zwykle zużywali wszystkie trzy zagrania (w symulacji 65% strat). Złagodzone przechwyty i drybling (`akPass`, `akDrb`, `akXg`). Symulacja `build/akcja/latwiej.js`: trzy zagrania na ślepo 15% goli i 38% strat, ciągle do przodu 27% i 41%, dobry gracz 41%.
- Nagrody: gol 8 stawek i 3 talentu, celny 3, obok 1 (`AK_EM`), po jednym losowaniu za drugi i trzeci gol. Pół roku gracza, który robi wszystko: około 1,0 mln um (`eco_now.mjs`; pojedynczy przebieg waha się o 7%, więc liczyć średnią z kilku).
- Pomysł właściciela na później: pojedynki na karty (talia 5 kart, statystyki, ranking tygodnia). Na razie zostaje 50 kart: 26.12 karty miało 20 z 82 graczy, pięć różnych tylko 7.

## Repozytorium poniżej 50 MB (26.12.2026)
- jsDelivr nie podaje plików z repozytoriów większych niż 50 MB (odpowiedź 403), a serwer gry pobiera stamtąd core.js przy wdrożeniu. Repozytorium miało 97 MB, bo do głównego folderu trafiły zrzuty z testów (68 MB). Usunięte, dopisane do `.gitignore`. Przed wydaniem zasad sprawdzać rozmiar: `git ls-tree -r -l HEAD | awk '{s+=$4}END{print s/1048576}'`.

## Pojedynki na karty (26.12.2026, CORE_V 76)
- Zakładka Pojedynki w Kartach (`kdView`), karta wygląda jak w kolekcji (`kCard` z `pic`), statystyki są pod nią. Zasady w core.js: `kdStats` (statystyki wynikają z numeru, rzadkości i pozycji karty), `kdDeck` (talia: wybrane, najmocniejsze, juniorzy), `kdStart`, `kdPlay`, `kdAi`, `kdWin`. Stan: `S.kd` (trwający), `S.kdL` (ostatni), `S.kds` (suma), `S.deck`, `S.cl` (poziomy kart za powtórki).
- Serwer: akcje `kdInfo`, `kdStart`, `kdPlay` w funkcji `game` (`cardAction`, `cardInfo`). Baza: migracja 62 (`card_duels`, `card_duel_rank`, `card_duel_info`, `card_duel_week_pay` z cronem `card-duel-week`; nagrody same w poniedziałek przez `rewards`).
- Symulacja `build/pk/sym.js`: równe talie 29% wygranych na oślep, 62% z głową; zwykłe karty przeciw rzadkim 50%, juniorzy przeciw zwykłym 35%. Nagroda: 5 stawek razy siła rywala, +2 talentu za pierwszą wygraną dnia, losowanie co piątą wygraną, ranking 20/12/8/4 talentu i 3/2/1 losowania. Test: `build/kd_ui.py`.
- CORE_V 77: statystyki są na karcie (`kCard`, duże pole; nazwisko z flagą w dolnym pasku, kropki = poziomy ulepszenia). Średnia statystyk zależy tylko od rzadkości i poziomu, widełki się nie stykają (decyzja właściciela): zwykła 58–63, rzadka 64–68, epicka 70–76, legendarna 77–81. Pojedyncza statystyka może być wyższa u słabszej karty (napastnik ma większy Atak niż bramkarz). Los rundy 0–30.
- Pomysł właściciela: dywizje w pojedynkach (progi punktów, medale, nagrody za sezon), wzór układu z innej gry, grafiki własne.

## Dywizje w pojedynkach na karty (26.12.2026, CORE_V 78)
- `KDV` (progi 0/60/150/260/400), `S.kdv` = {s: sezon kart, p: punkty}. Wygrana 6–16 pkt według siły rywala, przegrana −5, bez spadku z dywizji. `kdvTick` (w `advance`) na zmianie sezonu (15 dni, razem z ligą) daje nagrodę `KDV_RW` i zaczyna o dywizję niżej. Numer dywizji innych graczy: `kpub` (lista rywali) i `pub.dv` (profil).
- Odznaki właściciela: `img/dyw/0..4.webp` (skrypt `build/pk/odznaki.py`), numer w środku dokłada strona. Migracja 63.

## Nagrody za pojedynki na karty (26.12.2026, CORE_V 79)
- Decyzja właściciela: bez nagród tygodniowych. Za każdą wygraną losowa nagroda (`KD_LOT`, 7 pozycji: euro, energia, talent, losowania), a na koniec sezonu mocne nagrody.
- Nagroda za dywizję (`KDV_RW`): od +5 talentu i 1 losowania do +80, 10 losowań i pewnej karty legendarnej. Warunek: 5 pojedynków w sezonie (`KDV_MIN`), inaczej gracz przeniesiony z wyższej dywizji dostałby ją za nic.
- 26.12, 18:31: 40 z 66 grających nie miało żadnej karty, choć miało losowania. Ekran pojedynków podpowiada wtedy „Losuj karty” (`kdNo`).
- Dodatek dla pierwszej dziesiątki sezonu właściciel odrzucił (26.12, 18:23): nagrodą sezonu jest dywizja. Wypłatę usuwa plik 65, a nieużywana stała `KDS_RW` w core.js wyleci przy następnej zmianie zasad.
- Ranking liczy punkty dywizji ze stanu gracza (`kdv` trwający sezon, `kdvL` ostatni zakończony). Tabela `card_duels` służy już tylko do historii.
- Symulacja pół roku: od 1,00 do 1,08 mln um, a gdyby ktoś co sezon był w Legendarnej, około 1,12 mln.
- Rywala nie wybiera się z listy, tylko losuje go serwer (`kdDraw`, `kpick`): jeden z sześciu najbliższych dywizją i siłą talii. Przy wybieraniu każdy grałby z najsłabszym.
- Ankieta nie wyskakuje sama od 26.12 (18:37), zostaje link „Opinia” w stopce. Zamiast niej każdy od 200 um widzi raz samouczek pojedynków (`ktShow`); pamięta to baza (`player_seen`, `seen_first`, plik 66). Nowe jednorazowe okno: dopisać klucz w obu miejscach w bazie.

## Pojedynki na triki runda po rundzie (26.12.2026, CORE_V 80)
- Powód: 54 z 67 grających nie znało żadnego triku, a wyzywało 7 osób. Decyzje właściciela: trzy triki na start, gra runda po rundzie, losowany rywal, losowe nagrody, „żeby było warto grać”.
- Start: `trStart` daje brakujące rodzaje na 1. poziomie (kiwka, piętka, wślizg), a `S.trK` trzyma ich pierwszą liczbę, bo bez niej nie da się uczyć dalej. Tylko serwer zna szyfry (`trCode`).
- Walka: `S.tf`, akcja `trPlay` (op `tplay`), rywal z `ppick`. Rywal wybiera trik z góry (`tf.nx`, wycięte w `pub`), gracz widzi zapowiedź `tf.tl`, prawdziwą w 70% (`TR_TELL`). Bez zapowiedzi myślenie nic nie dawało: 51% wygranych z głową i 52% na oślep. Teraz 73% i 53%.
- Nagrody: `PT_LOT`, bonus dnia `PT_DAY` (3 i 6 wygranych), tydzień `pvpRank` 40/25/15/8/3 talentu. Podpowiedzi do szyfru: `trHint`, `S.trH`.
- Bez dywizji i sezonu, żeby nie powtarzać kart. Pojedynki z graczami bez energii, sparing 5.
- Symulacja pół roku: gracz robiący codziennie wszystko ma ok. 1,1 mln um.
- Ranking kart i trików rysuje wspólna funkcja `rkBoard` (podium z medalami l1–l3, zdjęcia graczy, lista z paskiem punktów).

## Ikony przy nagrodach (26.12.2026)
- `rwMark` w ui.js po każdej zmianie ekranu dodaje małą ikonę (`img/nag`) do zapisów nagród. Zapis z plusem działa wszędzie, kwoty bez plusa tylko w miejscach z listy `RW_IN`, żeby ikona nie trafiła przy cenach. Nowy ekran z nagrodami: wystarczy klasa `rwd`.
- Ikony pochodzą z grafik właściciela, które już były w grze (kondycja, budżet, talent, karty, rozwój).

## Kluby czołówki do przejęcia (26.12.2026)
- Decyzja właściciela: cztery najmocniejsze kluby ligi można przejąć od 1000/2000/3500/5000 um (`club_need`, plik 67). Kto w tym sezonie oddał klub (`club_left`, zapisuje wyzwalacz), przejmie taki klub dopiero od nowego sezonu.
- Po przejęciu drużyna gra siłą właściciela, nie dawną siłą komputera, więc klub nie daje gotowego mistrzostwa. Od CORE_V 81 przechodzi stadion (3. lub 4. poziom) i 1500/2000/2500/3000 kibiców zależnie od progu (`club_gift`, plik 68), budynki nie. Tylko kluby czołówki, żeby zwykłe przejęcia były takie same jak u dotychczasowych właścicieli.
- Przy okazji: `league_sync` nie przydzieli już klubu czołówki komuś bez wymaganego um.

## Ogłoszenia o legendach (26.12.2026)
- Baza zapisuje zdobytą kartę legendarną (`feats`, wyzwalacz `players_feat_cards`, plik 69), gra pyta co 20 sekund (`feats_new`) i pokazuje ją w prawym górnym rogu (`ftCheck`). Po dodaniu nowych legend uzupełnić listę w `feat_cards`. Kont administracji nie ogłasza.

## Droga do legendy (26.12.2026)
- 30 poziomów na sezon (15 dni, tak jak liga i karty), 50 XP na poziom, bez płatnej ścieżki. Zasady w core.js: `SR_SRC` (źródła XP z limitem dnia, razem 120), `SR_Q` (10 zadań na sezon po 50 XP), `SR_RW` (nagrody). Nie nazywać tego karnetem ani przepustką, bo brzmi płatnie.
- XP liczy `srSync()` w `advance()` z liczników `S.day`, więc nic nie policzy się dwa razy. `S.sr` = stan sezonu, `S.srB` = zdobyte odznaki, `S.srL` = poprzedni sezon. Nieodebrane nagrody wpadają same przy zmianie sezonu.
- Tempo z symulacji: najaktywniejszy 30. poziom w 10. dniu, średni około 26. na koniec, lekki około 12. Um w pół roku bez zmian (1,2 mln).
- Pasek XP pod górnymi liczbami ma być cienki i spokojny (decyzja właściciela), kliknięcie otwiera zakładkę w Zadaniach.
- Zadania na karierę dla nowości (`kdw`, `pen`, `akg`, `lab` w `QUESTS`, core 83): liczniki istniały wcześniej (`S.kds.w`, `S.pen.g`, `S.ak.g`, `S.lab.n`). `QPOS` w ui.js chowa zadania niemożliwe na danej pozycji.

## Odświeżona strona główna (26.12.2026, wieczór)
- Zrzuty robi teraz `build/gal8.py` (z paskiem poziomu i przykładową Drogą do legendy), zamienia je `build/gal8_conv.py`. Nowe ekrany: `droga`, `pojedynek`. Przy podmianie podnieść `?v=` przy `img/gra` (teraz 9).
- Strona główna ma sekcję „Droga do legendy” (`.lroad`) i pojedynki na karty w „Codziennych wyzwaniach”; „O grze” ma kafel Drogi i kart z pojedynkami. Zakładki treningu na telefonie to dwa rzędy po trzy.

## Klub: Przegląd z zadaniami i sprawdzona rozbudowa (26.12.2026, wieczór)
- `klTodo` pokazuje najwyżej trzy sprawy (sponsor, prośby, trening kadry, budowa, zmęczony zawodnik), `klBig` najbliższy mecz z szansą (`WPT` zmierzone na 700 meczach `match_sim`: równe siły 36/31/33, różnica 1,4x daje 68%), `klForm` ostatnie pięć meczów, liczby są klikalne (`clSg`).
- Liczby klubu w stawkach z pracy: zadania sponsora 133 dziennie, umowa 50 dziennie, bilety na starcie 6 dziennie. Sklep zwraca się w 2 tygodnie, loże w 10 dni, marketing w około miesiąc.
- Core 84: nowy poziom stadionu od razu przyciąga 50 × poziom kibiców (`K.stF`), loże działają też w trwającej umowie (`spNow`).
- Znaczek „beta” zdjęty ze strony, stopki i poradników (decyzja właściciela: odstrasza nowych). Regulamin punkt 9 zostaje, bo mówi o możliwym wyzerowaniu postępu. Szablony maili w `supabase/emails` też bez znaczka, ale w panelu Supabase trzeba je wkleić ręcznie.

## Nowi gracze (26.12.2026, wieczór)
- Dane z 24–26 grudnia, 66 nowych: 51 doszło do 100 um, 39 ma klub, 25 wyszło w ciągu 15 minut. Okno z trzema wolnymi klubami (`cpkShow`) działa dopiero od 26.12 od 17:04, więc krok „Weź klub” ocenić na graczach zarejestrowanych później.
- Samouczek właściciela (`TUTK`) ma trzy dymki w Przeglądzie zamiast ośmiu po zakładkach; szczegóły są w „Jak to działa” i w poradnikach.
- `jtShow` „Dobry początek!”: raz, tylko konto z ostatniej doby (`seen_first('jutro')`, plik 70), po pierwszych krokach albo gdy pierwszy raz skończy się energia.

## Nagrody za tytuły (26.12.2026, noc)
- `PRZ` w core.js i `public.prize` (plik 71) mają te same liczby; piąta liczba w `PRZ` to klasa pewnej karty i zna ją tylko gra (`titCard`, `cardSure`). Karta za ligę jest od `MED_MIN` meczów, za puchar dla tego, kto zagrał.
- Symulacja 180 dni, gracz wygrywający co sezon ligę, puchar kraju i Puchar Mistrzów: bez tytułów 1,24 mln um, stare nagrody 1,40, nowe 1,45. Pierwsza wersja (150 talentu za mistrza, 200 za Puchar Mistrzów) dawała 1,59, dlatego talent obcięty.
- `S.tit` = [rozgrywki, kraj, sezon], w wizytówce `tt`; `titNow` pokazuje tytuły z tego i poprzedniego sezonu. Gwiazdki klubu (`clStar`) liczą się z `LG.hist`. Serwer Pucharu Mistrzów i Europejskiego ma wysyłać `fin` z numerem sezonu `s`, tak jak `match_reward`.

## Rynek transferowy: pierwszy zakup (27.12.2026)
- Przed zmianą: jeden zakup w 5 dni, tylko 9 z 34 aktywnych właścicieli bez transferu miało w budżecie dość na Rezerwowego. Zakup podnosi siłę słabych klubów o 20–40%, liderów o 0–3%.
- Plik 72: `market_first` (dzień pierwszego zakupu), `market_cost` (Rezerwowy i Ligowiec za połowę; zniżka zależy od dnia oferty, więc zwrot zawsze równa się zapłacie), `market_gain` i pola `g` (procent siły drużyny), `w0` (pełna cena) w `market_state`. Zakup bez zysku jest zablokowany.
- **Skład klubu zmienia się teraz w `club_team_try`** (trzeci parametr to przymierzany zawodnik); `club_team` tylko ją woła.
- Podpowiedź „Stać Cię na zawodnika” w `klTodo`, od +2% siły (`mkBest`). Ocenić po kilku dniach liczbą wierszy w `market_first`.

## SEO: przegląd słów kluczowych (27.12.2026)
- Google zna już stronę: na „jedenastka gra” 9. miejsce (Senuto, 27.12). Na „gra piłkarska online” jeszcze nas nie ma w pierwszej dwudziestce.
- Luka: słów „piłka nożna” nie było na żadnej stronie, a mają kilka razy więcej wyszukiwań niż „gra piłkarska” (gry piłki nożnej 5 400, piłka nożna gra 4 400, gry piłka nożna 3 600; gra piłkarska 2 400). Te frazy trzymają duże portale z grami, więc liczyć raczej na dłuższe odmiany.
- Zmienione: `/gra-pilkarska-przegladarkowa/` celuje w „piłka nożna online”, `/menedzer-pilkarski-online/` w „manager / menadżer piłkarski online” (razem około 1 000 miesięcznie), obie mają pytania i odpowiedzi. Nowa `/poradnik/pozycje-na-boisku/` ze schematem (`img/poradnik/`): pozycje na boisku 880, pozycje piłkarskie 720, pozycje w piłce nożnej 320; w wynikach są tam głównie Pinterest i YouTube.
- FootballTeam (footballteamgame.com): 100 fraz w pierwszej dziesiątce, prawie cały ruch z własnej nazwy i angielskich fraz („football game”). Po polsku: gra piłkarska online 8. miejsce, manager piłkarski online 10., gra piłkarska przeglądarkowa 5.
- Następne pomysły: strona z rzutami karnymi do zagrania bez konta (rzuty karne gra 170, gry rzuty karne 210, gry karne 140), poradnik o ustawieniach. Limit narzędzia Senuto do sprawdzania liczby wyszukiwań był 27.12 wyczerpany; sprawdzić pozycje ponownie około 10 stycznia.

## Porządki w dostępie do bazy (27.12.2026, plik 73)
- Przeglądarka nie czyta tabeli `players`; stan gry zna tylko z odpowiedzi serwera (`pub()`). Nie przywracać tego uprawnienia.
- Nowa funkcja wołana wprost z przeglądarki, która oddaje dużo danych albo dużo liczy, zaczyna od `rpc_ok('nazwa', ile na 10 minut)`.
- `build/hostile.mjs`: 24 tysiące prób wszystkich akcji z błędnymi danymi. Uruchamiać po dodaniu nowych akcji.
- `usage_tick` (plik 74) co godzinę liczy zużycie i pisze do administratora: przy 50%, 80% i gdy limit ma się skończyć w ciągu 10 dni przed odnowieniem. Dzień odnowienia (20.) jest przyjęty z daty założenia projektu; poprawić w `usage_meta`, gdy właściciel poda datę z panelu.

## Twarze zawodników komputera (27.12.2026)
- `img/twarze/N.webp` (192×200, około 10 kB), z arkuszy 4×4 od właściciela gry. Wycina je `build/twarze/tnij.py arkusz.png pierwszy_numer`, do gry wstawia `build/pk/twarze_ui.py` (`TWV` = wersja obrazków). Numery 9 i 15 odrzucone (za szerokie szyje).
- Obrazek ma głowę i szyję, z koszulki tylko cienie; kolor klubu to kształt `TWS` pod spodem. `twKadra(lg,id)` daje klubowi 18 różnych twarzy według kwot `TWQ` dla ligi; kupiony z rynku dostaje twarz spoza kadry klubu. Zmiana grup `TWG` przetasowuje twarze we wszystkich klubach.
- Poprawka (27.12, po zgłoszeniu powtórek w statystykach): twarze rozdaje `twLiga(lg)` całej lidze naraz (16 klubów po 18 miejsc, najpierw napastnicy, potem pomocnicy), a powtórki dostają inny kolor włosów (`TWH`, pliki `Nk/Nb/Nr.webp`, robi je `build/twarze/wlosy.py`) albo odbicie. Łysych i ciemnej karnacji się nie przemalowuje. Sprawdzenie: `node build/twarze/test.mjs`. Kolejne arkusze zmniejszą liczbę podobnych.
- Pierwszy arkusz ma zwężone szczęki i szyje (`tnij.py a1.png 1 0.86`; trzeci parametr = siła). Po podmianie plików twarzy zawsze podnieść `TWV`.
- Przydział twarzy jest zamrożony w `TWK` (ui.js): miejsce w klubie = nazwisko = twarz. Nowe twarze: podmieniać tylko powtórki w `TWK`, a listy `TWG` dla rynku transferowego nie ruszać (od niej zależą twarze kupionych).
- Rynek (27.12): ziarno zawodnika = dzień + miejsce na liście + los (`market_seed`, SQL 76), a `sgFace` bierze z tego różne twarze dla całej listy dnia. Sprawdzenie: `node build/twarze/rynek.mjs`.
- NOWE (27.12, zastępuje opisy powyżej): w każdej lidze 288 różnych twarzy. Osoby od numeru 101 to rysy jednej twarzy (brwi, oczy, nos, usta, zarost) na głowie innej: `build/twarze/lm.py` (punkty twarzy), `mix.py`, `nowe.py` (dobór par: karnacja, broda z brodą, kolor zarostu), `rozdaj.py` (przydział `TWK`, `TWM`, `TWR`, kopiowanie plików). Wariantów `Nk/Nb/Nr` i odbić już nie ma. Rynek bierze twarze, których nie ma w tej lidze. Sprawdzenie: `node build/twarze/test.mjs`. Przydziału nie zmieniać bez potrzeby.
- Finanse (27.12): zakładka nie otwierała się klubom z umową sponsora, bo w `finView` lokalna nazwa `spNow` zasłaniała funkcję z core.js (od 26.12 23:05). Lokalna nazwa to teraz `spDzis`. Test `sf3_ui.py` otwiera wszystkie zakładki klubu ze sponsorem i bez; uruchamiać go przed każdą publikacją.
- Klub w profilu (27.12, SQL 77): gracz grający w cudzym klubie miał w profilu „Bez klubu”, bo klub brał się z jego zapisu gry. Teraz profil i ranking na stronie startowej czytają `clubs` i `club_members`. W nowych miejscach nie używać `pub.club` do pokazywania klubu.
- Kolekcje kart (27.12): zasada „raz w sezonie” jest napisana na wierzchu zakładki Kolekcje, u zawodnika i w kartach klubowych, a nie tylko w rozwijanych zasadach.
- Ankieta o trybach gry (27.12, SQL 78): `POLL='tryby'` w ui.js, okno `plShow` raz od 200 um po minucie gry, potem link „Ankieta” w stopce do oddania głosu. Głos: `poll_votes.v` (true = wystarczy, false = chce kolejny tryb), propozycja w `txt`. Wyniki: panel administratora na czacie (`poll_list`). Koniec: `POLL=null` i `poll_state` ma zwracać -1.
- Logo (27.12): emblemat właściciela (tarcza z 11). Źródło i skrypty: `build/logo/` (`tnij.py` wycina, `ikony.py` robi `img/logo.webp`, ikony i favicon, `og.py` obrazek do udostępniania). `favicon.svg` usunięty. Po zmianie podnieść `?v=3` w index.html, strony.py i manifeście.
- Pojedynki na karty po dobie (27.12): 90 pojedynków, 15 z 34 aktywnych od 200 um, wygrywa 59% atakujących, 37 graczy trzymało 108 nieużytych losowań. Stąd pasek `drBar` na ekranie Postać z przyciskiem do losowania. Zasad i nagród nie ruszać przed końcem sezonu.
- Odpoczynek pod ręką (27.12): `restBar` w Treningu i Pracy, gdy energii jest mniej niż na jeden trening. Przed zmianą z odpoczynku korzystało 8 z 31 aktywnych, a 19 z 31 miało najwyżej 10 energii. Pomysł na później, po wynikach ankiety: „Interwały” (5 podejść dziennie, odcinki +3, +4, +6, +8, +12 energii, coraz większe ryzyko skurczu, średnio 40–50 energii dziennie).
- Przejmowanie klubów nieobecnych (27.12, CORE_V 87, SQL 79; decyzje właściciela: 4 dni i klub przechodzi w całości): `club_idle` w bazie decyduje, serwer (`lgSeize`) bierze dorobek klubu ze stanu starego właściciela (akcja `lost`) i daje go nowemu (`take`, pole `club`), a `club_seize` zapisuje obie strony w jednym kroku. Nazwa, herb, kupieni zawodnicy i drugi gracz zostają. Testy: `build/seize.mjs`, `id_ui.py`.
- Czat w nowym układzie (27.12, SQL 80–82): zakładki Pogaduchy (`o`), każda pokazuje tylko swoje wpisy, Szukam klubu (`k`), Pomoc (`p`), Zasady (`z`). Pokój `m` zostaje w bazie bez zakładki. Automatycznych wpisów z gry nie ma: decyzja właściciela, na czacie mają być same rozmowy. Bez zapowiedzi czatu na Postaci (też decyzja właściciela). Lista: `chatItems` i `chPut` zmieniają tylko różnice, `chStay` nie pozwala `render()` przerysować czatu bez potrzeby, `chatSend` czeka na koniec poprzedniego zapisu. Licznik `#chatb` czyta 40 ostatnich wpisów co 2 minuty prosto z bazy (bez wywołań serwera gry). Test `chr_ui.py`.
- Spóźnione odpowiedzi serwera (27.12): `lgGot` zapamiętuje ligę, ale nie zmienia wyboru gracza (`lgSel`); `clubGo` trzyma numer klubu, liczy się ostatnie kliknięcie; `navN` rośnie przy każdej zmianie zakładki i odpowiedź z `r.moved` niczego już nie otwiera; w kolejce zostaje tylko ostatnie `lgInfo`. Test `build/all_ui.py`: szybkie klikanie na opóźnionym serwerze i przegląd 168 ekranów.
- Szybkość bazy (27.12, SQL 83): `cross join lateral (select club_team(...) as t offset 0)`. Bez `offset 0` siła drużyny liczy się po kilka razy na klub. Sparingi 1884 → 321 ms, liga 519 → 175 ms. Pisać tak każde nowe zapytanie z `club_team`.
- Ciasteczka (27.12): `ckShow`, informacja raz na przeglądarkę (`jd-ck`), bez zgody, bo zapisujemy tylko rzeczy niezbędne. Statystyki lub reklamy wymagałyby prawdziwej zgody z wyborem.
- Szatnia i postać naraz (27.12): `szWarm` pobiera tło, manekina i założony sprzęt po wejściu do gry, `szScene` odsłania scenę dopiero w całości i przy odświeżeniu nie tworzy jej od nowa. Test `build/sz_ui.py` (obrazki z opóźnieniem).
- Gwiazdki na liście meczów na żywo (27.12, SQL 84): baza podaje `st` = siła obu drużyn z zapisu meczu (`match_str`), gra rysuje `kstRow` nad herbem. Ta sama skala co w profilu klubu.
- Gwiazdki także w rankingu siły klubów (27.12): podium i kolumna w tabeli, pod spodem skala `starScale`.
- Obrazki razem (27.12): `imWait` odsłania widoczne obrazki ekranu wspólnie (do 1,5 s), karta zawsze w całości; `imWarm` pobiera w tle listę `img/lista.json` (ok. 2 MB, nie przy oszczędzaniu danych i wolnej sieci). Listę robi `build/imgs_ui.py`: puścić po dodaniu albo zmianie nazw grafik. Test `build/iw_ui.py`.
- Herby (27.12, SQL 85): jedno źródło `CRS` dla całej gry (`club_crests`, co 2 minuty, tylko zmienione; pamięć `jd-crs`). `crest(nazwa)` i `clubCrest` biorą z niego obraz. `crFit` usuwa jednolite tło, przycina brzegi, daje kwadrat 160 px: przy wgrywaniu i przy odbiorze starszych herbów. Testy `build/hb_ui.py`, `hbw_ui.py`.
- Sprzęt bez czekania (27.12): `itWarm` pobiera okienka założonych i najbliższych klas po wejściu do gry, a po wejściu do Szatni cały sklep i warstwy posiadanych rzeczy. W profilu innego gracza okienka sprzętu odsłaniają się razem z postacią. Test `build/it_ui.py`.
- Statystyki ligi (27.12): u góry własna klasyfikacja medalowa gracza z miejscem i odesłanie do Toplist po wszystkie gole i asysty (pytanie gracza: obrońca z 5 asystami nie widział się w asystach pomocników).
- Grupy Pucharu Mistrzów i Europejskiego (27.12): same miejsca, bez nazw klubów, dopóki sezon trwa (decyzja właściciela). Nazwy wpisać dopiero po ostatniej kolejce, z serwera pucharów.
- Strony w Toplistach (27.12): `tpPages`, po 50 miejsc, „Moje miejsce” przewija do wiersza gracza. Lista jest w pamięci (serwer daje 300 najlepszych według um), więc strony nie pytają serwera. Przy ponad 250 graczach podnieść limit w `topInfo` (index.ts, baza pozwala na 500).
- Miasto w liczbach (27.12, 43 grających tego dnia): praca 26, karne 21, akcja 21, odpoczynek 16, laboratorium 14, karty 11, triki 9, gwiazdy 8, zakup w sklepie 1. Akcja: 22% goli (cel 32–41%). Losowania kart trzyma 42 z 64 aktywnych (131 sztuk). Poniżej 100 um nikt nie użył żadnego budynku. Test wszystkich akcji miasta: `build/mia_ui.py`.
- Asystent klubu (27.12, SQL 87, zasady 88): właściciel daje rolę drugiemu graczowi w Klub > Zarząd (`club_members.asst`). Asystent ustawia skład i taktykę w stanie właściciela (akcja serwera `asst` → `asstAct`), robi zmiany w meczu na żywo i umawia sparingi. Przyjmuje, odrzuca i zwalnia graczy (SQL 88, właściciel dostaje powiadomienie), ale przy limicie jednego gościa sam zajmuje to miejsce, więc zadziała to dopiero po podniesieniu limitu (`v_max`, `CLUB_GUESTS`; wtedy też wybór asystenta z listy). Od zasad 89 także rozbudowuje klub (`ASST_PAY`: stadion, budynki, materiały, trening kadry, obóz) z budżetu i materiałów klubu, z dopiskiem „Asystent: X” w wydarzeniach. Ekrany są te same co u właściciela: `asBoss` podstawia na czas rysowania klub z `asstView`, a `BOSS` jego stawkę i potencjał. Bez sponsora, odnowy, transferów, nazwy i herbu. Serwer nie rusza wtedy `updated_at` właściciela, żeby praca asystenta nie udawała jego obecności. Zmiana właściciela kasuje rolę. Test `build/as_ui.py`. Przy okazji `rest()` nie obniża już energii ponad maksimum.
- Asystent w profilu klubu (27.12, SQL 89): `league_info` podaje w klubie `as` (nick asystenta), profil pokazuje wiersz „Asystent” z nickiem albo „brak”, tylko w klubach z właścicielem. Test `build/asp_ui.py`.
- Okienko „Skąd wziąć energię” (27.12): `enBox`, otwiera je energia w nagłówku (`#enst`). Same istniejące źródła, bez zmian w ekonomii (pytali o to dwaj gracze). Tego dnia o 17:24 z 50 trenujących 32 nie użyło odpoczynku w domu, a 10 wyrobiło pełne 400. Test `build/enb_ui.py`.
- Czat do 400 znaków (27.12, SQL 91): `CHAT_MAX`, pole to teraz textarea, Enter wysyła. Test `build/ch4_ui.py`.
- Rozegraj akcję łatwiejsza (27.12, zasady 90): prawdziwi gracze 27.12 mieli 23 gole w 102 akcjach (22%), 38 strat. Szanse w `akPass`, `akDrb`, `akXg` podniesione tak, by przy tym samym stylu gry wychodziło 33% goli i 28% strat (symulacja `build/akcja/latwiej2.js`). Nagrody bez zmian; pół roku gracza robiącego wszystko: 1,01 mln um (przed zmianą 1,00 mln, średnia z 4 przebiegów). Sprawdzić prawdziwe wyniki po 2 dniach.
- Przypomnienie o losowaniach (27.12): 41 z 64 aktywnych miało 130 losowań, a 30 z nich nie wylosowało jeszcze żadnej karty. `drBar` jest teraz także w zwykłym treningu, znaczki `#nb-miasto` i `#tb-miasto` przy Mieście, akcja `kaall` otwiera Karty i losuje wszystko od razu. Test `build/dra_ui.py`. Sprawdzić po 2 dniach.
- Pierwsze kroki: nowy krok 2 „Wykonaj pięć rzutów karnych” (27.12, zasady 91), +30 energii. Powód: nikt poniżej 100 um nie wchodził do Miasta, a 30 ze 103 graczy odeszło po około 2 minutach. Karne nie kosztują energii, więc wypełniają czas, gdy trening leci w kolejce. `S.fsv` przesuwa numer kroku na starszych kontach. Rynek: pasek, gdy miejsca na transfery są zajęte. Sprawdzić za kilka dni, ilu nowych dochodzi do 100 um.
- Przegląd klubu oczami właściciela (27.12): 13 zakładek na 3 rozmiarach (`build/own_ui.py`), 60 tys. losowych działań na zasadach bez błędu, pół roku rozwoju bez zatoru. Dane: z 34 aktywnych właścicieli 11 bez sponsora, 22 nic nie budowało, 21 miało gotowy trening kadry, 19 nie odkryło żadnej karty klubu. Dlatego znaczek `klWait` przy Klubie (`#nb-klub`, `#tb-klub`), karty w `klTodo`, „Losuj wszystkie”, a puste pensje zniknęły z Finansów. Test `build/klw_ui.py`. Porównać liczby po 2-3 dniach.
- Pierwsze kroki: karne nie zatrzymują listy (28.12, zasady 100). `fsSkip()` w `autoGive()` pomija krok z polem `s` (karne: od 50 um) bez nagrody, a pasek ma przy nim drugi przycisk „Trenuj dalej”. Powód: 5 z 17 nowych z 28.12 stanęło na karnych, z czego czworo miało już ponad 100 um i nie widziało kroku „Weź klub”; nikt z nich nie wrócił. Punkt odniesienia: z kont od 27.12 12:00 do 28.12 100 um osiągnęło 23 z 29, klub wzięło 19, 250 um miało 12. Porównać po 2–3 dniach.
- Pierwsze kroki: krok „Podpisz sponsora” zaraz po „Weź klub” (27.12, zasady 92, decyzja właściciela), +30 energii. Zawodnik w cudzym klubie zalicza go od razu. `S.fsv=2`.
- Przegląd Treningu (27.12, zasady 93): 20 z 40 osób wyszło z pustą kolejką i średnio 97 energii, zwłaszcza nowi tuż po 100 um (100-160 energii); 9 z 27 nie odebrało prezentu za 150; weekendowy zrobiło 19. Zmiany: `Q_MAX` 10, `trfill`/`fillPlan` (dobór jak „polecane”, z uwzględnieniem kolejki), pasek `trDay` u góry, kropka weekendu, kropka legendy tylko z kartą, ceny w Ośrodku bez ucinania, nagrody za miejsce w lidze w Talencie z `PRZ`. Limit 400 bez zmian. Testy `build/trn_ui.py`, `build/trq_ui.py`.
- Pamięć trików (27.12, zasady 94, decyzja właściciela): gracz zgaduje tylko liczbę nowego poziomu. `trKnown` (trafione, w `pub()` jako `trN`), `trMiss` skreśla złe w `S.trH`, `S.trK` nie jest już używane na stronie. Powód: tylko 10 z 50 osób wyszło poza trzy startowe poziomy. Test `build/trm_ui.py`.
- Odznaki za triki (27.12, SQL 92, grafika właściciela): brązowa od 4. poziomu, srebrna od 7., złota za 10. (`TRO`, `trOdT`, `trOdI`). Pliki `img/triki/o1-o3.webp` tnie `build/odznaki/tnij.py`. Widać je na kaflu triku, na ekranie triku, w Karierze (`trOdS`) i pod wizytówką w profilu (`medRow`); innych graczy podaje baza jako `trt` w `player_api_pf`. Test `build/trod_ui.py`. Zasady gry bez zmian.
- Wpłaty gracza do cudzego klubu (27.12, zasady 95, SQL 94): `donOut` pobiera euro graczowi, `donIn` dodaje do budżetu w stanie właściciela, oba stany zapisuje naraz `club_give` (akcja serwera `give`). Warunki: 2 dni w klubie, od 500 €, dziennie `donCap()` = 20 tys. € albo 40 stawek z pracy. Ekran `donBox()`. Test `build/don_ui.py`.
- Gotowe herby klubów (48 szt., galeria w Zarządzie) czekają na decyzję właściciela, NIE publikować bez jego słowa. Pliki i łatka: `build/herby/gotowe`, w bazie jest już SQL 93 (nieużywane pole nazw w `club_crests`).
- Podgląd rynku transferowego dla klubu poza ligą (27.12, SQL 95): `market_view` w bazie, `mkViewer()` w ui.js, tylko odczyt, z wyborem ligi. Test `build/mkv_ui.py`.
- Wybór kart przy zakupie (27.12, zasady 96): `payPlan` proponuje karty (najpierw powtórki), `payOk` sprawdza wybór gracza, `payCards` oddaje. Akcje `buy` i `ptSew` przyjmują listę kart jako ostatni argument; bez niej wybiera gra. Okienko `payBox()`. Sprzęt dalej kosztuje karty, nie euro. Test `build/pay_ui.py`.
- Rozbieranie starego sprzętu (27.12, zasady 96): akcja `gearOut` (jeden przedmiot albo wszystkie słabsze od założonych), zwrot `gearBack`: 20 nici za klasę i połowa kart jako losowania (w dół). Szatnia, `szAsk`. Test `build/gear_ui.py`.
- Strój na start za darmo (27.12, zasady 97): pierwsza klasa (`t` 0) kosztuje 0 kart, `kit0()` daje brakujące sześć przedmiotów, `kitBar()` w Sklepie i Szatni tylko dla nowych (bez sprzętu i poniżej 500 um). Kto wcześniej zapłacił, dostał raz losowania (`kit0Back`, znacznik `S.k0`). Rozebranie pierwszej klasy nic nie oddaje, żeby nie dało się robić nici z niczego. Test `build/kit0_ui.py`.
- Sponsor zawodnika (27.12, zasady 98): euro przy podpisie bez zmian, a do tego codziennie energia (`PSP[].en`, od 30 do 200, około jednej trzeciej pełnego zapasu na danym etapie), wpada sama w `advance` (`pspPay`). Decyzja właściciela: energia zamiast codziennych euro, bo gracze narzekają na jej brak. Symulacja pół roku: około +2% um, dzienne limity treningu i pracy bez zmian. Test `build/spd_ui.py`.
- Trzeci gracz w klubie (27.12, SQL 96): właściciel i dwóch graczy (`CLUB_GUESTS` w ui.js, `v_max` w `player_api`). Asystent jest jeden, właściciel wskazuje go po nazwie (`club_asst`, pole `name`), a zmiana odbiera rolę poprzedniemu. Prośba o dołączenie powiadamia też asystenta. Lista klubów pokazuje wolne miejsca (`clFreeT`). Decyzja właściciela: do końca sezonu 1 liczba miejsc bez zmian. Kropka i pasek przy Postaci dla graczy bez sponsora (`pspCan`, `pspBar`). Test `build/m3_ui.py`.
- Odznaka dywizji z pojedynków na karty (`dvBadge`) stoi w profilu gracza w rzędzie medali, obok odznak za triki (`medRow`), a nie przy nazwie.
- Menu na telefonie i tablecie (28.12): `.side` jest przyciemnionym tłem, a panel stoi nad dolnym paskiem; siatka 3 w rzędzie pokazuje tylko pozycje spoza paska. Święta są osobnym paskiem pod siatką. Kropka przy „Menu” dotyczy tylko pozycji z panelu. Test `build/mn1_ui.py`.
- Typer (28.12, SQL 97, `vTyper`): 6 meczów ligowych dziennie z godzin 18–21:30, po jednym z kraju, mecz 7 rezerwowy dla kogoś, kto ma w zestawie własny klub. Punkty 10 / szansa^0,75 (szansa z 50 prób silnika `match_sim`, od 11 do 66 pkt). Tabele `tip_matches`, `tips`, `tip_weeks`, `tip_awards`; strona woła wprost `tip_info` i `tip_save` (bez funkcji `game`). Zadanie `tip-tick` co 5 minut: zestaw po północy, wyniki, w poniedziałek nagrody (10 miejsc od 10 trafień: talent 200/120/80, dalej 40, losowania 12/8/5, dalej 2; Strzał tygodnia: 3 losowania; te same kwoty ma Top tygodnia, SQL 99, `WKP`). Bez stawek i bez euro, słów „kupon”, „kurs”, „zakład” nie używamy. Odznaki typera (SQL 98, `TPO`, img/typer/t0–t3.webp od właściciela): w typerze, w Karierze i w rzędzie medali w profilu (`tpa`). Test `build/ty_ui.py`.
- Więcej talentu za sezon (28.12, core 99, SQL 100): liga 500/350/250/180/100/50/20, puchar kraju razem 300, klasyfikacje indywidualne 60/40/25, puchary międzynarodowe proporcjonalnie. Kwoty są w dwóch miejscach: `PRZ` w core.js i `public.prize`. Limit talentu na jedną nagrodę z poczty podniesiony ze 100 do 1000 (`inbox`).
- Miejsce w linii (28.12, SQL 101): przy składzie ręcznym `club_team_try` stawia każdego według kolejności w `lx` (11 numerów = 11 miejsc). Zawodnik komputera na cudzym miejscu ma numer +30. Na boisku można zamienić dwóch z tej samej linii (`sqSwap`). Test `build/lin_ui.py`.
- **Nowe tabele i funkcje w bazie: zawsze `grant … to service_role` i próba z `set local role service_role`.** Próby puszczane jako postgres nie pokazują braku praw (28.12 profil gracza kończył się przez to błędem serwera, SQL 102).
- Stopka jest niska: 32 px na komputerze i tablecie, 56 px na telefonie (test `build/ft_ui.py`).
- Discord gry (28.12): bezterminowe zaproszenie `https://discord.gg/dga5RGKfxY` wpisane w `SOCIAL` (ui.js), ikona w stopce i na stronie głównej. Kanały: zasady, ogłoszenia, zmiany-w-grze (pisze tylko administrator), ogólny, pytania, pomysły, błędy, szukam-klubu. Nagłówki kanałów są złożone z grafik z gry. Wpisy na Discordzie dodaje się ręcznie.
- Pomysł na sezon 2: reprezentacje krajów (zapowiedziane graczom 28.12, sposób działania jeszcze nieustalony). Najpierw puchary międzynarodowe, potrzebne na start sezonu 2.
- Discord (28.12): przed pisaniem gracz akceptuje 4 zasady serwera (Ustawienia serwera, Dostęp), bez trybu Społeczność.
- Jednorazowe okno „Nasz Discord wystartował” (28.12, SQL 103): `dcCheck`/`dcShow`, klucz `dc` w `seen_first`, raz na konto od 100 um. Test `build/dc3_ui.py`.
- Niski górny pasek na komputerze (28.12): 54 px zamiast 98, poziom sezonu stoi w tym samym rzędzie co ikony i liczby. Reguły na końcu stylów w index.html, trzy zakresy szerokości: od 1501, 1181–1500, 1025–1180. Test `build/hd_ui.py`.
- Postać > Ten sezon (28.12): obrony, odbiory i puszczone gole czytane z wpisu kariery (`sv`, `iv`, `ga`), bo dawne liczniki `sok`/`sconc` nie rosły w lidze serwerowej. Od zasad 100 `inboxApply` liczy `C.ssv`, `C.siv` i `C.sconc` po każdym meczu i zeruje je przy `d.sez`.

## 2026-12-28 Silnik po trzech dniach ligi (270 meczów, tylko odczyt)
- Silnik zgodny z pomiarami sprzed startu: przy sile do 1,5× 2,72 gola i 17% remisów, 2,3 żółtej, 0,16 czerwonej, 0,36 karnego, 21 strzałów na mecz. Zapis goli i wyników bez rozbieżności, żaden mecz nie zaległ.
- Remisów w całej lidze jest 7%, bo 53% meczów ma różnicę siły co najmniej 3×. Przy różnicy od 2× faworyt wygrał 162 z 163 meczów (1 remis).
- Przyczyna to drabina: kluby komputera od mnożnika 1,10 gonią lidera ligi. Mediana ich siły 26–28.12: 4,6 → 8,2 → 12,6 tys.; klubów graczy 670 → 864. Gracze kontra te kluby: 4 wygrane, 5 remisów, 91 porażek.
- Propozycja na sezon 2 (czeka na decyzję): podział krajów na dwie ligi według siły oraz kluby komputera z czołówki na poziomie 0,9–1,1 lidera zamiast 1,10–1,25. W sezonie 1 bez zmian.

## 2026-12-28 Dwie ligi w kraju: próby (na lokalnej kopii bazy, prawdziwy silnik, nic nie wdrożone)
- Właściciel gry zatwierdził kierunek: dwie ligi według siły od sezonu 2 i słabsza czołówka komputera. Do potwierdzenia: miejsca 1–8 z tabeli sezonu 1 zostają w I lidze, 9–16 grają w II.
- Układ: 12 lig po 16 klubów (96 nowych klubów komputera, po 8 w każdej lidze). II liga ma własny poziom, bo `league_levels` liczy się osobno dla każdego `lg`.
- Próba obecnego układu (72 sezony) zgadza się z żywą ligą: 3,55 gola, 9% remisów, 56% meczów z różnicą siły od 3×. Mistrzem zostaje gracz tylko w 4% sezonów, 15 z 58 klubów graczy wygrywa mniej niż 15% meczów.
- Dwie ligi i czołówka komputera × 0,78 (kod: gałąź `f0 >= 1.05` w `club_factor` mnożona przez 0,78, a górny koniec środkowej gałęzi 1,05 × 0,78): I liga 3,1 gola, 13% remisów, 29% meczów z różnicą 3×; II liga 2,6 gola, 21% remisów, 5–6%. Mistrzem I ligi gracz w 28–47% sezonów. Klubów z mniej niż 15% wygranych: 3 z 58. Mediana wygranych graczy 29% → 39%.
- Mnożniki nowych klubów: I liga 1,0 / 0,95 / 0,9 / 0,85 / 0,8 / 0,75 / 0,65 / 0,55; II liga 1,08 / 1,0 / 0,95 / 0,9 / 0,8 / 0,7 / 0,6 / 0,5. Poniżej 1,10, żeby `club_need` nie wymagał um w II lidze.
- Do zrobienia na serwerze: nowe `lg` w `leagues`, przydział klubów w `league_tick` przy zmianie sezonu, `league_sync` i wybór klubu (nowi do II ligi), puchar kraju dla obu lig, Typer, `honours`, `europe_now` (tylko I liga), profil i wybór ligi na stronie.

## 2026-12-29 Zaproszenia (reguły 101, migracja 104)
- Link `/?z=kod` (7 znaków). Kod czeka w przeglądarce do rejestracji, trafia do danych konta (`inv`), a wyzwalacz `players_invite` łączy nowego piłkarza z zapraszającym. Starego konta nie da się podpiąć.
- Nagrody nalicza `invite_tick` (cron co 10 minut) przez `rewards`. Zapraszający: 300 um i 3 dni gry, 1000 um i 4 dni, 5000 um i 7 dni; najwyżej 10 znajomych na sezon (liczy się pierwszy próg). Znajomy: 100 um i klub (50 energii, 3 losowania), 1000 um (5 losowań).
- Dzień gry = ukończony trening tego dnia. `invite_net` trzyma tylko skróty adresów osób połączonych zaproszeniem, 60 dni. Gdy co najmniej połowa dni znajomego ma ten sam adres co zapraszający albo wcześniejszy zaproszony, nagroda zapraszającego czeka (`held`); od 2 takich kont ostrzeżenie do administratora. Ręczne odblokowanie: `update public.invites set okd = true where friend = …`.
- Nowe pola nagród w `inboxApply`: `en` (energia, do 200) i `kar` (pewna karta: 1 rzadka, 2 epicka).
- Strona `#zapros`: na komputerze ikona w górnym pasku, na telefonie w Menu. Polityka prywatności: wydanie 8 (`PRIV_VT`), regulamin bez zmian.

## 2026-12-29 Podpowiedź o zaniedbanych umiejętnościach
- `trGap()` w zwykłym Treningu: od 100 um, gdy idealny rozwój jest poniżej 60%. Pokazuje do trzech braków i potencjał po jednej pełnej kolejce (dobór jak w `fillPlan`). Wzór na potencjał bez zmian.
- Dotyczyło 16 z 77 aktywnych graczy od 100 um, 15 z nich poniżej 1500 um.

## 2026-12-29 Klub po odejściu właściciela (migracja 105)
- Dziedziczy tylko gracz z drużyny obecny w grze w ciągu ostatnich 4 dni, w innym razie klub wraca do komputera. Wcześniej klub mógł trafić do kogoś, kto nie zagląda do gry.
- Data przejęcia nie jest już ustawiana tydzień w przód. Przed zwolnieniem chroni nowego właściciela nieodebrana wiadomość (`heir_wait`, do 7 dni).
- Migracja 106: odziedziczony klub ma od razu siłę startową (zawodnicy komputera co najmniej 220), także zanim nowy właściciel się zaloguje. Wcześniej baza pokazywała im 1.

## 2026-12-29 Grafika zakładki Święta
- Lampki, padający śnieg i bombka usunięte. Baner (`img/swieta/baner.webp`, na telefonie `baner-m`) i pasek na Postaci (`pasek.webp`, `pasek-m`) to teraz jedna scena na całą szerokość. Ten sam baner jest w okienku świątecznym i na stronie głównej.

## 2026-12-29 Nowy wygląd kart legend (projekt gotowy, wstrzymany)
- Wybrany styl: realistyczna fotografia meczowa, prostokątna karta, kolor całej ramy według rzadkości (szara, niebieska, fioletowa, złota), flaga, nazwisko i cztery liczby w panelu na dole. Folia, która się mieni, tylko na legendarnej. Bez stylu fantasy.
- Talia w pojedynku: pięć podświetlonych szafek w szatni.
- Gotowe 4 z 50 kart (numery 3, 4, 5, 10) i tło szatni. Reszta i podmiana całego kompletu naraz dopiero na decyzję właściciela gry.

## 2026-12-29 Pasek świąt na Postaci i nowe karty
- Pasek świąt: `img/swieta/pasek-zima.webp` (komputer i tablet) i `pasek-zima-m.webp` (telefon, przezroczyste brzegi), tło #0d1f17, niższy niż wcześniej. Baner w zakładce Święta i na stronie głównej z tej samej sceny: `baner-zima.webp` (szeroki ekran), `baner-zima-m.webp` (do 1400 px i telefon), okienko z paczką: `okno-zima.webp`.
- Prezenty świąteczne: `zielony, kremowy, bordo, zloty, legenda, otwarty` w `img/swieta/` (matowy papier, satynowe wstążki). Za gwiazdki idą po kolei od najskromniejszego, paczka dnia `xmDc()`. Pozycja Święta w menu: zielona ze złotą kreską i złotym prezentem zamiast czerwonej z piłką w czapce.
- Karty legend, wersja druga: osobne obrazki bez liter, wspólna ramka dla klasy, a numer, flagę, nazwisko, liczby i ruszającą się folię rysuje gra. Gotowe złote 10 i 25, w planie pozostałe 48; podmiana całego kompletu naraz.

## 2026-12-29 Przegląd Miasta
- Wszystkie akcje Miasta przechodzą test `mia_ui.py`, serwer przez dobę bez błędów. Test wyglądu wszystkich zakładek na komputerze i telefonie: `build/mia2_ui.py`.
- Grający tego dnia (53): praca 31, karne 31, akcja 26, odpoczynek 26, trener gwiazd 26, laboratorium 23, karty 15, triki 14, sparing 7, zakup w sklepie 1. Akcja: 30% goli (27.12 było 22%). Karne: 70%. Laboratorium: średnio 86% planu.
- 38 z 47 graczy poniżej 500 um nie miało darmowego stroju, więc `kitBar` jest teraz także na Postaci i w zwykłym treningu, przed przypomnieniem o losowaniach.
- Kafle Miasta mają żółtą kropkę (`cityRdy`), gdy coś darmowego czeka: losowania, strój na start, pełny magazyn fabryki (71 z 93 miało pełny).
- Telefon: przyciski w panelach mają 36 px, w kaflach 32 px; kropki w zakładkach Kart nie wchodzą na nazwy.

## 2026-12-29 Sparingi od nowa (SQL 107)
- Powód: 65 klubów graczy, a 2–5 sparingów dziennie; z 37 zaproszeń przyjęto 5. Nagroda nie równoważyła 4% formy.
- Zasady: 1 sparing dziennie (liczy się tylko umówiony przez klub), bez utraty formy, zgranie +1. Poziom rywala `spar_lv`: do 0,9 siły łatwy, od 1,1 trudny; liczony ze składów przy pierwszym gwizdku (`spar_kick`, zapas 5%), więc osłabianie składu przy umawianiu nic nie daje. Nagrody `spar_rw`: wygrana 10/20/30 stawek i talent 1/2/5, z trudnym jeszcze 2 losowania.
- Klub gracza wyzywa się bez zgody (`pvp`), najwyżej 3 razy dziennie jeden klub. Wyzwany dostaje wynik w powiadomieniu, nie traci formy ani limitu i nie steruje tym meczem (`mlive` patrzy tylko na własne sparingi). Zaproszenia (`spar_invites`) wyłączone.
- Strona: `vMecz` ma Rywali (`sparDay`: trzech na dziś, zapamiętani do północy) i Historię, pełna lista pod przyciskiem. Zakładka Klub > Sparingi usunięta. Test `build/spn_ui.py`.

## 2026-12-29 Typer: przegląd po dwóch dniach
- 28.12: 26 graczy, 144 typy, połowa trafiona; 29.12: 27 graczy, 157 typów. 18 z 35 typowało w oba dni. Wyniki zgodne z ligą, żaden typ nie wszedł po gwizdku.
- SQL 108: przy równych punktach i trafieniach o miejscu decyduje, kto typował wcześniej (`tip_lead`), wcześniej decydował alfabet. Remisy są częste, bo wielu graczy bierze same najwyższe albo same najniższe punkty.

## 2026-12-29 Toplisty: przegląd
- SQL 109: `top_players` dolicza statystyki z nieodebranych wpisów (`rewards.d->'st'`), bo wizytówka gracza zmienia się dopiero po jego wejściu. Przed poprawką 48 graczy miało zaniżone liczby (mecze 242 zamiast 464, gole 124 zamiast 187).
- Nowe rankingi: Talent (`tal`) i Poziom sezonu (`sl`), panel „Inne rankingi” (Typer, Karty, Triki). Test `build/tpl_ui.py`.
- Do pamiętania: toplisty mieszczą 300 graczy (dziś 145). Przed około 250 graczami podnieść limit w `topInfo`.

## 2026-12-29 Kafle treningu: „cel” i „masz”
- Zgłoszenie gracza: „waga 30% · u Ciebie 66%” zrozumiał jako zachętę do dalszego trenowania najważniejszej umiejętności. Teraz: „cel 30% · masz 66%” i dopisek „za dużo” zamiast „masz zapas”.

## 2026-12-29 Zadania „Do zrobienia”: przegląd
Rdzeń 102, `core.js?v=112`, ui 528.
- Z 94 aktywnych kont 40 miało nieodebrane nagrody, a 24 nie odebrały jeszcze żadnej. Najczęściej gracze ze 100–500 um. Dlatego akcja `questall` (`claimAll`), przycisk „Odbierz wszystkie” i pasek `qsBar()` na Postaci oraz w zwykłym treningu.
- Wypłata jest w jednym miejscu: `questPay()`. `claimAll` powtarza listę, bo nagroda może domknąć następne zadanie.
- `qFit`: „Mistrz…” dla umiejętności bez wagi na pozycji gracza jest ukryty, dopóki gracz nie ma połowy pierwszego progu albo odebranego poziomu.
- Nowe zadanie `spar` (Król sparingów), licznik `S.spW` rośnie u gospodarza przy odbiorze wygranej. Liczy od dziś.
- Zadań za Typera i zaproszenia nie ma: dane są tylko w tabelach serwera.
- Toplisty: limit 500 kont zamiast 300.

## 2026-12-29 Puchar Świata reprezentacji, część 1 (SQL 110–116)
Ustalenia właściciela: nazwa „Puchar Świata” (bez oficjalnych nazw, logo i wzoru pucharu), bez eliminacji, turniej w przerwie po sezonie 2, 16 krajów, każdy gracz losuje raz (od 100 um), najlepszych 16 dostaje selekcjonerów. Zawodnicy komputera tylko wtedy, gdy zabraknie graczy.
- Baza: `nt_cfg` (open), `nt_teams`, `nt_squad`, `nt_matches`; funkcje `nt_info`, `nt_draw`, `nt_start`, `nt_coaches` (cron 3:41). Wejście: `api inv {nt:1}` (odczyt) i `api ntdraw`.
- Wylosowany kraj zastępuje `state.nat` i `pub.nat`, więc przy graczu widać tylko jego kadrę.
- Terminy (SQL 112, decyzja 29.12): turniej w czterodniowej przerwie po sezonie 2, 25–28 stycznia. Poniedziałek i wtorek kolejki 1–2 (18:00–21:30, każdy mecz o innej godzinie), środa kolejka 3 i ćwierćfinały, czwartek półfinały 19:00 i 19:30, mecz o 3. miejsce 20:15 (SQL 115), finał 21:00.
- DO ZROBIENIA przed 24 stycznia: sezon 3 zaczyna się 29 stycznia, a nie 25. Przerwa po każdym parzystym sezonie musi przesunąć ligę (`league_schedule`), puchary, sezon kart i Drogę do legendy (`KSEZ0`, `KSEZ_DAYS`, `cardSeason` w core i odpowiedniki w bazie) oraz nagrody zależne od sezonu.
- DO ZROBIENIA: typowanie meczów Pucharu Świata w Typerze, żeby w przerwie grali też ci, którzy odpadli.
- Turniej co dwa sezony (po 2, 4, 6…), za każdym razem inny gospodarz i nowe losowanie kadr.
- Gospodarz sezonu 2: Polska (`nt_cfg.host`), gra mecz otwarcia; miasta w `nt_matches.city`.
- Siła kadry = suma potencjału jedenastki / 11 (`ntXI`). `nt_pick` (SQL 116) wyrównuje sumę potencjału: mocny gracz trafia do najsłabszej kadry, słabszy na brakującą pozycję. Z kadry nie można odejść. Nagrody w `NTPZ` (ui.js); serwer musi mieć te same. Mistrz z kompletem zwycięstw: 1680 stawek, 223 talentu, 13 losowań i karta legendarna (mistrz ligi ma około 2100 stawek i 500 talentu za 15 dni). Jedenastka 100%, ławka 50%, selekcjoner zawsze 100% i osobny puchar; tylko gracze aktywni w ostatnich 3 dniach.
- Puchar jest (`img/puchary/swiata.webp`, `swiata-m.webp`). Medale: `img/medale/n1..n3.webp`. Czeka: logo turnieju od właściciela.
- Podział (SQL 113, rdzeń 103): `nt_tick` co 5 minut sam przydziela kadry graczom od 100 um, od drugiego dnia gry, aktywnym w ostatnich 3 dniach: brakująca pozycja, liczba graczy, potencjał. Selekcjoner może zwolnić miejsce kogoś, kto nie gra 3 dni (`ntkick`), po 5 dniach zwalnia się samo. Kadry zamykają się 24 stycznia o 22:00.
- Kraju nie wybiera się już przy zakładaniu konta; `S.nat` wpisuje tylko baza. Okno „Odkryj swoją kadrę”: `ntPop`, `ntShow`, znacznik `jd-nt` w przeglądarce.
- Przed turniejem: zawodnicy komputera na wolnych miejscach mają wyrównać siły (słabsza kadra dostaje mocniejszych).
- Wygląd zakładki: własne barwy w `.ntv,.ntp` (złoto, bordo, kość słoniowa), tablica meczu `.ntsb` z flagami po bokach. Własny projekt, bez oficjalnych znaków i wzorów turnieju.
- Skład kadry: plansza `.ntlu` w `ntProfile()` (lista 1–11, selekcjoner, boisko). Ustawienie dobiera się samo tak, żeby zmieścić najwięcej graczy na ich pozycjach; docelowo wybiera selekcjoner.
- Profil reprezentacji: `ntProfile()` (Profil, Kadra, Mecze) w układzie profilu klubu; otwiera go kliknięcie kraju (`ntc`).
- Selekcjonerzy zamrożeni 29.12 w `nt_teams.plan` (SQL 114): podgląd i `nt_start` biorą ich stamtąd.
- OTWARTE 29.12.2026: `nt_start()` i `NT_OPEN=true`. Menu „Kadra” pod „Klub” (`#kadra`) otwiera własną reprezentację.
- Skład selekcjonera (SQL 118): `nt_teams.lineup` {f, x: 11 miejsc BR, OBR, POM, NAP}, akcja `ntline`. Wolne miejsca uzupełnia najmocniejszy rezerwowy z tej pozycji, gracz nie na swojej pozycji daje 0,75 potencjału. Silnik meczów na serwerze musi liczyć tak samo jak `ntFill`/`ntXI` w ui.js. Przed meczami dodać blokadę zmian na czas meczu i taktykę.
- PRZED 25 STYCZNIA: silnik meczów kadr, powołania i taktyka selekcjonera, nagrody, tabele grup, awans do par (`hl`, `al`); około 20 stycznia policzyć graczy i zdecydować o zawodnikach komputera.

## Zmiana ustawienia w trakcie meczu (29.12.2026, SQL 119)
- Akcja `mlive` {t:'tx', fm:'4-3-3'}: wspólny limit trzech zmian taktyki, tylko na ten mecz. `match_refm` rozstawia zawodników, `match_resim` przelicza mecz.
- Protokół: `[minuta, strona, 'fm', nowe, [numery w nowej kolejności], poprzednie]`, a `sim.fm` to ustawienie po wszystkich zmianach. W ui.js ustawienie w danej minucie zawsze przez `mFm`/`mCn`, nigdy prosto z `D.fm`.

## Gwiazdki talentu (decyzja właściciela 29.12.2026, start 10.01.2027 razem z sezonem 2)
- Progi talentu: 150, 300, 500, 800, 1200, 2000, 3000, 4500, 6000, 8000. Każdy daje jedną gwiazdkę, talent się nie wydaje i mnożnik treningu zostaje.
- Trzy ścieżki po 5 poziomów, gwiazdka za poziom: Trening (treningi krótsze i tańsze o 3%), Boisko (wolniejsze męczenie się w meczu i mniejszy spadek formy), Kariera (2% więcej z pracy i od sponsora, 5 więcej maksymalnej energii).
- 10 gwiazdek na 15 miejsc, wybór można zmienić raz w sezonie, gwiazdki widać na profilu. Zakładka Talent: na górze gwiazdki i pasek do następnej, niżej źródła talentu.
- Zrobione 29.12 (core 104, ui 551): `tsAdd`, `tsReset`, `S.ts`, `S.tsS`, stałe `TST`, `TS_K`. Włącza się samo przy `cardSeason()>=2` (10.01.2027), do tego czasu ekran widzi tylko administracja (`tsShow`). Ścieżka Boisko: forma wraca 5% szybciej za poziom i Kondycja w meczu liczy się 8% mocniej (zamiast mniejszego spadku formy, bo spadek liczy baza). Na profil idzie `pub.ts`.
- Symulacja 180 dni gracza, który robi wszystko: 1,131 mln um bez gwiazdek, 1,143 z gwiazdkami (+1%).
- Do zrobienia 10.01: wpis w aktualnościach.

## Skiny i wygląd zawodnika (decyzja właściciela 30.12.2026, wdrożone)
- Skiny zakłada się tylko w Postaci, w zakładce Skiny (nie w Szatni, decyzja właściciela). Komunikat z core o Szatni poprawia `showToast`; przy następnej zmianie core wpisać tam właściwy tekst.
- Wybór twarzy („Wygląd”) jest tylko w Szatni, nie w zakładce Skiny (decyzja właściciela).
- Skin zmienia tylko wygląd postaci w Szatni i na profilu, um ze sprzętu zostaje. Zdobywa się go w grze, nie kupuje. Bez skrzynek i losowania.
- Pionier: dla każdego z sezonu 1, za trzy lekkie zadania do 9 stycznia (`PIO` w core.js: 10 treningów, 40 energii w pracy, 5 karnych). Postęp `S.pio`, zdobyte `S.skn`, założony `S.skin`. Po sezonie 1 nie da się go zdobyć.
- Pięć postaci do wyboru (`S.fig` 0–4), w Szatni za darmo i przy zakładaniu konta. Grafiki: `img/postac/p1–p4.webp`, miniatury `t0–t4.webp`, postać 0 to `img/sprzet/manekin.webp`.
- Każdy skin ma pięć plików: `img/skiny/<id>.webp` i `<id>-1..4.webp`, kadr 887 × 1774. Inni gracze widzą go dzięki polom `fg` i `sn` w wizytówce.
- Kolekcja (Postać → Skiny i zakładka Skiny na profilu, wdrożone 30.12): koszulka w drewnianej gablocie za szybą, na tabliczce nazwa i numer zdobywcy (kolejność z dat `ss` w toplistach), obok data zdobycia (`S.skA`), liczba posiadaczy i termin. Pod spodem trzy zbliżenia detali, u siebie także puste gabloty.
- Koszulka w gablocie musi leżeć na płasko, bez śladu ciała (decyzja właściciela). Płaskie ramki i małe rozmyte wycinki odrzucone.
- Dodatkowe pliki skina: `<id>-g.webp` (gablota z koszulką, 780 × 991) i `<id>-d1..3.webp` (detale, 504 × 680). `gablota.webp` to pusta gablota. Składanie: `plaska.py`, potem `gablota2.py`.
- Nowy skin: jedna grafika na postaci 0, resztę składa skrypt `ubierz.py` (strój z grafiki, ciało z innej postaci).


## Drużyna sezonu i Drużyna dnia (decyzja właściciela 30.12.2026)
- Nazwa zmieniona z „Jedenastka sezonu”, bo myliła się z nazwą gry (właściciel, 30.12). Skin i tabliczka: „Drużyna sezonu”.
- Wdrożone: SQL 121 (`xi_tick` co 5 minut, `xi_info`, tabele `xi_*`), dwie zakładki Rozgrywki → Liga: Drużyna dnia (`lgTab` jd) i Drużyna sezonu (j), widok `vXi`, Drużyna dnia z nagrodą talent +15 i 1 losowanie od 30 grudnia.
- DO ZROBIENIA do 9 stycznia: zamknięcie sezonu (zapis jedenastki, nagroda ze skinem przez `inboxApply`, potrzebna zmiana core), znaczek XI przy nazwie, licznik jedenastek dnia na profilu, uroczyste odsłonięcie składu.
- Rzadki skin dla dokładnie 11 graczy na sezon, ze wszystkich lig, 4-3-3. Bez zawodników komputera i bez konta administratora.
- Punkty z meczów ligi: gol 4, asysta 3, odbiór obrońcy 1, obrona bramkarza 1, czyste konto bramkarza i obrońcy 4. Porównanie tylko w obrębie pozycji. Remis: mniej meczów, potem więcej wygranych.
- Warunki: 15 z 30 kolejek na swojej pozycji i 10 z 15 dni z grą (w sezonie 1 licząc od ogłoszenia 6 dni), bo mecze liczą się też nieobecnym.
- Próba na 8 kolejkach sezonu 1 (90 graczy): sama liczba czystych kont zależała od siły klubu, z obronami bramkarz z 8% wygranych jest drugi. Jedenastka dnia objęła 28 osób w 4 dni, 17 z nich poza jedenastką sezonu.
- Jedenastka dnia po meczach o 21:30: mała nagroda i licznik na profilu. Znaczek XI przy nazwie przez następny sezon. Ogłoszenie po ostatniej kolejce, od bramkarza do napastników.
- Skin `pionier`, wersja 2 (30.12 wieczorem): bez ukośnego pasa, ciepła biel, stare złoto tylko w zagnieceniach materiału, „SEZON 1” na lewej nogawce (herb po prawej u góry). Ten sam odcień na postaciach i w gablocie. Pliki: `img/skiny/pionier*.webp`, `pionier-g.webp`, `img/nowosci/{pionier,n1230}.webp`; po podmianie grafiki podbija się `?v=` w `ui.js`.
- Skin `xi` (grafiki gotowe 30.12): bordo, jedenaście złotych pasków, kołnierzyk z dwoma guzikami, haft XI z laurem, koniakowe korki. Zamknięta gablota jest w zakładce Skiny u każdego. Bez przymierzania: na zawodniku widać tylko zdobyty skin (decyzja właściciela). Kolejny tytuł to gwiazdka, nie nowy skin.
- Skrypty grafiki: `xi_herb.py`, `wytnij_xi.py`, `ubierz_xi.py`, `plaska_xi.py`, `gablota2.py`. Każdą grafikę oglądać w dużym powiększeniu na ciemnym i jaskrawym tle, zanim trafi do gry.
- Uwaga: `league_stats` zwraca tylko 15 pierwszych w klasyfikacji razem z komputerem, więc do jedenastki potrzebna osobna funkcja.

## Zakładki i spóźnione grafiki (30.12.2026)
- Po wyjściu z zakładki jej podzakładka wraca do głównego widoku (`SUBR`, `subGo` w ui.js). Nowa podzakładka = nowy wpis w `SUBR`. Czat celowo pamięta pokój.
- Obrazki pobierane z wyprzedzeniem: `img/lista.json`. Po każdej zmianie numeru wersji obrazka (`?v=`) trzeba ją zbudować od nowa (`build/imgs_ui.py`), inaczej gra pobiera stare adresy.
- Testy: `prz_ui.py` (spóźnione obrazki i nachodzący tekst), `lat_ui.py` i `zim_ui.py` (tekst spóźniony albo skaczący), `sub_ui.py` (powrót do zakładki).

## Puchar Świata: wygląd (30.12.2026, decyzja właściciela)
- Płaska grafika jak z drukowanych materiałów: bordo, papier, jeden żółty. Bez złotych gradientów, połysku, ozdobnych kresek i trapezów. Nagłówek jest cienki, taki sam jak w Pucharze Mistrzów (`.trhd`): puchar, tytuł i cztery liczby. Bez szalików i bez tablicy grup, bo grupy są niżej w zakładce. Znaki na flagach (szachownica Chorwacji, gwiazda Senegalu itd.) są w `FLX` w ui.js.
- Złoty puchar i medale zostają tylko w Nagrodach (i w gablocie), bo mają się tam wyróżniać.

## Okno „Co nowego w grze” (30.12.2026)
- Pokazuje się raz na konto (`nwCheck`, `nwShow`, klucz `NW_K` w `player_seen` przez `seen_first`, SQL 123), kontom młodszym niż dzień wcale. Znika 8 stycznia (`NW_END`). Okno Discorda czeka, aż gracz zobaczy nowości.
- Następne okno: nowy klucz `n` + miesiąc i dzień w `NW_K` i w `seen_first`, nowa lista `NW_L`, baner `img/nowosci/<klucz>.webp` (1120 × 520).

## Układy ekranów (30.12)
- Nowe klasy CSS zawsze najpierw sprawdzić, czy nazwa nie jest już zajęta (`grep`). 30.12 `.skz` ze Skinów rozjechało tabelę zawodników w Składzie; Skiny mają teraz `.skph` i `.sktx`.
- Przegląd wszystkich zakładek naraz: test `uk_ui.py` (grupy a, t, z, l, k, i, m, n, dowolna szerokość).
- Zasada: na szerokim ekranie krótkie bloki stoją obok siebie (`.tr3`, `.rznl`, `.eu2`), a wolne miejsce w siatce treningu wypełnia Obóz talentów (`.tcamp`).

## Strona główna: nowy układ (30.12, zastępuje układ z 24 i 26 grudnia)
- Jeden rytm: każda sekcja to `.hps` (tytuł na środku, ta sama szerokość co wejście, dwa tła na zmianę `.hpa` i `.hpb`). Kolejność: wejście, wąski pasek Świąt, Zobacz grę (8 ekranów, `SHOW`), Co robisz w grze (6 równych kafli i 4 powody), Teraz w grze (ranking i wyniki ligi obok siebie, `#pub-live`), Aktualności, Zagraj dziś, odnośniki.
- Zielony przycisk zakładania konta jest w trzech miejscach strony: na wejściu, po kaflach i na końcu, a do 6 stycznia także w pasku Świąt. Nie dokładać go do każdej sekcji.
- Test: `lp_ui.py` (sześć szerokości) i `pub_ui.py` (O grze, Poradnik, Aktualności, Ranking, okno konta).

## Strona główna: tła sekcji (30.12)
Sąsiednie sekcje nigdy nie mają tego samego tła: „Zobacz grę” wzór `img/tla/ciemne.webp` (smugi i cienkie ukośne kreski po bokach), „Co robisz w grze” jaśniejsza zieleń z grupami ukośnych kresek `img/tla/kreski.webp`, „Teraz w grze” przyciemnione `img/mecz/tlo-stadion.webp`, „Aktualności” ten sam wzór w lustrze, „Zagraj dziś” stadion strony. Bez linii boiska w tle.

## Okno konta (30.12)
Herb, tytuł, pola, jeden przycisk. Bez zakładek i bez napisu o stanie serwera (pojawia się tylko przy awarii). Cloudflare Turnstile w trybie `interaction-only`: widać go wyłącznie wtedy, gdy trzeba coś kliknąć, a `authSubmit` czeka na wynik do 15 sekund. Test: `au_ui.py`, `au2_ui.py`.

## Logowanie przez Google (30.12, włączone)

Google odrzuca logowanie w przeglądarkach wbudowanych w aplikacje (Facebook, Instagram, Messenger, TikTok; `G_APP` w ui.js). Na Androidzie przycisk otwiera wtedy Chrome (`googleOut`, adres `?wejdz=google`, z kodem zaproszenia) i od razu wybór konta Google; gdy się nie uda, jest podpowiedź. Na iPhonie przycisku nie ma. Test: `ga_ui.py`.
`GOOGLE_LIVE` w `ui.js` włącza przycisk i zapisy w polityce prywatności (wydanie 9). Nowe konto z Google dostaje ekran „Prawie gotowe” ze zgodami (`needOk`), a zapis idzie do danych konta tak jak przy zwykłej rejestracji, razem z kodem zaproszenia. Konta na ten sam adres e-mail Supabase łączy samo. Do zrobienia: nazwa gry zamiast technicznego adresu w oknie Google (weryfikacja marki). Test: `gg_ui.py`.

## Wygląd „kafle” (30.12)
- Style na końcu index.html, między znacznikami `/* KAFLE */` i `/* /KAFLE */`; źródło roboczo w build/kaf/game.css (wkłada `wstaw.py`).
- Kafelek = pasek tytułu + zdjęcie w cieniu (`--ph`, `--pp`, dobierane po `#view[data-t][data-s]`) + półprzezroczyste wiersze. Jeden wzór przycisków i zakładek w całej grze, Puchar Świata ma ten sam układ w bordo i złocie.
- Zakładki z podstronami: `rolTabs()` (mysz: najechanie, klik otwiera pierwszą podstronę; dotyk i klawiatura: klik rozwija).
- Górny pasek i stopka stoją w miejscu, pod nimi `.hbg` z tym samym nieruchomym tłem, więc treść jest równo ucięta. Skos liczy `headCut()`.
- Telefon: trzy liczby naraz, reszta po przesunięciu; profil z um; menu wysuwane z lewej (`navSet`, klasa `railopen`); dolny pasek ma pięć skrótów, bez „Menu”.
- Zdjęcia kafelków (`KFOTO`) pobierają się po wejściu do gry; `kfw` trzyma kafelki ciemne, aż zdjęcie jest gotowe.
- Przy zmianie sezonu na letni trzeba zmienić też tło w `.hbg i`.
- Zrzuty z gry są tylko układem odniesienia, niczego nie kopiujemy z innych gier.

- **Czcionka (30.12, ui 596):** Open Sans wszędzie (tekst i tytuły), pliki `fonts/open-sans*.woff2` robi skrypt `fnt/zrob.py`. Stare pliki Barlow i Big Shoulders zostają kilka dni dla osób z otwartą starą wersją, potem do usunięcia. Toplisty bez zdjęcia w tle.

- **Czat (30.12, ui 597):** pole do pisania u góry, najnowsze wiadomości na wierzchu, wiersze `.cwr` (twarz albo avatar, um i klub z `TOP`), bez zdjęcia w tle. Test `cw_ui.py`.

- **Um razem ze sprzętem (30.12, ui 599):** profil gracza (łącznie i każda umiejętność, `gb` w `playerProfile` musi liczyć jak `bonus()` w rdzeniu; test `pu_ui.py`) i czat. Od ui 601 też toplista, strona główna i kadry (`umS` w ui.js, `um_all` w bazie, SQL 125–126). Bez sprzętu zostają: przyrost tygodniowy, progi wymagań (np. od 100 um), zaproszenia i pensje.

- **Zdjęcia kafli (30.12, ui 600):** sześć umiejętności ma własne kadry `img/tla/um-*.webp` (pocięte z arkusza 2×3, lewa strona przechodzi w przezroczystość, zdjęcie stoi pod paskiem nazwy). Czekają arkusze: reszta Treningu i 12 kafli Miasta.
- **Zdjęcia, ciąg dalszy (ui 601):** `um-obrona/podania/dosrodkowania`, `tr-oboz`, `tr-dzis`, `ms-akcja/lab/karty/praca/karne/pojedynek`. Brakuje: bronienie (bramkarz był odwrócony), gwiazdy, sklep, fabryka, dom, bank, rynek.
- **Miasto (ui 602):** decyzja właściciela: wszystkie kafle mają jedno wspólne tło `miasto-kafel.webp` (miasto po lewej, w prawo gładka zieleń). Zdjęcia `ms-*` są tłem wewnątrz zakładek. Od ui 605 widok z góry (`miasto-kafel.webp?v=2`, wnętrze zakładek `miasto-gora.webp`). Brakuje: bramkarz do Bronienia, arkusz Klub, arkusz Postać i rozgrywki.
- **Karty (ui 604):** wszystkie zakładki kart bez zdjęcia i bez czerni, przez okna widać stadion (jak toplisty i czat).
- **Ikony (ui 606):** górny pasek i małe ikony przy nagrodach są płaskie (`img/nag/p-*.svg`), bo błyszczące wyglądały sztucznie. Duże ikony (umiejętności, Miasto, Droga do legendy) zostały, czekają na decyzję.
- **Klub (ui 607):** zdjęcia `kl-*` (klub, taktyka, stadion, budowa, finanse, kibice). Od ui 608 ikony paska i nagród to zestaw wektorowy z ChatGPT (`img/nag/p-*.webp`, wycina `kaf/ikony.py`).
- **Kolory pucharów (ui 609):** Mistrzów granat ze srebrem, Europejski miedź, Świata bordo. `#view[data-t=europa][data-s=lm|le]`.
- Duże ikony w sześciokątach zostają (decyzja właściciela 30.12).
- **Tła pucharów (ui 610):** `pu-mistrzow.webp`, `pu-europejski.webp`. Czekają: liga i puchar kraju (prompt wysłany 30.12).
- **Zasada okien (30.12, ui 611, decyzja właściciela):** w zakładce jedno zdjęcie, w pierwszym oknie od góry (`.hb`, `heroMark`), reszta okien lekko przezroczysta. Każde pierwsze okno ma pasek z nazwą (`heroBar`, `heroT`). Wyjątki: Postać i Trening zostają ze zdjęciami na kaflach, Umiejętności na profilu mają zdjęcie, okno z nazwiskiem na profilu i okno klubu z herbem są przezroczyste, toplisty, czat i karty nie mają wcale, kafle Miasta wspólne tło.
- Górne zdjęcie najwyżej 1000 px szerokości przy prawej krawędzi (ui 616), żeby nie było rozmazane. Trofea w Karierze i Historii klubu bez zdjęcia, czekają na gablotę z ChatGPT. Szerokie banery: środkowy pasek 270 px z obrazka 1536×1024 (tak jak `droga.webp`).
- **Banery `pas-*` (ui 620):** typer, zadania, talent, trening, sparing, sklep. Zdjęcie stoi pod paskiem nazwy na wysokość okna przy prawej krawędzi. Sponsorzy: zdjęcie tylko w górnym oknie z podpisanym sponsorem, kafelki bez zdjęć (ui 621). Czekają: gablota na trofea, ligi, puchar kraju, bramkarz.
- **Typer (ui 622):** zdjęcie na całe okno razem z nazwą, jak w pucharach.
- **Górne okna na całą szerokość (ui 623, decyzja właściciela):** Typer, Trening, Sparing, Sklep, Zadania, Talent: zdjęcie `pas-*-c.webp` na całej powierzchni, nazwa na zdjęciu, bez osobnego paska.
- **Puchar Świata i Puchar kraju (ui 624):** `pu-swiata.webp?v=2` (bez flag, usuwa je `kaf/ps_bez_flag.py`), `pu-kraj.webp`; Puchar kraju czarno-złoty, ma baner z rundą i losem mojego klubu.

### 31.12 (ui 626)
- Puchar Świata: nowe tło bez flag. Strona główna, galeria i podstrony: wszystkie zrzuty zrobione od nowa w nowym wyglądzie, na letnim stadionie (bez śniegu), z twarzą postaci.
- Trwający mecz (sparing, liga) zostaje na nocnym stadionie, bez zdjęcia z zakładki. Przy „Odbierz” w górnym pasku widać poziom i pasek XP.
- (ui 627) Wybór ligi: sześć kafelków z flagą, „Liga 1” i kibicami w barwach kraju (`img/tla/lg-*.webp`); bez lidera (decyzja właściciela). Gdy dojdą drugie ligi, obok „1” dochodzi „2”. Puchar kraju: te same kafelki bez numeru, a baner u góry z kibicami danego kraju (`img/tla/pk-*.webp`). Osobnego banera ligi nie robimy.
- (ui 628) Kolory kraju w Lidze (tabela, statystyki, nagrody, kluby) i Pucharze kraju: PL czerwony, EN stalowobiały, ES złotopomarańczowy, IT zielony, DE czarno-złoty, FR niebieski (`#view[data-k]`, zmienne w game.css). Drużyna dnia/sezonu, profil klubu i mecz zostają zielone.
- (ui 629) Gwiazdki klasy klubu jaśniejsze, bez cienia tekstu. Koszulka w barwach klubu zamiast okrągłego avatara w górnym pasku: czekamy na grafikę (6 wzorów biało-niebieskich, przebarwianych kodem pod klub), herb na piersi, bez klubu zielona; własne zdjęcia zostają w profilu i na czacie.

### 31.12 rano (ui 630): przegląd po zmianie wyglądu
- 65 ekranów na 1920, 1366, 1024, 820, 844×390, 390 i 360 px: nic nie wystaje, żaden obrazek nie brakuje. Poprawione: śnieg w tle przygaszony (czytelność okien), zakładki kart 3×2 na telefonie, tabela Historii klubu i ceny treningu na wąskich telefonach.
- Silnik meczowy: czyta potencjał, siłę klubu i umiejętności, nie kolumnę „um ze sprzętem” z toplist. Potencjał u wszystkich graczy mieści się we wzorze (sprzęt liczony raz). Przy równych siłach faworyt 48%, remis 23%, niespodzianka 29%; od 2,5× przewagi wygrywa 99%.
- 39% meczów to ponad sześciokrotna różnica sił, dlatego rośnie liczba goli (3,2 → 3,7). Odpowiedzią są dwie ligi w kraju od sezonu 2.
- Gracze: następnego dnia wraca ok. 36–40%. Kluby, które wygrały co najmniej połowę meczów w pierwsze 2 dni, mają 55% aktywnych właścicieli, pozostałe 22–27%.
- (ui 631, zasady 107) Pierwsze kroki wydłużone z 8 do 13, do 1000 um: pełna kolejka (+50 energii), 500 um (+50), ustaw skład (+50), wróć jutro (3 losowania), 1000 um (5 losowań). Powód: spośród kont z 25–29.12 poniżej 1000 um odeszło 73 z 81, powyżej 2 z 29. Kto skończył starą listę i ma 1000 um, ma ją zakończoną. Sprawdzić powroty nowych ok. 5 stycznia.
- (ui 633) Dymek z liczbą graczy w prawym dolnym rogu, tylko dla administratora: odświeża się tylko po kliknięciu (decyzja właściciela), „–” zwija. Funkcja `players_count` każdemu innemu zwraca null.
- (ui 634, zasady 108) Zadanie „Mecenas klubu”: suma wpłat do budżetu klubu (własnego albo tego, w którym się gra), progi 10 tys., 100 tys., 500 tys., 2,5 mln, 10 mln, 50 mln €, nagroda 15–700 talentu. Licznik `S.donT`; właścicielom zaliczone wpłaty widoczne jeszcze w wydarzeniach klubu. Wpłat nie da się cofnąć, więc zadania nie da się nakręcić tymi samymi pieniędzmi.
- (ui 636) Pole Cloudflare w formularzach konta zawsze widoczne, tak jak od 21.12 do 30.12 18:38 (decyzja właściciela; tryb `interaction-only` wycofany). Gdy ktoś kliknie bez zaznaczenia, pole się podświetla, a po zaznaczeniu formularz idzie dalej sam. Po błędzie hasło i zgody zostają. Anonimowy licznik kroków `signup_steps` (godzina, rodzaj przeglądarki, krok; bez danych osób). Google zostaje obok maila: w aplikacji Facebooka na iPhonie Google nie działa.

- (31.12) Nowe szablony czterech maili w `supabase/emails`: baner ze stadionem, herbem i piłkarzami, duży przycisk, trzy kroki ze zdjęciami, bez wypisanego długiego adresu. Obrazki w `img/mail`. Wklejone w Supabase 31.12 o 10:52 (wszystkie cztery).
- Supabase zapowiada prace techniczne 6 stycznia 14:00–16:00 (możliwe krótkie przerwy); w tym czasie trwają mecze popołudniowe. Sprawdzić przed i po.
- (ui 637, 31.12) Numer w stopce: 1.0 (decyzja właściciela). Regulamin i polityka nadal mówią o wersji beta do 9 stycznia; zmiana czeka na zgodę i zapowiedź najpóźniej 2 stycznia.
- (31.12) Druga reklama „Stwórz piłkarza”: zrzut szatni ze skinem Pionier w telefonie na murawie, bez dorabianych scen (skrypt poza repo). Decyzja właściciela: 60 zł dziennie, dotychczasowa leci dalej, dopóki nowa się nie rozkręci. Porównanie: „Stwórz piłkarza. Zostań legendą” 2,55% kliknięć i ok. 2 zł za konto, „Przejmij klub” 1,28% i ok. 4 zł.
- (31.12 13:15) Reklama „Szatnia, stwórz piłkarza” opublikowana na polecenie właściciela: osobny zestaw „Polska 18-40, stwórz piłkarza” w tej samej kampanii, 60 zł dziennie do 4 stycznia 19:34, trzy teksty, dwa nagłówki, przycisk „Zarejestruj się”, pole o AI zaznaczone (tło z czata). Ocena najwcześniej 2 stycznia; do tego czasu bez zmian. Koszt konta liczyć z bazy, bo reklama nie mierzy rejestracji.
- (ui 640, 31.12) Laboratorium formy w stylu kafli z Treningu: belka z nazwą, sześciokąt, duża liczba punktów, wybrane ćwiczenia z zieloną belką i numerem, pusty krok ze złotą ramką; na telefonie ćwiczenia po dwa w rzędzie. Klasy `.lcd` (ćwiczenia) i `.lsl` (plan) zastąpiły `.lbc` i `.labs`. Test: `lab_ui.py`, `lab3_ui.py`.

## 2026-12-31 Druga liga w sezonie 2: pierwsza wersja (zastąpiona analizą niżej)
- Stan po 11 z 30 kolejek: miejsca 9–16 to 46 klubów graczy na 48, miejsca 1–8 to 24 kluby graczy i 24 komputera. Różnica 8.–9. miejsce to 0–2 pkt. Kluby graczy wygrywają średnio 36% meczów, 10 z 70 mniej niż 15%, 5 bez wygranej. Wolne kluby: 2, do przejęcia po nieobecnych: 8, 18 właścicieli nie było ponad 3 dni.
- Liga 1: miejsca 1–8 i 8 klubów komputera; Liga 2: miejsca 9–16 i 8 nowych klubów komputera o podobnej sile. Nowi gracze zaczynają w Lidze 2.
- Przedsezon 3–9 stycznia: nowe kluby Ligi 2 do przejęcia wcześniej, z treningiem, składem, stadionem i sparingami, bez ligi do 10 stycznia.
- Od końca sezonu 2: miejsca 1–2 Ligi 2 w górę, 3–6 baraże o trzecie miejsce (25–28 stycznia, w przerwie na Puchar Świata), trzy kluby spadają. Komputer nie blokuje awansu.
- Nagrody: mistrz Ligi 2 mniej więcej jak 5.–6. miejsce w Lidze 1; do policzenia w symulacji ekonomii. Puchar kraju dla 32 klubów. Puchary międzynarodowe tylko z Ligi 1.
- Nieobecny właściciel sam w klubie: po 2 dniach prowadzi asystent (skład, zmęczenie), od 4 dni klub do przejęcia (jak dziś) i siła w meczach dociąga do środka ligi, po 7 dniach albo na koniec sezonu klub bierze komputer. Dorobek zapisany, właściciel nie dostaje nagród za mecze asystenta. Do sprawdzenia w kodzie: co dziś robi skład nieobecnego.

## 2026-12-31 wieczór: pełna analiza lig (tylko odczyt, symulacja `build/liga2/sym*.py`)
- Siły klubów graczy: od 167 do 22 199. Dziewięć ma ponad 9000, około 45 poniżej 1000. Mecze sezonu 1 (528): przy przewadze ponad 3 razy faworyt wygrywa 99%, 2–3 razy 95%, do 1,2 razy 53%. 282 z 528 meczów miało przewagę ponad 3 razy.
- Główna przyczyna to komputer, który goni lidera (mnożnik od 1,05), a nie sama liczba lig. Szacunek na dzisiejszych siłach: teraz 17 z 70 klubów graczy wygrywa mniej niż 15% meczów; dwie ligi z tabeli i komputer jak w planie z 28 grudnia: 13 z 70; jedna liga i komputer o sile zbliżonej do graczy: 3 z 70; dwie ligi (6 najlepszych klubów graczy z kraju w Lidze 1) i taki komputer: 2 z 94, wyrównanych meczów 63% zamiast 29%.
- Przy podziale „miejsca 1–8” w Lidze 1 byłoby po czterech graczy na kraj. Rekomendacja: sześć najlepszych klubów graczy z tabeli kraju w Lidze 1, reszta i nowi w Lidze 2.
- Runda rewanżowa zaczyna się od 16. kolejki (2 stycznia o 18:00): uczciwy moment na zmianę siły komputera, bo każdy gra z każdym drugi raz.
- Nieobecny właściciel: skład układa się sam i forma wraca, ale poziom klubu (`cs`) stoi. Asystent po 2 dniach niepotrzebny; potrzebny rozwój poziomu w `club_team_try` i `league_strength`.
- Serwer: liga jest parametrem (`lg`), 38 funkcji jej używa, trzy mają wpisane kraje (`market_api`, `league_info`, `club_pick_in`). `league_tick` najdłużej 2,1 s. Puchar 32 klubów wymaga piątego terminu. `club_pick_in` pokazuje tylko kluby z najbliższym meczem, więc przedsezon wymaga zmiany.
- Nagrody Ligi 2, propozycja (stawki): 400 / 300 / 180 (3–6) / 90 (7–12) / 40. Do przeliczenia: słabszy komputer oznacza więcej wygranych i nagród dla graczy.

## Zmiana zawodnika na inną pozycję w trakcie meczu (31.12.2026, SQL 130, ui 642, decyzja właściciela)
- Zawodnik komputera z ławki może wejść za każdego z pola, tak samo jak gracz. Nie na swojej pozycji gra z 75% siły (`bench_in`) i z umiejętnościami pozycji, na której stoi. Bramkarz nie schodzi i nie wchodzi w pole.
- Ta sama strata dotyczy teraz zmiany po kontuzji, gdy na ławce nie ma nikogo z tej pozycji.
- Zmiana ustawienia po takiej zmianie liczy pozycję tego, kto teraz gra: obrońca wpuszczony za napastnika przejdzie w 5-3-2 do obrony i odzyska pełną siłę (`match_resim`).
- Ekran: podświetleni rezerwowi są na swojej pozycji, pomarańczowa plakietka to siła już po stracie. Test: `np_ui.py`.
- Sprawdzone: 24 przeliczenia z tym samym ziarnem dały identyczny wynik przed zmianą i po niej.
- Skład przed meczem działa tak samo (SQL 131, ui 643): każdy zawodnik z pola może stanąć w obronie, pomocy albo ataku, także dwóch z boiska może się zamienić liniami. W bramce tylko bramkarz.
- Świadomy wybór innej linii zapisany jest w numerze w `pub.lx`: zawodnik komputera 999999000 + linia*100 + numer, gracz 900000000 + linia*10000000 + pid (linia 1 obrona, 2 pomoc, 3 atak). Zwykły numer oznacza grę na swojej pozycji. Czyta to `club_team_try`, pisze `xiCode` w ui.js. Test: `sk2_ui.py`. Składy i siły wszystkich 97 klubów przed zmianą i po niej były identyczne.
- Kara za grę nie na swojej pozycji: **65% siły** (decyzja właściciela 31.12, SQL 132, ui 644). Jedna wartość na serwerze: `public.off_pos()`, na ekranie `OFFP` w ui.js; przy zmianie poprawić obie oraz teksty.
- Kolor karty zawsze pokazuje prawdziwą pozycję zawodnika, także gdy gra w innej linii (skład i profil klubu, `natOf`).

## Plan Pro i większy serwer bazy (1.01.2027)
- Projekt jest na planie Pro, limit wydatków włączony. Baza przełączona z Nano na Micro (1 GB pamięci) o 3:56, bez dopłaty. Dane przed i po takie same: 188 graczy, 73 kluby z właścicielem, 576 meczów.
- `league_info` zapamiętuje statystyki ligi do następnego wyniku (SQL 133). Następne miejsce do przyspieszenia: `club_team` (ok. 9 ms na klub, 16 klubów na wejście do Ligi).

## Czat klubu i przegląd kodu (1.01.2027, SQL 134–135, ui 645)
- Pokój `c` w tabeli `chat` z numerem klubu (`chat.club`). Czyta go tylko właściciel i zawodnicy, wpisy od dnia dołączenia: reguła `chat_read` i funkcja `chat_club()`. Zapis w `player_api_chat`, przerwa 5 s (inne pokoje 15 s), te same filtry.
- Zgłoszony wpis klubowy: administrator dostaje jego treść w powiadomieniach, bo samej rozmowy nie widzi. Zgłoszenie znika po 30 dniach (`rewards.d.rk = 'cz'`).
- Ekran: „Czat klubowy” w Czacie (na telefonie „Klubowy”) i Klub → Czat (`clubTab 'cz'`), wspólny `chBox`. Każdy pokój ma osobny niedokończony tekst (`CHDR`), a wpis idzie do pokoju, w którym kliknięto „Wyślij”. Test: `cz_ui.py`.
- Przegląd: 38 prób odczytu i zmiany danych jako gracz i niezalogowany odrzuconych, 26 tys. zepsutych akcji bez szkody, wstrzykiwanie kodu bez skutku. Usunięte nieużywane funkcje z ui.js (`build/clean.cjs`), stare czcionki, stary sparing w bazie. W core.js zostało ok. 15 nieużywanych funkcji: usunąć przy następnej zmianie zasad.
- Błąd Nowego Roku: `today()` pisze datę bez zer (2027-1-1), baza z zerami (2027-01-01). W ui.js daty z bazy porównujemy tylko z `todayS()`. Dotyczyło Typera i Drużyny dnia, nagrody nie ucierpiały.
- Czat w klubie to osobna, czwarta zakładka obok Klub, Drużyna, Stadion (ui 646, decyzja właściciela), bez rozwijanego menu, z kropką przy nowych wpisach. Tak samo u asystenta; zawodnik ma Przegląd i Czat.
- Czat: przewija się tylko lista wpisów (`chFit`, ui 649), zakładki, nagłówek i pole do pisania stoją. Kto czyta starsze wpisy, zostaje na swoim miejscu, gdy dojdzie nowy. Test: `czs_ui.py`.
- Postęp zadania „Mecenas klubu” przy polu wpłaty (`donQ`, ui 650): u właściciela w Finansach, u zawodnika w „Wesprzyj klub”, z przejściem do Zadań. Test `dq_ui.py`.
- Karty legend, wersja trzecia (1.01, próba, nie w grze): trzy warstwy, czyli ramka z tłem dla klasy, wycięty zawodnik i efekt przed nim. Liczby, nazwisko i flagę rysuje gra. Złożona fioletowa 30 (`build/karty-nowe/v3`: `zloz.py`, `strona.py`). Potrzeba 4 ramek, 4 efektów i 50 zawodników; podmiana całego kompletu naraz, po decyzji właściciela gry.
- Karty wersja trzecia, ustalone 1.01: tło plakatowe bez linii boiska, prosta ramka, belka z nazwiskiem szersza od karty, świecący obrys. Kolory czterech klas robi `kolory.py` z fioletowej, podgląd `cztery.py`. Złota folia i iskry tylko na legendarnej. Zawodnicy szczupli, jeden obraz na jednego, każdy sprawdzony w powiększeniu.
- Numer karty na szlifowanym diamencie w kolorze klasy (prawy górny róg, rysowany w kodzie), bez kropek rzadkości.
- Prompty do 50 nowych zawodników: `/home/claude/prompty` (`dane.py` ma wygląd, pozę i strój każdego, `strona.py` składa stronę z przyciskami). Diament pod numer: `build/karty-nowe/v3/diament.py`, osobny obraz na klasę.
- Belka z nazwiskiem: `belka.py` (obraz na klasę), pola na flagę i pozycję. Napisy na kartach krojem Saira Condensed (licencja OFL, z paczki `@fontsource`), reszta gry bez zmian.
- Nowi zawodnicy gotowi (1.01): wszystkie legendarne 10, 25, 45, 50 i epickie 5, 15, 20, 30, 35, 40, rzadkie 4, 9, 14, 19, 24, 29, 34, 39, 44, 49 (komplet), zwykłe w toku (lista: `wszystkie.sh`). Dodawanie: `dodaj.py nr plik lustro x y skala`. Zdjęcie `v3/zN.png` → `zawodnik.py N` → ustawienie w `ustaw.json` [x, y, skala] → `karty.py N…` składa podgląd. Liczby w `staty.json` policzone z `kdStats`.
- Karty wersja trzecia w grze (ui 652, 1.01): komplet 50. `piecz.py` robi obrazki bez napisów (`img/legendy/N`, `Ns`, folia `Nf`, twarz `Nt` z `twarze.py`, puste `img/karty/kR`), 112 x 166 jednostek; napisy rysuje `kCard` (style `.kc` na końcu game.css, stare reguły usunięte). Po zmianie obrazków podnieść `KCV`. Grafika startowa: `start.py`. Zawodnicy 47 i 48 z Canvy. Test `nk2_ui.py`.
- Kafel „Bronienie” ma zdjęcie z Canvy bez bramki (`um-bronienie.webp`, ui 654).
- Karty bez `container-type` (ui 653): sto kontenerów blokowało Kolekcje na 2 s. Szerokość mierzy `kcU` raz na rodzica (`--u` w px), sekcje Kolekcji mają `content-visibility:auto`. Pomiar: `perf_ui.py` (procesor 4x wolniejszy).
- Zrzuty na stronie głównej robi `build/gal10.py` (wersja obrazków `v=14`), obrazki kart `build/karty-nowe/v3/start.py` (`il-karty-legend`, `il-pojedynek`, `v=2`).
- Paczki kart (ui 656): `pkOpen(n)` w ui.js, okno `#pko`, style `.pk*` na końcu game.css. Paczki zużywają zwykłe losowania (1, 3, 5, najwyżej `PK_MAX` 50 naraz), serwer i szanse bez zmian. Obrazki `img/paczki`, tył `img/karty/tyl.webp` robi `build/paczki/paczki.py`; herb zawsze z `ikona-512.png`, a nie ze starego `logo-znak.png`. Testy `pk_ui.py` (płynność), `pk2_ui.py` (klatki), `pk3_ui.py` (serwer).

## 2027-01-01 po południu: Moje paczki (ui 657)
- Karty → zakładka „Moje paczki": karty z nagród i kupione (S.draws) same układają się w paczki po 5, 3 i 1; niżej „Kup paczkę" (trójka = trzy zakupy po jednej, `pkBuy3`). Odliczanie do rzadkiej karty usunięte z ekranu (decyzja właściciela), sama gwarancja co 10. karty działa i jest w opisie „Skąd brać paczki".
- W grze nie piszemy „losuj/losowanie" o kartach, tylko „karta w paczce". Serwer jeszcze wysyła „losowania", tekst podmienia `loTx` w ui.js. Przy następnej zmianie core.js poprawić u źródła.
- Gdy przybywa paczek, komunikat ma przycisk „Moje paczki". Ikona nagrody: `img/nag/p-los.webp` (`build/paczki/ikona.py`).

## 2027-01-01: kluby komputera bliżej graczy (SQL 136, ui 659, decyzja właściciela)
- Rusza samo 2.01 o 16:00 (warunek czasu w `club_factor`), przed 16. kolejką. `club_levels(lg)`: wolne kluby w kolejności mnożnika: 70% siły lidera graczy, potem przy górnej ćwiartce, środku i dolnej ćwiartce aktywnych klubów graczy. Liczone na bieżąco, więc rosną z graczami. Siłę reguluje pierwsza liczba 0,60 w `club_levels`.
- Przejęcie klubu czołówki od 500 um (mnożnik 1,20 i 1,25) albo 100 um (1,10 i 1,15) (`club_need`), bez progów 1000-5000. Zostaje blokada dla tych, którzy w tym sezonie odeszli z klubu, bo klub przechodzi z punktami.
- Właściciel nie chce wpisu w aktualnościach o tej zmianie. Poprawione tylko opisy zasad w grze i poradniku.
- Typer na 2.01 liczy szanse już z nową siłą (`app.lvl` w `tip_make`). Symulacja: `build/liga2/sym5.py`. Do sprawdzenia po 2-3 kolejkach rewanżu: wyniki gracze kontra komputer (przed zmianą, kolejki 10-13: 7 wygranych, 2 remisy, 67 porażek graczy).

## 2027-01-01: flagi w profilu reprezentacji (ui 660)
- Okno z nazwą kraju ma falującą flagę (`img/flagi/XX.webp`, 16 krajów, zmienna `--fl` w `.nthd`). Robi je `build/flagi/flagi.py`: materiał z Canvy (media MAHfZ7isE4o) i wzory z flag-icons (MIT, `img/flagi/LICENCJA.txt`). Ostrzejszy materiał: podać pełny plik zamiast `sukno-mini.png`. Nowy kraj turnieju trzeba dopisać w skrypcie.

## 2027-01-01: reprezentacja dla każdego od 100 um (SQL 137, ui 661, decyzja właściciela)
- `nt_tick` co minutę daje kraj każdemu od 100 um, bez warunku drugiego dnia i aktywności. Nikt nie wypada za nieobecność, `nt_kick` wyłączony. Jednorazowo rozdzielono 74 graczy po pozycjach i sile, dotychczasowi zostali w swoich krajach.
- Kadra kraju bez limitu. DO ZROBIENIA przed 25 stycznia (zanim któraś kadra przekroczy 18): selekcjoner wybiera osiemnastkę (11 + 7 rezerwowych) i może podmienić kogoś na lepszego spoza niej; automatyczny skład powinien pomijać tych, którzy nie grają od 3 dni.

## 2027-01-01: selekcjoner wybiera kadrę (SQL 138, ui 662, decyzja właściciela)
- `nt_squad.poza`: gracz poza kadrą, zostaje w kraju. W kadrze najwyżej 18 (`NT_MAX`). Zakładka Kadra u selekcjonera: „Zwolnij” i „Powołaj” (akcja `ntkick`, `in:1` powołuje). Selekcjoner nie zwolni siebie, zamknięcie 24.01 o 22:00, powiadomienie najwyżej raz na 6 h. Nowy gracz wchodzi do kadry, dopóki jest mniej niż 18 osób, potem czeka poza nią. Test: `nk18_ui.py`.
- Silnik turnieju ma brać tylko `not poza`; nagrody dla tych, którzy są w kadrze. Otwarte: automatyczny skład powinien pomijać tych, którzy nie grają od 3 dni.

## 2027-01-01: flagi w pucharach krajowych (ui 663, decyzja właściciela)
- Baner Pucharu kraju ma falującą flagę zamiast kibiców (małe twarze z generatora były zniekształcone): `img/tla/pk-XX.webp` (2400 x 264) i `-m` na telefon (960 x 640), robi je `build/pkraj/baner.py OUT`. Stare zdjęcia w `build/odlozone`.
- Materiał w pełnej ostrości `build/flagi/sukno.png`. Sposób na pełną jakość z Canvy bez pobierania: otwarta edycja projektu, tymczasowe strony z powiększonymi fragmentami obrazu, podglądy po 600 px, na końcu `cancel`. Flagi reprezentacji przeliczone z niego (`flagi/flagi.py sukno.png OUT`, `?v=2`).

## 2027-01-01: prawdziwe flagi w całej grze (ui 664)
- `flag(kod)` zwraca obrazek `img/flagi/m/XX.webp` (300 x 200, 48 krajów) zamiast uproszczonego rysunku. Wzory: svg-country-flags (domena publiczna), USA z flag-icons (MIT). Robi je `build/flagi/male.py`, nowy kraj w `NAT` wymaga pliku.

- **ui 665 (1 stycznia):** pełny przegląd gry. Postać: kraj zawsze pod klubem (od 1400 px nachodził na nazwę i pozycję). Strona główna: sekcja „Zagraj w reprezentacji” (znika sama po 24 stycznia), nowe zrzuty w „Zobacz grę” i w poradniku (`?v=15`).
- **ui 666:** „O grze” (w grze i na podstronie): kafel i rozdział o reprezentacji i Pucharze Świata; po 28 stycznia zmienić daty. Podstrony mówią też o koncie przez Google.
- **ui 668:** paczki kart narysowane od nowa (`build/paczki/paczki.py KATALOG`): 720×1080, równe zgrzewy, jeden prążek na ząbek, bez okruchów na łączeniu; `?v=2`.
- **ui 669:** wpis „Paczki kart” ma własną grafikę `img/start/il-paczki.webp` (`build/paczki/wpis.py`), zamiast świątecznego prezentu.
- **ui 670:** Klub, sprawy do zrobienia (`.kltd`) to okno „Czeka na Ciebie” z belką jak na Postaci; zdjęcie i tytuł (`hb`) dalej ma okno „Klub”.
- **ui 671:** przegląd zdjęć pod kątem błędów generatora: helikopter bez lustrzanych napisów, but bez paska podobnego do znanej marki, łuk pola karnego na tablicy taktycznej, kafelki lig z falującą flagą zamiast tłumu (`build/babole.py`, oryginały w `build/odlozone/babole`). Zostaje: linie rogu na `um-dosrodkowania` (decyzja właściciela).

## Trening w weekend (1.01.2027, CORE_V 109, ui 672)
- `dayLim()` w core.js: sobota i niedziela 500 energii, reszta 400. Nagroda za pełny trening i prezenty zostają przy 150/300/400 (`DAY_CAP`). Znacznik „Weekend: limit 500” (`weLim`). Test: `build/wkl.mjs`, ekran: `build/wkl_ui.py`.
- **ui 673:** Klub ma zakładkę „Zadania” (`clubTab za`, `klqView`, `KLQ`): zadania dnia od sponsora (`SPT`) i zadania klubowe z głównej listy, ten sam postęp i te same akcje (`spt`, `quest`). Widzi ją właściciel, asystent i zawodnik klubu. Test: `build/klq_ui.py`.
- **ui 674:** zakładka „Zadania” w Klubie wyłączona na prośbę właściciela (`KLQ_ON=false`, kod zostaje). Wspólne zadania tygodnia, zadania dzienne i Zawodnik tygodnia: omówione, czekają na decyzję. Przy włączaniu na telefonie trzeba wrócić do pięciu kolumn w `.rol.clkt`.

## Zamiana miejsc w trakcie meczu (1.01.2027, SQL 139, ui 675, prośba gracza)
- `mlive` {t:swap,a,b}: numery z protokołu, dwóch zawodników z pola. `match_swp` przestawia ich w jedenastce, `match_resim(..., p_sw)` przelicza resztę meczu. Zapis: zdarzenie `fm` z tym samym ustawieniem i siódmym polem [a,b]. Limit 3 na mecz, liczony ze zdarzeń, osobno od taktyki i zmian.
- Ta sama linia: bez wpływu na siłę. Inna linia: kto nie na swojej pozycji, ma 65% (`off_pos`), po powrocie odzyskuje pełną.
- Ekran: `mlBoard`, `mlswap`. Test: `build/swp_ui.py`; baza: 80 przeliczeń na prawdziwych meczach bez błędu.

## Paczka z energią (1.01.2027, SQL 140, ui 676, core 110)
- SQL 140: paczka z energią. Pierwsza wygrana klubu w lidze w danym dniu (bez pucharu, decyzja właściciela, SQL 141) daje paczkę właścicielowi i zawodnikom, także z ławki. 20 energii 50%, 40 30%, 80 15%, 150 5%. Najwyżej 5 nieotwartych, wejście do gry najpóźniej dzień po meczu. Dzień meczu: rewards.d.wd, stan: S.ep {n,d,l}. Miejsce: Klub, Przegląd (epBar), okno „Skąd wziąć energię”, Postać „Czeka na Ciebie”. Decyzja właściciela: nie w zakładce z kartami. Od meczów 2.01.

## Puchary europejskie i medale (1.01.2027, ui 682–687)
- Nowe trofea i medale Pucharu Mistrzów (granat, laur) i Pucharu Europejskiego (skręcona bryła, miedź). Źródła i skrypty: build/puchary, stare: build/odlozone. Bez herbu i bez wstążek na pucharach (decyzja właściciela).
- Tabela ligi: 1. złoto i puchar mistrza, 2–4 niebieski i Puchar Mistrzów, 5–8 pomarańczowy i Puchar Europejski (lgZn, lgCup). Kolory jak w zakładkach pucharów.
- Ui 688: Puchar kraju, Puchar Mistrzów i Puchar Europejski mają podzakładkę Nagrody w układzie Pucharu Świata (`cpPt`, `CPSUB`, `cupPrize`, styl `.cpz`).
- Ui 689: nagrody pucharu kraju w układzie nagród ligi (`cupPrizeK`), decyzja właściciela.
- Ui 690: nowy puchar mistrza ligi (złoty, flaga na tarczy) i medale ligi z tym pucharem, skrypt build/puchary/liga.py (zastępuje flagi.py dla l1–l3 i pucharu ligi).
- Ui 692, core 111: limit zwykłego treningu w sobotę i niedzielę 600 (wcześniej 500), decyzja właściciela 1.01.
- Ui 694 (2.01): ligi wróciły do standardowych zielonych pasków, zakładek i ramek kafelków. Kolory kraju zostały tylko w Pucharze kraju.
- (ui 695, zasady 112) Dzienny limit wpłat zawodnika do klubu (`donCap`): z 40 na 300 stawek z pracy, czyli pełny dzień pracy (`WORK_CAP`), nadal co najmniej 20 tys. €. Powód: gracze z 9–20 tys. um codziennie dobijali do 21 tys. €, a mieli po kilkaset tysięcy. Słabe drugie konta niczego na tym nie zyskują. Test `build/dcap.mjs`.
- Symulacja klubu po zmianie limitu wpłat (2.01.2027, `build/klub3.mjs`, 2 mecze dziennie, 45% wygranych, wszystko w stawkach właściciela, dni do kompletu 84 poziomów): bez wpłat 351, jeden zawodnik 40 stawek 322, jeden 300 stawek 232, dwóch po 300 stawek 184, dwóch po 300 i właściciel 200 dziennie 164. Przy dużych wpłatach hamulcem są materiały (dzienny limit zakupu) i jedna budowa naraz.
- (ui 696, SQL 142) Obok licznika graczy okienko z podziałem klubów według liczby osób (3, 2, 1, wolne), tylko dla administratora. Funkcja `clubs_count`, odświeżanie po kliknięciu jak przy liczniku, „–” zwija oba. Test `pc_ui.py`.
- (ui 697) Ogłoszenie o legendarnej karcie w stylu gry: większa karta (`kCard`), nazwa gracza, flaga i nazwisko z karty, złoty pasek odliczający 9 sekund. Style `.feat` są teraz w game.css, stare usunięte z index.html. Test `build/feat_ui.py`.
- (ui 698, SQL 143) Ogłoszenie, gdy ktoś wyciągnie 150 energii z paczki: to samo okienko w niebieskiej wersji (`.fen`), 6 sekund, bez ogłaszania własnego trafienia. Wyzwalacz `players_feat_energy` zapisuje do `feats` (k `en`, c `en150`).
- (ui 699) Od 1025 px górny pasek jest odsunięty od krawędzi o 10 px, nad nim widać stadion (życzenie właściciela). Telefon i tablet bez zmian. Test `build/odst_ui.py`.
- (ui 700) Przewijana treść chowa się równo z dolną krawędzią górnego paska na wszystkich rozmiarach; usunięte wcześniejsze łagodne przejście, bo zostawiało pas tła (życzenie właściciela). Test `build/scr_ui.py`.
- (ui 702) Ciemny pasek na górze leży teraz w tej samej warstwie co nieruchome zdjęcie (`.hbg i::before/::after`), a nie w `.head::before/::after`. Osobne warstwy przy skali 110-175% zostawiały na styku jasną albo ciemną kreskę (próby z ui 700 i 701). Test `build/szew_ui.py` (9 skal).
- (ui 703) Boczne menu na komputerze: 80 px zamiast 92 (życzenie właściciela). Test `build/bok_ui.py`.
- (ui 704) Górny pasek: tylko avatar z licznikiem, nazwa i poziom. Poczta, czat, kalendarz, zaproszenia, ustawienia i wylogowanie są w menu pod nazwą (`#hmb`, `#hmen`, `hmSet`, `hmSum`), na każdym rozmiarze; w bocznym pasku i w wysuwanym menu na telefonie zostaje sama gra. Od 1281 px pasek ma 80 px, na węższych laptopach 66 px (życzenia właściciela). Testy `build/hmen_ui.py`, `build/wys_ui.py`.
- (ui 705) Rozgrywki: podstrony (Tabela, Statystyki, Nagrody, Kluby, Drużyna dnia, Drużyna sezonu; w pucharach Drabinka albo Grupy i Nagrody) są w jednym pasku nad treścią (`rzSub`, `.rzs`), a nie w rozwijanych listach u góry. Skośne kreski i podkreślenie w kolorze rozgrywek, celowo inaczej niż w FT. Drużyna dnia i sezonu też mają kafelki krajów, żeby pasek nie skakał; wybór kraju przenosi tam do tabeli. Okno kadry w Pucharze Świata tylko w Grupach. Testy `build/rzs_ui.py`, `build/rzs_nt.py`.
