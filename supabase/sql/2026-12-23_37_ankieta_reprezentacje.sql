-- Ankiety dla graczy: jeden głos na konto, od 100 um. Pierwsza ankieta ('rep'): reprezentacje narodowe i możliwość ich prowadzenia.
-- Gracz nie czyta tabeli głosów; woła tylko poll_state (czy może i czy już głosował) i poll_vote (pierwszy głos się liczy).
-- Wynik: select v, count(*) from public.poll_votes where poll = 'rep' group by v;
create table if not exists public.poll_votes (
  poll text not null,
  user_id uuid not null references public.players(user_id) on delete cascade,
  v boolean not null,
  at timestamptz not null default now(),
  primary key (poll, user_id)
);
alter table public.poll_votes enable row level security;
revoke all on table public.poll_votes from public, anon, authenticated;
grant select, insert, update, delete on table public.poll_votes to service_role;
-- Funkcje poll_state(text) i poll_vote(text, boolean): pełna treść w migracji ankieta_reprezentacje.
