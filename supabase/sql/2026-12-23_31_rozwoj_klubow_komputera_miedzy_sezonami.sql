-- 2026-12-23: rozwój klubów komputera między sezonami (migracje liga_drabina_i_rozwoj_klubow_komputera
-- oraz club_dev_uprawnienia_dla_serwera_gry).
--
-- UWAGA NA PRZYSZŁOŚĆ: nowa tabela musi mieć nadane prawa dla service_role. Funkcje gry działają z prawami
-- wywołującego (service_role), więc bez "grant ... to service_role" serwer gry zwraca błąd 500.
-- Tutaj zabrakło tego przez około dwie minuty (11:25:28 do 11:27 UTC).

create table if not exists public.club_dev (
  club smallint not null, season int not null, dev numeric not null, kind text not null, exp_rank int, act_rank int, at timestamptz not null default now(),
  primary key (club, season));
alter table public.club_dev enable row level security;
revoke all on table public.club_dev from public, anon, authenticated;
grant select, insert, update, delete on table public.club_dev to service_role;

-- zmiana siły klubu w danym sezonie: zapisana po poprzednim sezonie, a gdy jej nie ma (sezon 1), dawna losowa od -7% do +7%
create or replace function public.club_dev_of(p_id smallint, p_k int) returns numeric language sql stable set search_path to '' as $f$
  select coalesce((select d.dev from public.club_dev d where d.club = p_id and d.season = p_k),
    1 + (((('x' || substr(md5(p_id::text || ':s' || p_k::text), 1, 6))::bit(24)::int % 1401) - 700) / 10000.0))
$f$;

-- mnożnik klubu po wszystkich dotychczasowych sezonach, bez dziennych wahań i bez drabiny
create or replace function public.club_f0(p_id smallint) returns numeric language sql stable set search_path to '' as $f$
  select least(1.40, greatest(0.45, c.factor * coalesce((select exp(sum(ln(public.club_dev_of(c.id, k)))) from generate_series(1, greatest(1, (select season from public.league_meta limit 1))) k), 1)))::numeric
  from public.clubs c where c.id = p_id
$f$;

-- koniec sezonu: klub, który skończył wyżej, niż wskazywała jego siła, rośnie (0,8% za każde miejsce, najwyżej 5%); ten, który zawiódł, słabnie.
-- Do tego mały los (do 3%) i rzadko duży zwrot: sezon przełomowy albo kryzys (9-15%), średnio jeden klub na ligę.
create or replace function public.club_dev_roll(p_season int) returns int language plpgsql set search_path to '' as $f$
declare l record; r record; n int := 0; h bigint; base numeric; noise numeric; ev numeric; d numeric; kind text; f0 numeric;
begin
  for l in select lg from public.leagues loop
    for r in
      with st as (select c.id, c.owner, public.league_strength(c.id, public.league_ref(l.lg)) as s from public.clubs c where c.lg = l.lg),
      ex as (select st.id, st.owner, (row_number() over (order by st.s desc, st.id))::int as exp_rank from st)
      select ex.id, ex.exp_rank, t.place as act_rank from ex join public.league_table(l.lg, p_season) t on t.club = ex.id where ex.owner is null
    loop
      base := least(0.05, greatest(-0.05, (r.exp_rank - r.act_rank) * 0.008));
      noise := ((('x' || substr(md5(r.id::text || ':n' || (p_season + 1)::text), 1, 6))::bit(24)::int % 601) - 300) / 10000.0;
      h := ('x' || substr(md5(r.id::text || ':e' || (p_season + 1)::text), 1, 6))::bit(24)::int;
      f0 := public.club_f0(r.id);
      ev := case when h % 16 = 0 and f0 < 1.15 then (9 + (h / 16) % 7) / 100.0 when h % 16 = 1 and f0 > 0.60 then -(9 + (h / 16) % 7) / 100.0 else 0 end;
      d := round(least(1.18, greatest(0.82, (1 + base) * (1 + noise) * (1 + ev))), 4);
      kind := case when ev > 0 then 'przelom' when ev < 0 then 'kryzys' when d >= 1.02 then 'wzrost' when d <= 0.98 then 'spadek' else 'bez zmian' end;
      insert into public.club_dev(club, season, dev, kind, exp_rank, act_rank) values (r.id, p_season + 1, d, kind, r.exp_rank, r.act_rank) on conflict (club, season) do nothing;
      n := n + 1;
    end loop;
  end loop;
  return n;
end $f$;

-- to, co widzi gracz w profilu klubu: zmiana w tym sezonie i historia
create or replace function public.club_trend(p_id smallint) returns jsonb language sql stable set search_path to '' as $f$
  select jsonb_build_object('p', round((public.club_dev_of(p_id, m.season) - 1) * 100, 1),
    'k', coalesce((select d.kind from public.club_dev d where d.club = p_id and d.season = m.season), 'los'),
    'h', (select coalesce(jsonb_agg(jsonb_build_array(d.season, round((d.dev - 1) * 100, 1), d.kind, d.exp_rank, d.act_rank) order by d.season desc), '[]'::jsonb)
            from (select * from public.club_dev x where x.club = p_id order by x.season desc limit 6) d))
  from public.league_meta m limit 1
$f$;

-- siła klubu komputera: mnożnik po sezonach, potem drabina ligi (league_levels z pliku _30), na końcu dzienne wahanie
create or replace function public.club_factor(p_id smallint, p_at timestamp with time zone default now())
returns numeric language sql stable set search_path to '' as $function$
  with m as (select season, starts_on from public.league_meta limit 1),
  c as (select id, factor, lg from public.clubs where id = p_id),
  h as (select c.id, c.factor, c.lg, m.season, m.starts_on from c, m),
  g as (select coalesce(exp(sum(ln(1 + (public.club_dev_of(h.id, k) - 1)
            * case when k < h.season then 1 else least(1, greatest(0, (p_at::date - h.starts_on) / 15.0)) end))), 1)::numeric as dev
        from h, generate_series(1, greatest(1, (select season from m))) k),
  b as (select h.id, least(1.40, greatest(0.45, h.factor * g.dev)) as f0, s.mid, s.low from h, g, lateral public.league_levels(h.lg) s)
  select round((case when b.f0 >= 1.05 then b.f0
                     when b.f0 >= 0.85 then b.mid * power(1.05 / b.mid, (b.f0 - 0.85) / 0.20)
                     else b.low * power(b.mid / b.low, greatest(-0.6, (b.f0 - 0.55) / 0.30)) end)
         * (1 + (((('x' || substr(md5(b.id::text || ':d' || to_char(p_at, 'YYYYMMDD') || case when extract(hour from p_at) < 15 then 'a' else 'b' end), 1, 6))::bit(24)::int % 601) - 300) / 10000.0)), 4)
  from b
$function$;

revoke all on function public.club_dev_of(smallint, int), public.club_f0(smallint), public.club_dev_roll(int), public.club_trend(smallint) from public, anon, authenticated;
grant execute on function public.club_dev_of(smallint, int), public.club_f0(smallint), public.club_dev_roll(int), public.club_trend(smallint) to service_role;

-- league_tick: po honours_save(v_season) doszło "perform public.club_dev_roll(v_season);"
-- league_info: w danych klubu doszło pole 'dv' = club_trend(c.id) dla klubów bez właściciela.
