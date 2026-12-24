CREATE OR REPLACE FUNCTION public.fat_coef(p_e jsonb, p_role integer)
 RETURNS numeric
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  -- ile siły zawodnik traci do 90. minuty: pomocnik biega najwięcej, bramkarz najmniej. Pełna Kondycja (6% potencjału u pomocnika, 4,5% u obrońcy i napastnika, 1,25% u bramkarza) zdejmuje dziewięć dziesiątych straty
  select (array[0.10, 0.40, 0.50, 0.40])[p_role + 1]
    * (1 - 0.9 * least(1, coalesce(((p_e->'k'->>'w')::numeric) / nullif((p_e->>'r')::numeric * (array[0.0125, 0.045, 0.06, 0.045])[p_role + 1], 0), 0.85)))
$function$;

CREATE OR REPLACE FUNCTION public.role_attrs(p_role text, p_r numeric)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  select case p_role
    when 'BR' then jsonb_build_object('b', round(p_r * 0.30), 'p', round(p_r * 0.075), 'o', round(p_r * 0.05), 'v', round(p_r * 0.03), 'w', round(p_r * 0.0106, 1))
    when 'OBR' then jsonb_build_object('o', round(p_r * 0.225), 'p', round(p_r * 0.10), 'd', round(p_r * 0.075), 'v', round(p_r * 0.09), 'w', round(p_r * 0.0383, 1))
    when 'POM' then jsonb_build_object('p', round(p_r * 0.15), 'd', round(p_r * 0.10), 'a', round(p_r * 0.075), 'o', round(p_r * 0.075), 'c', round(p_r * 0.05), 'v', round(p_r * 0.08), 'w', round(p_r * 0.051, 1))
    else jsonb_build_object('a', round(p_r * 0.15), 'f', round(p_r * 0.125), 's', round(p_r * 0.10), 'c', round(p_r * 0.075), 'v', round(p_r * 0.09), 'w', round(p_r * 0.0383, 1)) end
$function$;

CREATE OR REPLACE FUNCTION public.sk_attrs(p_sk jsonb, p_k numeric)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  select jsonb_build_object('a', round((p_sk->>0)::numeric * p_k), 'o', round((p_sk->>1)::numeric * p_k), 'p', round((p_sk->>2)::numeric * p_k), 'b', round((p_sk->>3)::numeric * p_k),
    'c', round((p_sk->>4)::numeric * p_k), 's', round((p_sk->>5)::numeric * p_k), 'd', round((p_sk->>6)::numeric * p_k), 'f', round((p_sk->>7)::numeric * p_k))
    || case when jsonb_array_length(p_sk) >= 9 and jsonb_typeof(p_sk->8) = 'number' then jsonb_build_object('v', round((p_sk->>8)::numeric * p_k)) else '{}'::jsonb end
    || case when jsonb_array_length(p_sk) >= 10 and jsonb_typeof(p_sk->9) = 'number' then jsonb_build_object('w', round((p_sk->>9)::numeric * p_k, 1)) else '{}'::jsonb end
$function$;

