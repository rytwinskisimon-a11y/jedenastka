# Plan na kolejne sezony

Notatki o tym, co jest ustalone na przyszłość, żeby bieżące zmiany tego nie psuły.

## Sezon 2: druga liga w każdym kraju

Ustalone 22.12.2026.

- W sezonie 2 w każdym z sześciu krajów dochodzi druga liga.
- Spadków i awansów jeszcze nie ma. Obecne kluby zostają w pierwszej lidze.
- Kluby drugiej ligi są słabsze od klubów pierwszej ligi.
- Sezon 1 kończy się 6 stycznia 2027 wieczorem, więc druga liga musi być gotowa przed 7 stycznia.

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
