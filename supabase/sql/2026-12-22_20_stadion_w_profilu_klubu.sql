-- Stadion każdego klubu do podglądu w profilu klubu (pole sd w odpowiedzi clubinfo).
-- Klub gracza: poziom stadionu, kibice i poziomy budynków z jego stanu gry.
-- Klub komputera: stadion zależy od poziomu klubu (od 1 dla najsłabszych do 4 dla czołówki) i rośnie o jeden poziom co dwa sezony, najwyżej do poziomu 10
-- (gracze mogą dojść do 15). Kibiców ma stałą część pojemności, od 55% do 95%, inną w każdym klubie.
-- Liczba kibiców klubu komputera w club_fin bierze się z tego samego stadionu.
create or replace function public.club_stadium(p_id smallint) returns jsonb language sql stable set search_path to '' as $f$
  select case when c.owner is not null then
      (select jsonb_build_object('ai', false, 'lv', z.lv, 'cap', (round(800 * power(z.lv, 1.5) / 100) * 100)::int, 'fans', z.fans, 'bl', z.bl)
         from (select least(15, greatest(1, coalesce(case when jsonb_typeof(p.state->'club'->'st') = 'number' then (p.state->'club'->>'st')::numeric::int end, 1))) as lv,
                      greatest(0, coalesce(case when jsonb_typeof(p.state->'club'->'fans') = 'number' then round((p.state->'club'->>'fans')::numeric)::int end, 400)) as fans,
                      case when jsonb_typeof(p.state->'club'->'bld') = 'object' then p.state->'club'->'bld' else '{}'::jsonb end as bl
                 from public.players p where p.user_id = c.owner) z)
    else
      (select jsonb_build_object('ai', true, 'lv', a.lv, 'cap', (round(800 * power(a.lv, 1.5) / 100) * 100)::int,
                'fans', (round(round(800 * power(a.lv, 1.5) / 100) * 100 * (0.55 + 0.40 * ((('x' || substr(md5(c.id::text || ':fans'), 1, 6))::bit(24)::int % 1000) / 999.0)) / 10) * 10)::int, 'bl', '{}'::jsonb)
         from (select least(10, greatest(1, 1 + round((c.factor - 0.5) / 0.25)::int + (coalesce((select season from public.league_meta limit 1), 1) - 1) / 2)) as lv) a)
    end
  from public.clubs c where c.id = p_id
$f$;
revoke all on function public.club_stadium(smallint) from public, anon, authenticated;
grant execute on function public.club_stadium(smallint) to service_role;