CREATE OR REPLACE FUNCTION public.match_pens(p_sim jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
-- Seria rzutów karnych po remisie w pucharze. Strzelają zawodnicy, którzy skończyli mecz, od najlepszego wykonawcy (Skuteczność i Strzały), przeciw Bronieniu bramkarza.
-- Wynik: lista [drużyna, numer zawodnika z protokołu, 1 gol / 0 obrona / 2 pudło]. Najpierw po pięć strzałów, potem do pierwszej różnicy.
declare q int[] := array_fill(0, array[22]); e jsonb; p jsonb; i int; j int; k int; n int; g int[] := array[0, 0]; t int[] := array[0, 0]; f0 int; res jsonb := '[]'::jsonb; ord int[][] := array_fill(null::int, array[2, 10]); cnt int[] := array[0, 0]; r record;
  fin numeric[] := array_fill(0::numeric, array[22]); gk numeric[] := array[1, 1]; pg numeric; x numeric; lf int; win int;
begin
  for i in 0..1 loop
    for j in 0..10 loop q[i * 11 + j + 1] := coalesce((p_sim->'px'->i->j->>'q')::int, j); end loop;
    for e in select y from jsonb_array_elements(p_sim->'tl') y where y->>2 in ('c', 'r') and (y->>1)::int = i loop
      for j in 1..11 loop
        if q[i * 11 + j] = (e->>3)::int then q[i * 11 + j] := case when e->>2 = 'r' then -1 when jsonb_array_length(e) >= 5 then (e->>4)::int else q[i * 11 + j] end; exit; end if;
      end loop;
    end loop;
    for j in 1..11 loop
      n := q[i * 11 + j]; continue when n < 0;
      p := coalesce((select b from jsonb_array_elements(coalesce(p_sim->'px'->i, '[]'::jsonb)) with ordinality z(b, o) where coalesce((b->>'q')::int, o::int - 1) = n limit 1),
        (select b || jsonb_build_object('k', public.role_attrs(b->>'p', (b->>'r')::numeric)) from jsonb_array_elements(coalesce(p_sim->'bb'->i, '[]'::jsonb)) b where (b->>'q')::int = n limit 1), '{}'::jsonb);
      if j = 1 then gk[i + 1] := greatest(1, coalesce((p->'k'->>'b')::numeric, 0)) / 0.6;
      else fin[i * 11 + j] := greatest(1, coalesce((p->'k'->>'f')::numeric, 0) + 0.5 * coalesce((p->'k'->>'s')::numeric, 0), 0.06 * coalesce((p->>'r')::numeric, 1)) / 0.35; end if;
    end loop;
    for r in select s from generate_series(2, 11) s where q[i * 11 + s] >= 0 order by fin[i * 11 + s] desc, s loop cnt[i + 1] := cnt[i + 1] + 1; ord[i + 1][cnt[i + 1]] := r.s; end loop;
  end loop;
  f0 := (random() < 0.5)::int;
  for k in 0..59 loop
    i := (f0 + k) % 2; j := ord[i + 1][1 + t[i + 1] % cnt[i + 1]]; t[i + 1] := t[i + 1] + 1;
    pg := least(0.90, greatest(0.58, 0.76 * power((fin[i * 11 + j] / gk[2 - i])::double precision, 0.18)::numeric));
    x := random(); if x < pg then g[i + 1] := g[i + 1] + 1; end if;
    res := res || jsonb_build_array(jsonb_build_array(i, q[i * 11 + j], case when x < pg then 1 when x < pg + (1 - pg) * 0.7 then 0 else 2 end));
    -- koniec, gdy rywal nie może już odrobić (w pierwszych pięciu) albo po równej liczbie strzałów jest różnica
    if k < 10 then exit when g[1] > g[2] + 5 - t[2] or g[2] > g[1] + 5 - t[1];
    else exit when t[1] = t[2] and g[1] <> g[2]; end if;
    exit when k = 9 and g[1] <> g[2];
  end loop;
  return res;
end $function$;
revoke all on function public.fat_coef(jsonb, integer) from public, anon, authenticated;
revoke all on function public.match_pens(jsonb) from public, anon, authenticated;
grant execute on function public.fat_coef(jsonb, integer), public.match_pens(jsonb) to service_role;

create or replace function pg_temp.rp(d text, a text, b text, n int default 1) returns text language plpgsql as $f$ begin if (length(d) - length(replace(d, a, ''))) / length(a) <> n then raise exception 'brak miejsca: %', left(a, 80); end if; return replace(d, a, replace(b, '@@', a)); end $f$;
do $mig$ declare d text; begin
d := pg_get_functiondef('public.match_sim(jsonb,jsonb,integer,jsonb)'::regprocedure);
d := pg_temp.rp(d, $a$
declare vs numeric;$a$, $b$
declare fa numeric[] := array[1, 1]; fd numeric[] := array[1, 1]; fm numeric[] := array[1, 1]; fp numeric[] := array_fill(1::numeric, array[22]); rr numeric[] := array_fill(0::numeric, array[22]); lc numeric[] := array_fill(0::numeric, array[22]); sn int[] := array_fill(0, array[22]); wa numeric[] := array_fill(0::numeric, array[22]); wd numeric[] := array_fill(0::numeric, array[22]); wm numeric[] := array_fill(0::numeric, array[22]); ba numeric[] := array[0, 0]; bd numeric[] := array[0, 0]; bm numeric[] := array[0, 0]; ls numeric[] := array[1, 1]; rf boolean := true; ix int; ca numeric; cd numeric; cm numeric; vs numeric;$b$);
d := pg_temp.rp(d, $a$  -- skład z początku tego przeliczenia; zmiany zawodników komputera odtwarzają się z protokołu meczu
$a$, $b$  -- zmęczenie: udział każdego zawodnika w liniach (te same wagi co w team_lines) i siła linii na początku przeliczenia
  for i in 1..2 loop
    ls[i] := (case substr(T[i]->>'tx', 2, 1) when 'w' then 1.25 when 'n' then 0.85 else 1 end) * (case substr(T[i]->>'tx', 3, 1) when 's' then 1.15 when 'w' then 0.88 else 1 end);
    for j in 1..11 loop
      ix := (i - 1) * 11 + j; role := case when j = 1 then 0 when j - 1 <= d1[i] then 1 when j - 1 <= d1[i] + d2[i] then 2 else 3 end;
      wa[ix] := (case role when 3 then 1 when 2 then 0.25 else 0 end) / 3.75 + 1.0 / 11;
      wd[ix] := (case role when 1 then 1 when 2 then 0.25 when 0 then 1.2 else 0 end) / 5.95 + 1.0 / 11;
      wm[ix] := (case role when 2 then 1 when 0 then 0 else 0.2 end) / 4.4 + 1.0 / 11;
      x := coalesce((T[i]->'xi'->(j - 1)->>'r')::numeric, 1); ba[i] := ba[i] + wa[ix] * x; bd[i] := bd[i] + wd[ix] * x; bm[i] := bm[i] + wm[ix] * x;
    end loop;
  end loop;
@@$b$);
d := pg_temp.rp(d, $a$        av[i] := av[i] * 1.01; dv[i] := dv[i] * 1.01;
        if fo is not null then done$a$, $b$        if fo is not null then done$b$);
d := pg_temp.rp(d, $a$  ph := mv[1] / (mv[1] + mv[2]); rate :=$a$, $b$  -- kto od której minuty jest na boisku i jak szybko się męczy
  for i in 1..2 loop for j in 1..11 loop
    ix := (i - 1) * 11 + j; rr[ix] := coalesce((T[i]->'xi'->(j - 1)->>'r')::numeric, 1); lc[ix] := public.fat_coef(T[i]->'xi'->(j - 1), case when j = 1 then 0 when j - 1 <= d1[i] then 1 when j - 1 <= d1[i] + d2[i] then 2 else 3 end) * ls[i];
  end loop; end loop;
  if p_prev is not null then
    for x_e in select e from jsonb_array_elements(tl) e where e->>2 in ('c', 'z') and jsonb_array_length(e) >= 5 loop
      for j in 1..11 loop if qs[(x_e->>1)::int * 11 + j] = (x_e->>4)::int then sn[(x_e->>1)::int * 11 + j] := (x_e->>0)::int; end if; end loop;
    end loop;
  end if;
@@$b$);
d := pg_temp.rp(d, $a$yl[(i - 1) * 11 + sl] := 0; av[i] := av[i] * 1.01; dv[i] := dv[i] * 1.01;$a$, $b$yl[(i - 1) * 11 + sl] := 0;$b$, 2);
d := pg_temp.rp(d, $a$'k', public.role_attrs(x_e->>'p', (x_e->>'r')::numeric)));
          end if;$a$, $b$'k', public.role_attrs(x_e->>'p', (x_e->>'r')::numeric)));
            rr[(i - 1) * 11 + sl] := (x_e->>'r')::numeric; sn[(i - 1) * 11 + sl] := mi; lc[(i - 1) * 11 + sl] := public.fat_coef(T[i]->'xi'->(sl - 1), case when sl - 1 <= d1[i] then 1 when sl - 1 <= d1[i] + d2[i] then 2 else 3 end) * ls[i]; rf := true;
          end if;$b$);
