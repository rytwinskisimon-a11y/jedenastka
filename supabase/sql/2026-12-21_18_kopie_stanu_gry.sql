-- Codzienna kopia stanu gry wewnątrz bazy: zapisy graczy oraz tabele klubów. Trzymamy 7 ostatnich dni.
-- Chroni przed pomyłką, błędem w grze i zepsutym kontem (da się cofnąć jednego gracza do wybranego dnia).
-- Nie chroni przed utratą całego projektu: do tego służą kopie Supabase w płatnym planie albo eksport poza bazę.
create table if not exists public.players_backup (
  day date not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text,
  state jsonb not null,
  pub jsonb,
  rev integer,
  primary key (day, user_id)
);
create table if not exists public.misc_backup (
  day date not null,
  tbl text not null,
  data jsonb not null,
  primary key (day, tbl)
);
alter table public.players_backup enable row level security;
alter table public.misc_backup enable row level security;
revoke all on public.players_backup, public.misc_backup from anon, authenticated;

create or replace function public.backup_tick() returns integer
language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Europe/Warsaw')::date; n integer;
begin
  insert into players_backup(day, user_id, name, state, pub, rev)
    select d, p.user_id, p.name, p.state, p.pub, p.rev from players p where p.state is not null
  on conflict (day, user_id) do update set name = excluded.name, state = excluded.state, pub = excluded.pub, rev = excluded.rev;
  get diagnostics n = row_count;
  insert into misc_backup(day, tbl, data)
    select d, 'clubs', coalesce(jsonb_agg(to_jsonb(c)), '[]'::jsonb) from clubs c
  on conflict (day, tbl) do update set data = excluded.data;
  insert into misc_backup(day, tbl, data)
    select d, 'club_members', coalesce(jsonb_agg(to_jsonb(m)), '[]'::jsonb) from club_members m
  on conflict (day, tbl) do update set data = excluded.data;
  delete from players_backup where day < d - 6;
  delete from misc_backup where day < d - 6;
  return n;
end $$;

-- Cofnięcie jednego gracza do kopii z wybranego dnia. Tylko dla serwera i administratora bazy.
create or replace function public.backup_restore_player(p_uid uuid, p_day date) returns boolean
language plpgsql security definer set search_path = public as $$
declare b players_backup%rowtype;
begin
  select * into b from players_backup where user_id = p_uid and day = p_day;
  if not found then return false; end if;
  update players set state = b.state, pub = b.pub, rev = rev + 1, updated_at = now() where user_id = p_uid;
  return found;
end $$;

revoke execute on function public.backup_tick() from public, anon, authenticated;
revoke execute on function public.backup_restore_player(uuid, date) from public, anon, authenticated;
grant execute on function public.backup_tick() to service_role;
grant execute on function public.backup_restore_player(uuid, date) to service_role;
select cron.unschedule('backup-daily') where exists (select 1 from cron.job where jobname = 'backup-daily');
select cron.schedule('backup-daily', '47 1 * * *', 'select public.backup_tick()');
select public.backup_tick();
