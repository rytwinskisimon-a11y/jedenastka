-- Silnik meczowy v5: rozegranie (Podania środkiem, Dośrodkowania skrzydłem), pressing pomocy rywala, bramkarz przy stałych fragmentach,
-- rodzaj sytuacji strzeleckiej (z dystansu, zwykła, sam na sam) zapisany w protokole dla komentarza.
do $mig$
declare d text; a text[]; b text[]; i int;
begin
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'match_sim';
  if position('kq int := 1' in d) > 0 then raise notice 'silnik v5 juz wgrany'; return; end if;
  a := array[$r0$abc constant text := '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
begin$r0$,
    $r1$      dl := public.pick_on(off, (od - 1) * 11, 2, 1 + nd);
      x := random();
      if x < 0.11 * pf[od] then$r1$,
    $r2$, 0.8) / lf));
    if random() < pint then$r2$,
    $r3$0.7) * lf));
      tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'f'$r3$,
    $r4$    sh[sd] := sh[sd] + 1; zn := zn || (case when sd = 1 then 4 else 0 end)::text;
    -- celność strzału$r4$,
    $r5$0.55 * power(((coalesce((P->>'c')::numeric, 0)$r5$,
    $r6$0.74 * power(fin::double precision, 1.2) /$r6$,
    $r7$jsonb_build_array(mi, sd - 1, 'm', qs[(sd - 1) * 11 + sl]))$r7$,
    $r8$jsonb_build_array(mi, sd - 1, 's', qs[(sd - 1) * 11 + sl]))$r8$,
    $r9$jsonb_build_array(case when asl is null then jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + sl]) else jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + sl], qs[(sd - 1) * 11 + asl]) end)$r9$];
  b := array[$r0$abc constant text := '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; cq numeric := 1; kq int := 1;
begin$r0$,
    $r1$      dl := public.pick_on(off, (od - 1) * 11, 2, 1 + nd);
      -- jakość rozegrania: w ataku skrzydłem liczą się Dośrodkowania rozgrywającego, w ataku środkiem jego Podania;
      -- pressing pomocników rywala (ich Obrona) utrudnia dojście do strzału
      rs := (T[sd]->'xi'->(s2 - 1)->>'r')::numeric;
      ex := rs * (case when rt = 1 then (case when s2 - 1 <= n1 then 0.075 when s2 - 1 <= n1 + n2 then 0.10 else 0.05 end) else (case when s2 - 1 <= n1 then 0.10 when s2 - 1 <= n1 + n2 then 0.15 else 0.05 end) end);
      cq := least(1.25, greatest(0.8, power(((coalesce((T[sd]->'xi'->(s2 - 1)->'k'->>(case when rt = 1 then 'd' else 'p' end))::numeric, ex) + 1) / (ex + 1))::double precision, 0.35)::numeric));
      tot := 0; x := 0;
      for j in (2 + nd)..(1 + nd + d2[od]) loop
        if not off[(od - 1) * 11 + j] then
          tot := tot + coalesce((T[od]->'xi'->(j - 1)->'k'->>'o')::numeric, 0.075 * (T[od]->'xi'->(j - 1)->>'r')::numeric); x := x + 0.075 * (T[od]->'xi'->(j - 1)->>'r')::numeric;
        end if;
      end loop;
      if x > 0 then cq := cq / least(1.25, greatest(0.8, power(((tot + 1) / (x + 1))::double precision, 0.35)::numeric)); end if;
      x := random();
      if x < 0.11 * pf[od] then$r1$,
    $r2$, 0.8) / lf / cq));
    if random() < pint then$r2$,
    $r3$0.7) * lf * least(1.3, greatest(0.75, power(((0.30 * (T[od]->'xi'->0->>'r')::numeric + 1) / (greatest(1, coalesce((G->>'b')::numeric, 0)) + 1))::double precision, 0.4)))));
      tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'f'$r3$,
    $r4$    sh[sd] := sh[sd] + 1; zn := zn || (case when sd = 1 then 4 else 0 end)::text;
    -- rodzaj sytuacji: 0 strzał z dystansu, 1 zwykła okazja, 2 sytuacja sam na sam
    x := random(); kq := case when x < 0.25 then 0 when x < 0.85 then 1 else 2 end;
    -- celność strzału$r4$,
    $r5$0.55 * (case kq when 0 then 0.85 when 2 then 1.12 else 1 end) * power(((coalesce((P->>'c')::numeric, 0)$r5$,
    $r6$0.77 * (case kq when 0 then 0.55 when 2 then 1.5 else 1 end) * power(fin::double precision, 1.2) /$r6$,
    $r7$jsonb_build_array(mi, sd - 1, 'm', qs[(sd - 1) * 11 + sl], kq))$r7$,
    $r8$jsonb_build_array(mi, sd - 1, 's', qs[(sd - 1) * 11 + sl], kq))$r8$,
    $r9$jsonb_build_array(jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + sl], case when asl is null then null else qs[(sd - 1) * 11 + asl] end, kq))$r9$];
  for i in 1..array_length(a, 1) loop
    if (length(d) - length(replace(d, a[i], ''))) / length(a[i]) <> 1 then raise exception 'podmiana % nie pasuje', i; end if;
    d := replace(d, a[i], b[i]);
  end loop;
  d := replace(d, 'FUNCTION public.match_sim(', 'FUNCTION public.match_sim(');
  execute d;
end $mig$;