d := pg_temp.rp(d, $a$'k', public.role_attrs(x_e->>'p', (x_e->>'r')::numeric))); exit;$a$, $b$'k', public.role_attrs(x_e->>'p', (x_e->>'r')::numeric)));
            rr[(i - 1) * 11 + sl] := (x_e->>'r')::numeric; sn[(i - 1) * 11 + sl] := mi; lc[(i - 1) * 11 + sl] := public.fat_coef(T[i]->'xi'->(sl - 1), case when sl - 1 <= d1[i] then 1 when sl - 1 <= d1[i] + d2[i] then 2 else 3 end) * ls[i]; rf := true; exit;$b$);
d := pg_temp.rp(d, $a$order by coalesce((T[i]->'xi'->(cand - 1)->>'f')::numeric, 100), (T[i]->'xi'->(cand - 1)->>'r')::numeric, cand offset$a$, $b$order by (0.5 + 0.005 * coalesce((T[i]->'xi'->(cand - 1)->>'f')::numeric, 100)) * (1 - lc[(i - 1) * 11 + cand]), (T[i]->'xi'->(cand - 1)->>'r')::numeric, cand offset$b$);
d := pg_temp.rp(d, $a$            continue when x_e is null;
            done[$a$, $b$            -- rezerwowy wchodzi tylko wtedy, gdy świeży da drużynie więcej niż zmęczony kolega
            continue when x_e is null or (x_e->>'r')::numeric < rr[(i - 1) * 11 + sl] * (1 - lc[(i - 1) * 11 + sl]) * 0.97;
            done[$b$);
d := pg_temp.rp(d, $a$    if mi - ad1 in (58, 67, 76) then
      for i in 1..2 loop
$a$, $b$@@        -- najwyżej pięć zmian w drużynie razem ze zmianami właściciela
        continue when (select count(*) from jsonb_array_elements(tl) e where e->>2 in ('c', 'z') and (e->>1)::int = i - 1) >= 5;
$b$);
d := pg_temp.rp(d, $a$    -- każda minuta ma swoją drużynę przy piłce$a$, $b$    -- zmęczenie: w drugiej połowie zawodnik słabnie. Kondycja to opóźnia, wysoki pressing i szybkie tempo przyspieszają, rezerwowy wchodzi świeży
    if rf or mi - ad1 > 45 then
      rf := false;
      for i in 1..2 loop
        ca := 0; cd := 0; cm := 0;
        for j in 1..11 loop
          ix := (i - 1) * 11 + j;
          fp[ix] := 1 - least(0.60, lc[ix] * greatest(0, least(1.1, (mi - (case when sn[ix] = 0 then ad1 else sn[ix] end) - 45) / 45.0)));
          x := rr[ix] * fp[ix]; ca := ca + wa[ix] * x; cd := cd + wd[ix] * x; cm := cm + wm[ix] * x;
        end loop;
        fa[i] := ca / greatest(0.01, ba[i]); fd[i] := cd / greatest(0.01, bd[i]); fm[i] := cm / greatest(0.01, bm[i]);
      end loop;
    end if;
    ph := mv[1] * fm[1] / (mv[1] * fm[1] + mv[2] * fm[2]);
@@$b$);
d := pg_temp.rp(d, $a$    q := least(0.75, greatest(0.04, q * least(0.6,$a$, $b$    q := q * power((fp[(2 - p0) * 11 + ic] / fp[(p0 - 1) * 11 + bh])::double precision, 0.5)::numeric;
@@$b$);
d := pg_temp.rp(d, $a$then lf := 1.25 * power(lf / 1.25, 0.35);$a$, $b$then lf := 1.25 * power(lf / 1.25, 0.12);$b$);
d := pg_temp.rp(d, $a$end if; lf := lf * tmf;$a$, $b$end if; lf := lf * tmf * fa[sd] / fd[od];$b$);
d := pg_temp.rp(d, $a$(T[sd]->'xi'->(i - 1)->>'r')::numeric * (case when i - 1 <= n1 then 0.35$a$, $b$(T[sd]->'xi'->(i - 1)->>'r')::numeric * fp[(sd - 1) * 11 + i] * (case when i - 1 <= n1 then 0.35$b$);
d := pg_temp.rp(d, $a$0.05 * (T[od]->'xi'->(dl - 1)->>'r')::numeric);
    sr :=$a$, $b$0.05 * (T[od]->'xi'->(dl - 1)->>'r')::numeric) * fp[(od - 1) * 11 + dl]; vs := vs * fp[(sd - 1) * 11 + sl];
    sr :=$b$);
d := pg_temp.rp(d, $a$greatest(1, coalesce((P->>'a')::numeric, 0), 0.1 * rs))::double precision, 0.8)$a$, $b$greatest(1, coalesce((P->>'a')::numeric, 0), 0.1 * rs) * fp[(od - 1) * 11 + dl] / fp[(sd - 1) * 11 + sl])::double precision, 0.8)$b$);
d := pg_temp.rp(d, $a$greatest(1, 0.175 * rs))::double precision, 0.5)));
    if random() >= pacc$a$, $b$greatest(1, 0.175 * rs) * fp[(sd - 1) * 11 + sl])::double precision, 0.5)));
    if random() >= pacc$b$);
