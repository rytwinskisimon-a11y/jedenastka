-- Poziom ligi nie idzie już za środkowym graczem. Kluby bez właściciela rozciągają się między liderem a najsłabszym graczem:
--  * najmocniejszy klub komputera (baza 1,25) jest tak silny jak drużyna lidera wśród właścicieli przy 38% rozwoju kadry
--    (zawodnicy komputera na poziomie 38% potencjału właściciela). Lider z nierozwiniętym klubem (30%) jest więc w górnej
--    połowie tabeli, a żeby wyprzedzić czołówkę, musi rozwijać drużynę. Przelicznik 0,15 × potencjał + 0,85 × siła zawodników
--    komputera wynika z serii meczów próbnych drużyny z jedną gwiazdą przeciw równym drużynom komputera.
--  * kluby o bazie poniżej 0,80 schodzą w dół aż do 70% siły najsłabszego właściciela, żeby nowy gracz miał kogo gonić.
--  Bez właścicieli w lidze zostaje dotychczasowa drabinka (poziom 300).
create or replace function public.league_span(p_lg text, out ref numeric, out flo numeric) language sql stable set search_path to '' as $f$
  with v as (select z.pot, greatest(1, (14 * z.cs - 4 * z.pot) / 10) as aiq from (
      select coalesce(case when jsonb_typeof(p.pub->'pot') = 'number' then (p.pub->>'pot')::numeric end, 0) as pot,
             coalesce(case when jsonb_typeof(p.pub->'cs') = 'number' then (p.pub->>'cs')::numeric end, 100) as cs
      from public.clubs c join public.players p on p.user_id = c.owner where c.lg = p_lg) z),
  a as (select greatest(300, coalesce(max(0.15 * v.pot + 0.85 * greatest(220, 0.38 * v.pot)), 0) / 1.25) as ref, min(0.15 * v.pot + 0.85 * v.aiq) as emin from v)
  select round(a.ref, 1), round(least(0.5, greatest(0.002, 0.7 * coalesce(a.emin, a.ref) / a.ref)), 4) from a
$f$;
revoke all on function public.league_span(text) from public, anon, authenticated;
grant execute on function public.league_span(text) to service_role;
create or replace function public.league_ref(p_lg text) returns numeric language sql stable set search_path to '' as $f$
  select s.ref from public.league_span(p_lg) s
$f$;
create or replace function public.club_factor(p_id smallint, p_at timestamptz default now()) returns numeric
language sql stable set search_path to '' as $f$
  with m as (select season, starts_on from public.league_meta limit 1),
  c as (select id, factor, lg from public.clubs where id = p_id),
  h as (select c.id, c.factor, c.lg, m.season, m.starts_on from c, m),
  g as (select coalesce(exp(sum(ln(1 + (((('x' || substr(md5(h.id::text || ':s' || k::text), 1, 6))::bit(24)::int % 1401) - 700) / 10000.0)
            * case when k < h.season then 1 else least(1, greatest(0, (p_at::date - h.starts_on) / 15.0)) end))), 1)::numeric as dev
        from h, generate_series(1, greatest(1, (select season from m))) k),
  b as (select h.id, least(1.40, greatest(0.45, h.factor * g.dev)) as f0, (select s.flo from public.league_span(h.lg) s) as flo from h, g)
  select round((case when b.f0 >= 0.8 then b.f0 else 0.8 * power(b.flo / 0.8, least(1.2, (0.8 - b.f0) / 0.3)) end)
         * (1 + (((('x' || substr(md5(b.id::text || ':d' || to_char(p_at, 'YYYYMMDD') || case when extract(hour from p_at) < 15 then 'a' else 'b' end), 1, 6))::bit(24)::int % 601) - 300) / 10000.0)), 4)
  from b
$f$;
