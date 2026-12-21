-- Kluby AI rozwijają się każdego dnia, a nie kopiują właściciela.
-- Norma to siła, jaką miałby klub przeciętnie aktywnego gracza o takim samym stażu konta jak właściciele w tej lidze.
-- Punkt odniesienia ligi leży w połowie drogi (średnia geometryczna) między tą normą a prawdziwą siłą klubów właścicieli.
-- Kto rozwija się szybciej niż norma, wyprzedza kolejne kluby AI; kto wolniej, spada w tabeli, ale liga nigdy nie ucieka całkiem.
-- Zabezpieczenia: punkt odniesienia nie jest wyższy niż 125% i nie niższy niż 80% siły właścicieli.
create or replace function public.par_strength(p_days numeric)
 returns numeric language plpgsql immutable set search_path to '' as $function$
declare d numeric[] := array[1, 3, 7, 14, 21, 30, 45, 60, 90, 120, 150, 180];
  s numeric[] := array[320, 700, 1535, 3550, 6250, 10700, 20000, 32400, 64700, 106000, 158000, 225000];
  x numeric := greatest(0, coalesce(p_days, 0)); i int;
begin
  if x <= 1 then return 300 + 20 * x; end if;
  if x >= 180 then return round(s[12] * power(x / 180, 1.9)); end if;
  for i in 1..11 loop
    if x <= d[i + 1] then return round(s[i] * power(x / d[i], ln(s[i + 1] / s[i]) / ln(d[i + 1] / d[i]))); end if;
  end loop;
  return s[12];
end $function$;

create or replace function public.league_ref(p_lg text)
 returns numeric language sql stable set search_path to '' as $function$
  with o as (
    select ((z.t->>'A')::numeric + (z.t->>'D')::numeric + (z.t->>'M')::numeric) / 3 as s, z.age
      from (select public.club_team(c.id, 300) as t, (extract(epoch from now() - coalesce(p.created_at, now())) / 86400.0)::numeric as age
              from public.clubs c join public.players p on p.user_id = c.owner where c.lg = p_lg) z),
  m as (select exp(percentile_cont(0.5) within group (order by ln(greatest(1, o.s)::double precision))) as s,
               exp(percentile_cont(0.5) within group (order by ln(public.par_strength(o.age)::double precision))) as par from o)
  select greatest(300, coalesce(least(greatest(sqrt(m.par * m.s), 0.80 * m.s), 1.25 * m.s), 0))::numeric from m
$function$;

-- Finanse klubu w profilu: kibice, dochód z ostatniego meczu i sponsor. Klub gracza bierze je z wizytówki właściciela,
-- klub AI ma wartości wyliczone ze swojej siły.
create or replace function public.club_fin(p_club smallint)
 returns jsonb language plpgsql stable set search_path to '' as $function$
declare c record; p jsonb; t jsonb; s numeric; fans int;
begin
  select k.id, k.lg, k.owner into c from public.clubs k where k.id = p_club;
  if c.id is null then return null; end if;
  if c.owner is not null then
    select pl.pub into p from public.players pl where pl.user_id = c.owner;
    return jsonb_build_object('o', true, 'f', case when jsonb_typeof(p->'kf') = 'number' then p->'kf' end,
      'i', case when jsonb_typeof(p->'ki') = 'number' then p->'ki' end, 's', case when jsonb_typeof(p->'ks') = 'string' then p->'ks' end);
  end if;
  t := public.club_team(c.id, public.league_ref(c.lg));
  s := ((t->>'A')::numeric + (t->>'D')::numeric + (t->>'M')::numeric) / 3;
  fans := (round(least(60000, 400 * power(greatest(s, 100) / 250, 0.6)) / 10) * 10)::int;
  return jsonb_build_object('o', false, 'f', fans, 'i', (round(fans * 0.9 * greatest(1, power(s / 250, 0.45)) / 100) * 100)::int,
    's', (array['Piekarnia Złoty Kłos', 'Auto-Serwis Tłok', 'Hurtownia Śruba'])[1 + (c.id % 3)]);
end $function$;

do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.player_api_tit(uuid,text,jsonb,boolean)'::regprocedure);
  if position('club_fin' in d) = 0 then
    n := replace(d, $a$    r := jsonb_set(r, '{data,club,titles}',$a$, $b$    r := jsonb_set(r, '{data,club,fin}', coalesce(public.club_fin(v_cid), 'null'::jsonb));
    r := jsonb_set(r, '{data,club,titles}',$b$);
    if n = d then raise exception 'player_api_tit: brak miejsca na finanse klubu'; end if;
    execute n;
  end if;
end $patch$;

revoke all on function public.par_strength(numeric), public.club_fin(smallint) from public, anon, authenticated;
grant execute on function public.par_strength(numeric), public.club_fin(smallint) to service_role;
