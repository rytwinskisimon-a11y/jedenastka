-- Anonimowy licznik kroków rejestracji: godzina, skąd (rodzaj przeglądarki) i krok. Same liczby, bez adresów, kont i identyfikatorów
create table public.signup_steps (h timestamptz not null, src text not null, step text not null, n integer not null default 1, primary key (h, src, step));
alter table public.signup_steps enable row level security;
revoke all on public.signup_steps from public, anon, authenticated;
grant select, insert, update, delete on public.signup_steps to service_role;
create or replace function public.su_step(p_src text, p_step text) returns void language plpgsql security definer set search_path to '' as $$
begin
  if p_src is null or p_step is null or p_src not in ('fb-a','fb-i','ig-a','ig-i','tel-a','tel-i','pc') or p_step not in ('okno','google','google-nie','wyslij','cf-pole','cf-blad','cf-brak','blad','mail-ok') then return; end if;
  insert into public.signup_steps as s (h, src, step) values (date_trunc('hour', now()), p_src, p_step)
    on conflict (h, src, step) do update set n = least(s.n + 1, 5000);
end $$;
revoke execute on function public.su_step(text, text) from public;
grant execute on function public.su_step(text, text) to anon, authenticated;