d := pg_temp.rp(d, $a$    if kq = 2 then x := x *$a$, $b$    fin := fin * fp[(sd - 1) * 11 + sl]; x := x * fp[(od - 1) * 11 + 1];
@@$b$);
d := pg_temp.rp(d, $a$::double precision, 0.3)::numeric));
    n1 := d1[sd];$a$, $b$::double precision, 0.3)::numeric)) * power(fp[(sd - 1) * 11 + bh]::double precision, 0.6)::numeric;
    n1 := d1[sd];$b$);
d := pg_temp.rp(d, $a$      tot := 0; x := 0;
      for j in (2 + nd)..(1 + nd + d2[od]) loop$a$, $b$      -- zmęczony rozgrywający podaje gorzej, a zmęczeni pomocnicy rywala słabiej naciskają
      cq := cq * power(fp[(sd - 1) * 11 + s2]::double precision, 0.7)::numeric;
@@$b$);
d := pg_temp.rp(d, $a$tot := tot + coalesce((T[od]->'xi'->(j - 1)->'k'->>'o')::numeric, 0.075 * (T[od]->'xi'->(j - 1)->>'r')::numeric);$a$, $b$tot := tot + coalesce((T[od]->'xi'->(j - 1)->'k'->>'o')::numeric, 0.075 * (T[od]->'xi'->(j - 1)->>'r')::numeric) * fp[(od - 1) * 11 + j];$b$);
d := pg_temp.rp(d, $a$when sc[sd] - sc[od] >= 6 then 0.14 when sc[sd] - sc[od] = 5 then 0.24 when sc[sd] - sc[od] = 4 then 0.38 when sc[sd] - sc[od] = 3 then 0.58 when sc[sd] - sc[od] = 2 then 0.84 else 1 end$a$, $b$when sc[sd] - sc[od] >= 6 then 0.05 when sc[sd] - sc[od] = 5 then 0.08 when sc[sd] - sc[od] = 4 then 0.14 when sc[sd] - sc[od] = 3 then 0.28 when sc[sd] - sc[od] = 2 then 0.62 else 1 end$b$, 2);
if md5(rtrim(d, E' \n')) <> '7030118fbb73bc4de485a64e225d74df' then raise exception 'inny wynik: match_sim'; end if; execute d;
d := pg_get_functiondef('public.cup_tick()'::regprocedure);
d := pg_temp.rp(d, $a$    s := m.sim; g1 := (s->>'hg')::int; g2 := (s->>'ag')::int;
$a$, $b$@@    -- remis: serię rzutów karnych losuje się po ostatnim gwizdku, a gracze oglądają ją strzał po strzale (osiem sekund na strzał). Dopiero potem mecz się kończy
    if g1 = g2 then
      if s->'pen' is null then
        s := s || jsonb_build_object('pen', public.match_pens(s), 'pt', floor(extract(epoch from now())) + 5);
        update public.cup_matches set sim = s where comp = m.comp and season = m.season and round = m.round and slot = m.slot;
      end if;
      continue when extract(epoch from now()) < (s->>'pt')::numeric + 8 * jsonb_array_length(s->'pen') + 6;
      select count(*) filter (where e->>0 = '0' and e->>2 = '1'), count(*) filter (where e->>0 = '1' and e->>2 = '1') into p1, p2 from jsonb_array_elements(s->'pen') e;
    end if;
$b$);
d := pg_temp.rp(d, $a$when random() < (s->>'pw')::numeric then m.home else m.away end;$a$, $b$when p1 > p2 or (p1 = p2 and random() < 0.5) then m.home else m.away end;$b$);
d := pg_temp.rp(d, $a$w smallint;$a$, $b$@@ p1 int; p2 int;$b$);
if md5(rtrim(d, E' \n')) <> 'acff4fd0121306d6cb2d22f7be6bd517' then raise exception 'inny wynik: cup_tick'; end if; execute d;
d := pg_get_functiondef('public.match_pub(jsonb,integer,timestamptz)'::regprocedure);
d := pg_temp.rp(d, $a$else (p_sim - 'u' - 'pw' - 'px' - 'hg' - 'ag' - 'ev' - 'st') ||$a$, $b$else (p_sim - 'u' - 'pw' - 'px' - 'hg' - 'ag' - 'ev' - 'st' - 'pen') || (case when p_sim ? 'pen' then jsonb_build_object('pen', (select coalesce(jsonb_agg(e order by o), '[]'::jsonb) from jsonb_array_elements(p_sim->'pen') with ordinality z(e, o) where o <= greatest(0, floor((extract(epoch from now()) - (p_sim->>'pt')::numeric) / 8) + 5))) else '{}'::jsonb end) ||$b$);
if md5(rtrim(d, E' \n')) <> '5cbb337c89ac748dce328b5f1e0ee395' then raise exception 'inny wynik: match_pub'; end if; execute d;
d := pg_get_functiondef('public.player_api_solo_in(uuid,text,jsonb,boolean)'::regprocedure);
d := pg_temp.rp(d, $a$    if v_out is null or pos is null then return jsonb_build_object('ok', false, 'err', 'Wybierz zawodnika z pola, który jest teraz na boisku.'); end if;$a$, $b$@@
    if (select count(*) from jsonb_array_elements(s->'tl') e where e->>2 in ('c', 'z') and (e->>1)::int = sd and (e->>0)::int <= cur) >= 5 then return jsonb_build_object('ok', false, 'err', 'Drużyna wykorzystała już pięć zmian w tym meczu.'); end if;$b$);
