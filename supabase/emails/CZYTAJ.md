# Wiadomości e-mail gry

Szablony do wklejenia w Supabase: Authentication, Emails, Templates. Edycja szablonów jest dostępna dopiero po ustawieniu własnego serwera SMTP.

| Szablon w Supabase | Plik | Temat wiadomości |
|---|---|---|
| Confirm sign up | potwierdzenie-konta.html | Potwierdź konto w Jedenastce |
| Reset password | nowe-haslo.html | Ustaw nowe hasło do Jedenastki |
| Change email address | zmiana-adresu.html | Potwierdź nowy adres e-mail w Jedenastce |
| Password changed (Security) | haslo-zmienione.html | Hasło do Twojego konta w Jedenastce zostało zmienione |

Nadawca (Authentication, Emails, SMTP Settings): nazwa `Jedenastka`, adres `konto@mojajedenastka.pl`.
Bez własnego serwera SMTP Supabase wysyła wiadomości tylko na adresy członków zespołu projektu i tylko w domyślnym, angielskim szablonie.

Obrazki maili leżą w `img/mail` i są pobierane ze strony gry (31.12.2026: nowy wygląd z banerem, bez długiego adresu w treści). Po zmianie szablonu trzeba wkleić plik w Supabase, inaczej gracze dostają starą wersję.
