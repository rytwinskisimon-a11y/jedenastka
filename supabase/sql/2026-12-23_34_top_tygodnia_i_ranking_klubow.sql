-- Top tygodnia: przyrost um od poniedziałku (czas polski), nagrody dla najlepszej trójki, znacznik klubu administracji w rankingu klubów.
-- Tabele: um_week (user_id, wk, um0) trzyma stan um z początku tygodnia; um_week_paid (wk) pilnuje jednej wypłaty na tydzień.
-- Wyzwalacz players_um_week zapisuje stan sprzed pierwszej zmiany um w tygodniu; konto założone w tym tygodniu liczy się od 10 um.
-- top_players dokłada do wizytówki pola wu (ten tydzień) i wp (poprzedni tydzień) i pomija konta z tabeli admins.
-- um_week_pay() uruchamia się co 10 minut (cron um-week-pay) i raz na tydzień wypłaca: talent +30/+20/+10 oraz 5/3/2 losowania kart.
-- clubrank (player_api_solo_in) zwraca siódme pole: 1 dla klubu konta administracji.
-- Pełna treść funkcji jest w migracjach projektu: toplisty_bez_administratorow, top_tygodnia_i_ranking_klubow,
-- top_tygodnia_nagrody, top_tygodnia_nagrody_poprawka, top_tygodnia_nagrody_tekst, top_tygodnia_nagrody_talent.
create table if not exists public.um_week (user_id uuid not null references public.players(user_id) on delete cascade, wk date not null, um0 numeric not null, primary key (user_id, wk));
create table if not exists public.um_week_paid (wk date primary key, at timestamptz not null default now(), n integer not null default 0);
alter table public.um_week enable row level security;
alter table public.um_week_paid enable row level security;
revoke all on table public.um_week, public.um_week_paid from public, anon, authenticated;
grant select, insert, update, delete on table public.um_week, public.um_week_paid to service_role;