d := pg_temp.rp(d, $a$    select p.user_id, p.name, p.pid, coalesce(p.pub, '{}'::jsonb) as pub into pl from public.players p
     where p.pid = v_in$a$, $b$    if (p_arg->>'in') ~ '^-[0-9]{1,3}$' then
      -- zawodnik komputera z ławki: numer z protokołu z minusem i o jeden większy
      v_in := -(p_arg->>'in')::bigint - 1; cnt := string_to_array(s->'fm'->>sd, '-')::int[]; role := case when pos <= cnt[1] then 'OBR' when pos <= cnt[1] + cnt[2] then 'POM' else 'NAP' end;
      select b into pin from jsonb_array_elements(coalesce(s->'bb'->sd, '[]'::jsonb)) b where (b->>'q')::int = v_in limit 1;
      if pin is null or exists(select 1 from jsonb_array_elements(s->'tl') e where e->>2 = 'c' and (e->>1)::int = sd and (e->>4)::int = v_in and (e->>0)::int <= cur) then return jsonb_build_object('ok', false, 'err', 'Tego zawodnika nie ma już na ławce.'); end if;
      if pin->>'p' <> role then return jsonb_build_object('ok', false, 'err', 'Zawodnik komputera może wejść tylko na swoją pozycję.'); end if;
      if not p_commit then return jsonb_build_object('ok', true); end if;
      s := jsonb_set(s, array['tl'], (select coalesce(jsonb_agg(e order by o), '[]'::jsonb) from jsonb_array_elements(s->'tl') with ordinality z(e, o) where (e->>0)::int <= cur) || jsonb_build_array(jsonb_build_array(cur, sd, 'c', v_out, v_in)));
      s := s || jsonb_build_object('sb', coalesce(s->'sb', '[0,0]'::jsonb)); s := jsonb_set(s, array['sb', sd::text], to_jsonb((s->'sb'->>sd)::int + 1));
      ns := public.match_resim(s, cur, sd, null, null, null, null);
      msg := format('Zmiana w %s. minucie. Zmiany w tym meczu: %s z 3.', public.match_label(cur, coalesce((s->'at'->>0)::int, 0)), s->'sb'->>sd);
    else
@@$b$);
d := pg_temp.rp(d, $a$public.match_label(cur, coalesce((s->'at'->>0)::int, 0)), pl.name, coalesce((s->'sb'->>sd)::int, 0) + 1);
$a$, $b$@@    end if;
$b$);
if md5(rtrim(d, E' \n')) <> 'a460a2aa712359a71943f62a7f1ead3f' then raise exception 'inny wynik: player_api_solo_in'; end if; execute d;
end $mig$;