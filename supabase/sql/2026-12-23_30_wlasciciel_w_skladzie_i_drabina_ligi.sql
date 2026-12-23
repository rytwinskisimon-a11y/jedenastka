-- 2026-12-23

-- 1. WDROŻONE (migracja sklad_wlasciciel_zawsze_w_jedenastce):
--    w składzie automatycznym właściciel klubu zawsze gra na swojej pozycji, nawet gdy zawodnicy komputera są mocniejsi.
--    Zmiana przez podmianę fragmentów club_team: kolumna ow (czy to właściciel) i sortowanie "ow desc, s desc, t, id"
--    w wyborze jedenastki na każdej formacji.

-- 2. WDROŻONE 23 grudnia (migracja liga_drabina_i_rozwoj_klubow_komputera; pełna, aktualna wersja club_factor jest w pliku _31):
--    drabina ligi pod właścicieli. Szczyt idzie za liderem (ref, bez zmian), środek za typowym właścicielem (mediana),
--    dół za najsłabszym. Liczy się poziom bazowy klubu gracza: (potencjał + 10 x koledzy na minimum) / 11.
--    Rozbudowa kadry nie podnosi poziomu klubów komputera, więc gracz może je prześcignąć.
--    W lidze bez właścicieli albo z jednym wynik jest taki sam jak przed zmianą.
create or replace function public.league_levels(p_lg text, out ref numeric, out mid numeric, out low numeric)
language sql stable set search_path to '' as $f$
  with r as (select s.ref from public.league_span(p_lg) s),
  -- poziom bazowy klubu gracza: on sam i dziesięciu kolegów na minimum (30% potencjału, nie mniej niż 220).
  -- Rozbudowa kadry (trening drużyny, budynki, transfery) celowo się tu nie liczy: komputer goni tylko własny potencjał gracza.
  e as (select (z.pot + 10 * greatest(220, 0.30 * z.pot)) / 11 as lv from (
      select coalesce(case when jsonb_typeof(p.pub->'pot') = 'number' then (p.pub->>'pot')::numeric end, 0) as pot
      from public.clubs c join public.players p on p.user_id = c.owner where c.lg = p_lg) z),
  a as (select (select percentile_cont(0.5) within group (order by e.lv) from e)::numeric as med, (select min(e.lv) from e) as mn)
  select r.ref,
    round(least(0.85, greatest(0.05, coalesce(a.med, 0.85 * r.ref) / r.ref)), 4),
    round(least(0.55, greatest(0.02, 0.85 * coalesce(a.mn, 0.647 * r.ref) / r.ref)), 4)
  from r, a
$f$;
revoke all on function public.league_levels(text) from public, anon, authenticated;
grant execute on function public.league_levels(text) to service_role;

create or replace function public.club_factor(p_id smallint, p_at timestamp with time zone default now())
returns numeric language sql stable set search_path to '' as $function$
  with m as (select season, starts_on from public.league_meta limit 1),
  c as (select id, factor, lg from public.clubs where id = p_id),
  h as (select c.id, c.factor, c.lg, m.season, m.starts_on from c, m),
  g as (select coalesce(exp(sum(ln(1 + (((('x' || substr(md5(h.id::text || ':s' || k::text), 1, 6))::bit(24)::int % 1401) - 700) / 10000.0)
            * case when k < h.season then 1 else least(1, greatest(0, (p_at::date - h.starts_on) / 15.0)) end))), 1)::numeric as dev
        from h, generate_series(1, greatest(1, (select season from m))) k),
  b as (select h.id, least(1.40, greatest(0.45, h.factor * g.dev)) as f0, s.mid, s.low from h, g, lateral public.league_levels(h.lg) s)
  select round((case when b.f0 >= 1.05 then b.f0
                     when b.f0 >= 0.85 then b.mid * power(1.05 / b.mid, (b.f0 - 0.85) / 0.20)
                     else b.low * power(b.mid / b.low, greatest(-0.6, (b.f0 - 0.55) / 0.30)) end)
         * (1 + (((('x' || substr(md5(b.id::text || ':d' || to_char(p_at, 'YYYYMMDD') || case when extract(hour from p_at) < 15 then 'a' else 'b' end), 1, 6))::bit(24)::int % 601) - 300) / 10000.0)), 4)
  from b
$function$;
-- po wdrożeniu: delete from public.api_cache;
