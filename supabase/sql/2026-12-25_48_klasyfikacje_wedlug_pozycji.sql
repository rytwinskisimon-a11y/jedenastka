-- Klasyfikacje z medalami liczą się według pozycji: gole tylko napastnikom, asysty pomocnikom, odbiory obrońcom, czyste konta bramkarzom.
-- Pozycja gracza to ta, którą miał w chwili meczu (pole p w składzie); u zawodnika komputera decyduje miejsce w ustawieniu, a u rezerwowego jego pozycja z ławki.
-- Przy okazji zapytanie rozpakowuje zapis meczu tylko raz: po 12 kolejkach 0,17 s zamiast 2,2 s.
create or replace function public.league_stats(p_lg text, p_season integer) returns jsonb language sql stable set search_path to '' as $f$
  with b as materialized (
    select m.home, m.away, m.hg, m.ag, j.lu, j.tl, j.fm, j.bb, j.ps, j.pp
      from public.league_matches m cross join lateral jsonb_to_record(m.sim) as j(lu jsonb, tl jsonb, fm jsonb, bb jsonb, ps text, pp text)
     where m.lg = p_lg and m.season = p_season and m.hg is not null and m.sim is not null),
  s as materialized (
    select case sd when 0 then b.home else b.away end as club, case sd when 0 then b.away else b.home end as opp, case sd when 0 then b.ag else b.hg end as lost,
           sd, b.tl, b.ps, b.pp, b.lu->sd->0->>'n' as kn, b.lu->(1 - sd)->0->>'n' as okn, o.nm, o.po
      from b cross join generate_series(0, 1) sd
      cross join lateral (select split_part(b.fm->>sd, '-', 1)::int as d1, split_part(b.fm->>sd, '-', 2)::int as d2) f
      cross join lateral (select jsonb_object_agg(y.q, y.n) as nm, jsonb_object_agg(y.q, y.p) as po from (
        select case when z.o <= 11 then coalesce((z.x->>'q')::int, z.o::int - 1) else z.o::int - 1 end as q, z.x->>'n' as n,
               case when z.x ? 'n' or z.o > 11 then z.x->>'p' when z.o = 1 then 'BR' when z.o - 1 <= f.d1 then 'OBR' when z.o - 1 <= f.d1 + f.d2 then 'POM' else 'NAP' end as p
          from jsonb_array_elements(b.lu->sd) with ordinality z(x, o)
        union all select (u->>'q')::int, null, u->>'p' from jsonb_array_elements(coalesce(b.bb->sd, '[]'::jsonb)) u where jsonb_typeof(u->'q') = 'number') y) o),
  e as materialized (
    select s.club, s.opp, s.okn, x.e->>2 as ty, w.sl, w.asl, s.nm->>w.sl::text as n, s.po->>w.sl::text as p, s.nm->>w.asl::text as an, s.po->>w.asl::text as ap
      from s cross join lateral jsonb_array_elements(s.tl) x(e)
      cross join lateral (select case when jsonb_typeof(x.e->3) = 'number' then (x.e->>3)::int end as sl, case when jsonb_typeof(x.e->4) = 'number' then (x.e->>4)::int end as asl) w
     where x.e->>2 in ('g', 'i', 's', 'y', 'r') and (x.e->>1)::int = s.sd),
  r as (
    select 'g' as k, club, sl, n from e where ty = 'g' and p = 'NAP'
    union all select 'a', club, asl, an from e where ty = 'g' and ap = 'POM'
    union all select 'iv', club, sl, n from e where ty = 'i' and p = 'OBR'
    union all select 'cs', club, 0, kn from s where lost = 0
    union all select 'sv', opp, 0, okn from e where ty = 's'
    union all select 'yc', club, sl, n from e where ty = 'y'
    union all select 'rc', club, sl, n from e where ty = 'r'
    union all select v.k, s.club, v.sl, s.nm->>v.sl::text
      from s cross join generate_series(1, length(s.ps) / 3) g
      cross join lateral (select case when substr(s.ps, 3 * g, 1) = 'k' then 'pa' else 'px' end as k,
        position(substr(s.ps, case when substr(s.ps, 3 * g, 1) = 'k' then 3 * g - 2 else 3 * g - 1 end, 1) in '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ') - 1 as sl) v
     where length(coalesce(s.ps, '')) >= 270 and (substr(s.pp, g, 1) = '1')::int = s.sd),
  q as (
    select k, club, n, case when n is null then sl end as sl, count(*) as c, row_number() over (partition by k order by count(*) desc, club, n, case when n is null then sl end) as rn
      from r group by k, club, n, case when n is null then sl end)
  select coalesce(jsonb_object_agg(z.k, z.rows), '{}'::jsonb) from (select k, jsonb_agg(jsonb_build_array(club, sl, n, c) order by c desc, club) as rows from q where rn <= 15 group by k) z
$f$;
do $m$ declare d text;
begin
  select pg_get_functiondef('public.league_awards(integer)'::regprocedure) into d;
  if position('(''g'', ''g'', ''gole''), (''a'', ''a'', ''asysty''), (''iv'', ''i'', ''odbiory''), (''cs'', ''c'', ''czyste konta'')' in d) = 0 then raise exception 'league_awards: wzorzec'; end if;
  execute replace(d, '(''g'', ''g'', ''gole''), (''a'', ''a'', ''asysty''), (''iv'', ''i'', ''odbiory''), (''cs'', ''c'', ''czyste konta'')',
    '(''g'', ''g'', ''gole napastników''), (''a'', ''a'', ''asysty pomocników''), (''iv'', ''i'', ''odbiory obrońców''), (''cs'', ''c'', ''czyste konta bramkarzy'')');
end $m$;
