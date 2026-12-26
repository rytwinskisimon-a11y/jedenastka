-- Rynek transferowy: pierwszy transfer (Rezerwowy albo Ligowiec) za pół ceny i prawdziwy wpływ zakupu na siłę drużyny.
-- market_first: dzień pierwszego zakupu gracza. Zniżka zależy od dnia oferty, więc w ciągu dnia cena się nie zmienia
-- i zwrot po nieudanym zakupie zawsze równa się temu, co gracz zapłacił.
create table if not exists public.market_first (
  user_id uuid primary key references public.players(user_id) on delete cascade,
  day date not null
);
alter table public.market_first enable row level security;
revoke all on public.market_first from public, anon, authenticated;
grant select, insert, update, delete on public.market_first to service_role;

create or replace function public.market_cost(p_uid uuid, p_cls integer, p_day date) returns integer
language sql stable set search_path to '' as $f$
  select case when p_cls <= 1 and not exists (select 1 from public.market_first f where f.user_id = p_uid and f.day < p_day)
              then public.market_price(p_cls) / 2 else public.market_price(p_cls) end
$f$;
revoke all on function public.market_cost(uuid, integer, date) from public, anon, authenticated;
grant execute on function public.market_cost(uuid, integer, date) to service_role;

-- club_team_try: skład klubu, jakby kupił zawodnika p_try {pos, cls, seed}. club_team to teraz ten sam skład bez przymiarki.
-- Zmiany w składzie wprowadza się od teraz w club_team_try.
do $m$ declare d text := pg_get_functiondef('public.club_team(smallint,numeric)'::regprocedure); a text; b text; begin
  if position('club_team_try' in d) = 0 then
    a := 'select s.pos, s.cls, s.seed from public.club_signings s where s.club = p_club order by s.id limit 4';
    b := 'select s.pos, s.cls, s.seed from (select x.id::numeric as id, x.pos::text as pos, x.cls::int as cls, x.seed::int as seed from public.club_signings x where x.club = p_club
      union all select 1e18, p_try->>''pos'', (p_try->>''cls'')::int, (p_try->>''seed'')::int where p_try is not null) s order by s.id limit 4';
    if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'club_team: brak pętli transferów'; end if;
    d := replace(d, a, b);
    d := replace(d, 'FUNCTION public.club_team(p_club smallint, p_ref numeric)', 'FUNCTION public.club_team_try(p_club smallint, p_ref numeric, p_try jsonb)');
    execute d;
    execute 'create or replace function public.club_team(p_club smallint, p_ref numeric) returns jsonb language sql stable set search_path to '''' as $q$ select public.club_team_try(p_club, p_ref, null) $q$';
  end if;
end $m$;
revoke all on function public.club_team_try(smallint, numeric, jsonb) from public, anon, authenticated;
grant execute on function public.club_team_try(smallint, numeric, jsonb) to service_role;

-- O ile procent zmieni się siła całej drużyny po zakupie
create or replace function public.market_gain(p_club smallint, p_ref numeric, p_s numeric, p_try jsonb) returns numeric
language sql stable set search_path to '' as $f$
  select round(100 * (((t.x->>'A')::numeric + (t.x->>'D')::numeric + (t.x->>'M')::numeric) / 3 / greatest(1, p_s) - 1), 1)
    from (select public.club_team_try(p_club, p_ref, p_try) as x) t
$f$;
revoke all on function public.market_gain(smallint, numeric, numeric, jsonb) from public, anon, authenticated;
grant execute on function public.market_gain(smallint, numeric, numeric, jsonb) to service_role;

do $m$ declare d text := pg_get_functiondef('public.market_state(uuid)'::regprocedure); a text; begin
  if position('market_gain' in d) = 0 then
    a := '''w'', public.market_price(o.cls),';
    if position(a in d) = 0 then raise exception 'market_state: brak ceny'; end if;
    d := replace(d, a, '''w'', public.market_cost(p_uid, o.cls, o.day), ''w0'', public.market_price(o.cls),
               ''g'', case when o.sold_to is null and jsonb_typeof(reps->o.pos) = ''number'' and s >= public.market_req(o.cls, ref)
                 and (select count(*) from public.club_signings g where g.club = c.id) < slots
                 then public.market_gain(c.id, ref, s, jsonb_build_object(''pos'', o.pos, ''cls'', o.cls, ''seed'', o.seed)) end,');
    execute d;
  end if;
  d := pg_get_functiondef('public.market_api(uuid,text,jsonb,boolean)'::regprocedure);
  if position('market_cost' in d) = 0 then
    a := 'v_price := public.market_price(o.cls);';
    if position(a in d) = 0 then raise exception 'market_api: brak ceny'; end if;
    d := replace(d, a, 'v_price := public.market_cost(p_uid, o.cls, o.day);');
    a := 'when v_str <= v_rep then';
    if position(a in d) = 0 then raise exception 'market_api: brak porównania siły'; end if;
    d := replace(d, a, 'when coalesce((select (x->>''g'')::numeric from jsonb_array_elements(ms->''list'') x where (x->>''id'')::bigint = v_id), 0) <= 0 then');
    d := replace(d, 'Ten zawodnik jest słabszy od Twoich na tej pozycji i nie wzmocni drużyny.', 'Ten zawodnik nie wzmocni dziś Twojej drużyny.');
    a := 'insert into public.club_signings(club, pos, cls, seed, price) values (c.id, o.pos, o.cls, o.seed, v_price);';
    if position(a in d) = 0 then raise exception 'market_api: brak zapisu zakupu'; end if;
    d := replace(d, a, a || E'\n    insert into public.market_first(user_id, day) values (p_uid, o.day) on conflict do nothing;');
    execute d;
  end if;
end $m$;
