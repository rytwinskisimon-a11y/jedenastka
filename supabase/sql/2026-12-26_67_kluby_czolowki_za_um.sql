-- Kluby czołówki (factor od 1.10) można przejąć od progu um. Po przejęciu klub gra siłą właściciela, dawna siła komputera nie przechodzi.
create function public.club_need(p_factor numeric) returns integer
language sql immutable set search_path to '' as $f$
  select case when p_factor >= 1.25 then 5000 when p_factor >= 1.20 then 3500 when p_factor >= 1.15 then 2000 when p_factor >= 1.10 then 1000 else 0 end
$f$;
-- Kto oddał klub w tym sezonie, klub czołówki przejmie dopiero w następnym, żeby nie mieszać w tabeli
create table public.club_left (
  user_id uuid primary key references auth.users(id) on delete cascade,
  season integer not null,
  at timestamptz not null default now()
);
alter table public.club_left enable row level security;
revoke all on table public.club_left from public, anon, authenticated;
grant select, insert, update, delete on table public.club_left to service_role;
create function public.club_left_mark() returns trigger
language plpgsql security definer set search_path to '' as $f$
begin
  -- przejęcie cofnięte od razu (nieudany zapis) nie liczy się jako odejście
  if old.owner is not null and new.owner is distinct from old.owner and coalesce(old.joined_at, now() - interval '1 day') < now() - interval '1 minute'
     and exists (select 1 from auth.users u where u.id = old.owner) then
    insert into public.club_left (user_id, season) values (old.owner, coalesce((select season from public.league_meta limit 1), 1))
      on conflict (user_id) do update set season = excluded.season, at = now();
  end if;
  return null;
end $f$;
create trigger club_left_mark after update of owner on public.clubs for each row execute function public.club_left_mark();
create function public.club_can(p_uid uuid, p_factor numeric) returns boolean
language sql stable set search_path to '' as $f$
  select public.club_need(p_factor) = 0 or (
    coalesce((select case when jsonb_typeof(p.pub->'um') = 'number' then (p.pub->>'um')::numeric end from public.players p where p.user_id = p_uid), 0) >= public.club_need(p_factor)
    and not exists (select 1 from public.club_left l where l.user_id = p_uid and l.season = (select season from public.league_meta limit 1)))
$f$;
revoke all on function public.club_need(numeric), public.club_left_mark(), public.club_can(uuid, numeric) from public, anon, authenticated;
grant execute on function public.club_need(numeric), public.club_can(uuid, numeric) to service_role;
do $m$
declare r record; d text;
begin
  for r in select * from (values
    ('public.league_join(uuid,smallint)', 'and not public.club_top(factor) and', 'and public.club_can(p_uid, factor) and'),
    ('public.league_sync()', 'where c.owner is null order by l.ord, c.factor limit 1;', 'where c.owner is null and public.club_can(r.user_id, c.factor) order by l.ord, c.factor limit 1;'),
    ('public.league_info(text)', '(case when c.owner is null and public.club_top(c.factor) then 1 else 0 end)', '(case when c.owner is null then public.club_need(c.factor) else 0 end)'),
    ('public.player_api_solo_in(uuid,text,jsonb,boolean)', '(case when k.owner is null and public.club_top(k.factor) then 1 else 0 end) as tp', '(case when k.owner is null then public.club_need(k.factor) else 0 end) as tp'),
    ('public.club_pick()', 'and not public.club_top(c.factor))', 'and public.club_can(me.user_id, c.factor))')
  ) v(f, a, b) loop
    d := pg_get_functiondef(r.f::regprocedure);
    if (length(d) - length(replace(d, r.a, ''))) / length(r.a) <> 1 then raise exception 'inny kod %', r.f; end if;
    execute replace(d, r.a, r.b);
  end loop;
end $m$;
delete from public.api_cache where k = 'clubrank';
