-- Opinie graczy: ocena gry 1-5 i sugestie. Okno pokazuje się raz od 200 um, potem można pisać z linku „Opinia” w stopce (najwyżej 3 na dobę).
-- Gracz nie czyta tabeli. Listę zwraca feedback_list tylko administratorowi. Usunięcie konta kasuje opinie.
create table public.feedback (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.players(user_id) on delete cascade,
  score smallint check (score between 1 and 5),
  txt text not null default '' check (length(txt) <= 500),
  um integer not null default 0,
  at timestamptz not null default now(),
  check (score is not null or txt <> '')
);
create index feedback_user_idx on public.feedback (user_id, at desc);
alter table public.feedback enable row level security;
revoke all on table public.feedback from public, anon, authenticated;
grant select, insert, update, delete on table public.feedback to service_role;

create function public.feedback_state() returns integer
language sql stable security definer set search_path to '' as $f$
  select case when auth.uid() is null then -1
    when exists (select 1 from public.admins a where a.user_id = auth.uid()) then 1
    when exists (select 1 from public.feedback f where f.user_id = auth.uid()) then 1
    when exists (select 1 from public.players p where p.user_id = auth.uid() and jsonb_typeof(p.pub->'um') = 'number' and (p.pub->>'um')::numeric >= 200) then 0
    else -1 end
$f$;

-- 1: zapisane, 0: nieprawidłowe dane, -1: dzienny limit
create function public.feedback_send(p_score integer, p_txt text) returns integer
language plpgsql security definer set search_path to '' as $f$
declare v_t text := btrim(regexp_replace(left(coalesce(p_txt, ''), 2000), '[\u0001-\u0008\u000b-\u001f]', '', 'g')); v_um integer;
begin
  if auth.uid() is null then return 0; end if;
  if p_score is not null and p_score not between 1 and 5 then return 0; end if;
  v_t := btrim(left(v_t, 500));
  if p_score is null and v_t = '' then return 0; end if;
  select case when jsonb_typeof(p.pub->'um') = 'number' then least(2000000000, (p.pub->>'um')::numeric)::integer else 0 end into v_um from public.players p where p.user_id = auth.uid() for update;
  if not found then return 0; end if;
  if (select count(*) from public.feedback f where f.user_id = auth.uid() and f.at > now() - interval '24 hours') >= 3 then return -1; end if;
  insert into public.feedback (user_id, score, txt, um) values (auth.uid(), p_score, v_t, v_um);
  return 1;
end $f$;

-- Średnia liczy ostatnią ocenę każdego gracza
create function public.feedback_list() returns jsonb
language plpgsql stable security definer set search_path to '' as $f$
begin
  if auth.uid() is null or not exists (select 1 from public.admins a where a.user_id = auth.uid()) then return null; end if;
  return (with o as (select distinct on (f.user_id) f.score from public.feedback f where f.score is not null order by f.user_id, f.at desc, f.id desc)
    select jsonb_build_object('n', (select count(*) from o), 'avg', (select round(avg(score), 2) from o),
      'd', (select jsonb_agg((select count(*) from o where o.score = s) order by s) from generate_series(1, 5) s),
      'l', (select coalesce(jsonb_agg(jsonb_build_array(z.at, z.name, z.um, z.score, z.txt) order by z.id desc), '[]'::jsonb)
              from (select f.id, f.at, p.name, f.um, f.score, f.txt from public.feedback f join public.players p on p.user_id = f.user_id where f.txt <> '' order by f.id desc limit 200) z)));
end $f$;
revoke all on function public.feedback_state(), public.feedback_send(integer, text), public.feedback_list() from public, anon;
grant execute on function public.feedback_state(), public.feedback_send(integer, text), public.feedback_list() to authenticated, service_role;

-- Kopia danych gracza („Pobierz moje dane”) zawiera też jego opinie
do $d$
declare s text := pg_get_functiondef('public.player_api_acc'::regproc); a text := '      ''czat'', (select coalesce(jsonb_agg(jsonb_build_object(''kiedy'', c.at';
begin
  if (length(s) - length(replace(s, a, ''))) / length(a) <> 1 then raise exception 'player_api_acc: inna treść'; end if;
  execute replace(s, a, '      ''opinie'', (select coalesce(jsonb_agg(jsonb_build_object(''kiedy'', f.at, ''ocena'', f.score, ''tresc'', f.txt) order by f.id), ''[]''::jsonb) from public.feedback f where f.user_id = p_uid),' || chr(10) || a);
end $d$;
