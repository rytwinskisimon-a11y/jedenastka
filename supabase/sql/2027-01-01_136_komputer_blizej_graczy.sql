-- Kluby komputera bliżej siły graczy (decyzja właściciela 1.01.2027). Rusza samo 2.01.2027 o 16:00, przed rundą rewanżową.
-- Wolne kluby w lidze od najwyższego mnożnika: pierwszy trzyma się na 70% siły najlepszego klubu gracza, trzy następne przy górnej ćwiartce,
-- środku i dolnej ćwiartce (kolejne na zmianę: środek, dolna ćwiartka) aktywnych klubów graczy w tej lidze. Liczy się na bieżąco, więc rosną razem z graczami.
-- club_levels: poziomy w skali league_strength; 0,60 i 0,90 to przeliczenie na skalę zawodnika komputera (drużyna złożona z równych zawodników jest mocniejsza na boisku).
create or replace function public.club_levels(p_lg text) returns numeric[] language sql stable set search_path to '' as
$$ select case when count(*) >= 3 then array[0.60 * max(z.s), 0.90 * percentile_cont(0.75) within group (order by z.s), 0.90 * percentile_cont(0.50) within group (order by z.s), 0.90 * percentile_cont(0.25) within group (order by z.s)]::numeric[] end
  from (select public.league_strength(c.id, 1)::float8 as s from public.clubs c join public.players p on p.user_id = c.owner where c.lg = p_lg and p.updated_at > now() - interval '4 days') z $$;
create or replace function public.club_factor(p_id smallint, p_at timestamp with time zone default now()) returns numeric language sql stable set search_path to '' as
$$
  with m as (select season, starts_on from public.league_meta limit 1),
  c as (select id, factor, lg from public.clubs where id = p_id),
  h as (select c.id, c.factor, c.lg, m.season, m.starts_on from c, m),
  g as (select coalesce(exp(sum(ln(1 + (public.club_dev_of(h.id, k) - 1)
            * case when k < h.season then 1 else least(1, greatest(0, (p_at::date - h.starts_on) / 15.0)) end))), 1)::numeric as dev
        from h, generate_series(1, greatest(1, (select season from m))) k),
  b as (select h.id, h.factor, g.dev, least(1.40, greatest(0.45, h.factor * g.dev)) as f0, s.mid, s.low, s.ref,
          case when (now() >= timestamptz '2027-01-02 16:00:00+01' or coalesce(current_setting('app.lvl', true), '') = '1') then public.club_levels(h.lg) end as lv,
          (select count(*) from public.clubs o where o.lg = h.lg and o.owner is null and (o.factor, -o.id) >= (h.factor, -h.id)) as rn
        from h, g, lateral public.league_levels(h.lg) s)
  select round((case when b.lv is not null then b.lv[case when b.rn between 1 and 4 then b.rn when b.rn = 0 then 3 else 3 + (b.rn - 5) % 2 end] * b.dev / b.ref
                     when b.f0 >= 1.05 then b.f0
                     when b.f0 >= 0.85 then b.mid * power(1.05 / b.mid, (b.f0 - 0.85) / 0.20)
                     else b.low * power(b.mid / b.low, greatest(-0.6, (b.f0 - 0.55) / 0.30)) end)
         * (1 + (((('x' || substr(md5(b.id::text || ':d' || to_char(p_at, 'YYYYMMDD') || case when extract(hour from p_at) < 15 then 'a' else 'b' end), 1, 6))::bit(24)::int % 601) - 300) / 10000.0)), 5)
  from b
$$;
-- Przejęcie klubu czołówki: od 500 um (dwa najmocniejsze w lidze) albo 100 um (dwa kolejne) zamiast 1000-5000. Zostaje warunek z club_can: kto w tym sezonie odszedł z klubu, czeka do nowego.
create or replace function public.club_need(p_factor numeric) returns integer language sql immutable set search_path to '' as
$$ select case when p_factor >= 1.20 then 500 when p_factor >= 1.10 then 100 else 0 end $$;
create or replace function public.club_gift(p_id smallint) returns jsonb language sql stable set search_path to '' as
$$
  select jsonb_build_object('st', least(5, (s.j->>'lv')::int), 'fans', least((s.j->>'fans')::numeric::int,
           case when c.factor >= 1.25 then 3000 when c.factor >= 1.20 then 2500 when c.factor >= 1.15 then 2000 else 1500 end))
    from public.clubs c cross join lateral (select public.club_stadium(c.id) as j) s
   where c.id = p_id and c.owner is null and public.club_need(c.factor) > 0
$$;
-- Typer: typy na mecze od 18:00 powstają o północy, więc 2 stycznia muszą już liczyć nową siłę
do $do$ declare s text := pg_get_functiondef('public.tip_make(date)'::regprocedure); n text; begin
  n := replace(s, 'then return 0; end if;
  select season', 'then return 0; end if;
  perform set_config(''app.lvl'', case when p_day >= date ''2027-01-02'' then ''1'' else '''' end, true);
  select season');
  if n = s then raise exception 'tip_make: brak miejsca'; end if; execute n; end $do$;
revoke all on function public.club_levels(text), public.club_factor(smallint, timestamptz), public.club_need(numeric), public.club_gift(smallint) from public, anon, authenticated;
grant execute on function public.club_levels(text), public.club_factor(smallint, timestamptz), public.club_need(numeric), public.club_gift(smallint) to service_role;
