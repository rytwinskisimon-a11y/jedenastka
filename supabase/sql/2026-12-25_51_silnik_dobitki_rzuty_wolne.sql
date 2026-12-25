-- Silnik meczu: rzuty wolne bezpośrednio na bramkę i dobitki. Najpierw funkcja próbna match_sim_next, potem podmiana.
do $m$ declare d text; o text;
  procedure_done boolean;
begin
  select pg_get_functiondef('public.match_sim(jsonb,jsonb,integer,jsonb)'::regprocedure) into d;
  -- 1. rzut wolny bezpośrednio na bramkę
  o := '    if fk is not null then
      -- stały fragment gry (rzut rożny albo wolny)';
  if (length(d) - length(replace(d, o, ''))) / length(o) <> 1 then raise exception 'wolny'; end if;
  d := replace(d, o, $a$    if fk = 1 and random() < 0.42 then
      -- rzut wolny bezpośrednio na bramkę: uderza najlepszy strzelec z dystansu, przed nim mur, na linii bramkarz
      zn := zn || (case when sd = 1 then 4 else 0 end)::text;
      sl := (select cand from generate_series(2, 11) cand where not off[(sd - 1) * 11 + cand] and cand <> inj[sd] order by coalesce((T[sd]->'xi'->(cand - 1)->'k'->>'s')::numeric, 0) + 0.5 * coalesce((T[sd]->'xi'->(cand - 1)->'k'->>'f')::numeric, 0) + 0.3 * coalesce((T[sd]->'xi'->(cand - 1)->'k'->>'d')::numeric, 0) desc, (T[sd]->'xi'->(cand - 1)->>'r')::numeric desc, cand limit 1);
      if sl is null then sl := public.pick_on(off, (sd - 1) * 11, 2, 11); end if;
      P := T[sd]->'xi'->(sl - 1)->'k'; rs := (T[sd]->'xi'->(sl - 1)->>'r')::numeric;
      tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'f', qs[(sd - 1) * 11 + sl], 2));
      x := random();
      if x < 0.28 then tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'i', qs[(od - 1) * 11 + dl])); bs := od; bh := dl; continue; end if;
      sh[sd] := sh[sd] + 1;
      if x < 0.60 then tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'm', qs[(sd - 1) * 11 + sl], 4)); bs := od; bh := 1; continue; end if;
      ont[sd] := ont[sd] + 1;
      fin := greatest(coalesce((P->>'f')::numeric, 0) + 0.5 * coalesce((P->>'s')::numeric, 0), 0.06 * rs) / 0.35 * fp[(sd - 1) * 11 + sl]; x := greatest(1, coalesce((G->>'b')::numeric, 0)) / 0.6 * fp[(od - 1) * 11 + 1];
      pg := least(0.40, greatest(0.04, 0.17 * power((fin / x)::double precision, 0.6)::numeric * power(lf, 0.5)::numeric * (case when sc[sd] - sc[od] >= 6 then 0.05 when sc[sd] - sc[od] = 5 then 0.08 when sc[sd] - sc[od] = 4 then 0.14 when sc[sd] - sc[od] = 3 then 0.28 when sc[sd] - sc[od] = 2 then 0.62 else 1 end)));
      if random() < pg then
        sc[sd] := sc[sd] + 1;
        ev := ev || jsonb_build_array(jsonb_build_array(mi, sd - 1, qs[(sd - 1) * 11 + sl], public.match_label(mi, ad1)));
        tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + sl], null, 4)); bs := od; bh := public.pick_on(off, (od - 1) * 11, 2 + d1[od] + d2[od], 11);
      else tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 's', qs[(sd - 1) * 11 + sl], 4)); bs := od; bh := 1; end if;
      continue;
    end if;
$a$ || o);
  -- 2. dobitka: bramkarz odbija strzał przed siebie i do piłki dopada partner strzelca
  o := $a$    else tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 's', qs[(sd - 1) * 11 + sl], kq)); bs := od; bh := 1; end if;$a$;
  if (length(d) - length(replace(d, o, ''))) / length(o) <> 1 then raise exception 'dobitka'; end if;
  d := replace(d, o, $a$    else
      tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 's', qs[(sd - 1) * 11 + sl], kq)); bs := od; bh := 1;
      if random() < 0.14 then
        s2 := null;
        for j in 1..14 loop i := 2 + floor(random() * 10)::int; if i <> sl and not off[(sd - 1) * 11 + i] and (i > 1 + n1 + n2 or (i > 1 + n1 and random() < 0.5) or random() < 0.08) then s2 := i; exit; end if; end loop;
        if s2 is not null then
          sh[sd] := sh[sd] + 1; P := T[sd]->'xi'->(s2 - 1)->'k'; rs := (T[sd]->'xi'->(s2 - 1)->>'r')::numeric;
          ex := greatest(coalesce((P->>'f')::numeric, 0) + 0.5 * coalesce((P->>'s')::numeric, 0), 0.06 * rs) / 0.35 * fp[(sd - 1) * 11 + s2];
          if random() < 0.32 then tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'm', qs[(sd - 1) * 11 + s2], 5));
          else
            ont[sd] := ont[sd] + 1;
            if random() < least(0.60, greatest(0.04, pg * 1.4 * least(1.3, greatest(0.7, power(((ex + 1) / (fin + 1))::double precision, 0.5)::numeric)))) then
              sc[sd] := sc[sd] + 1;
              ev := ev || jsonb_build_array(jsonb_build_array(mi, sd - 1, qs[(sd - 1) * 11 + s2], public.match_label(mi, ad1)));
              tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + s2], null, 5)); bh := public.pick_on(off, (od - 1) * 11, 2 + d1[od] + d2[od], 11);
            else tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 's', qs[(sd - 1) * 11 + s2], 5)); end if;
          end if;
        end if;
      end if;
    end if;$a$);
  -- 3. tyle samo goli co dotąd: zwykłe strzały odrobinę rzadziej kończą się golem
  o := 'pg := least(0.60, greatest(0.06, 0.56 * (case kq';
  if (length(d) - length(replace(d, o, ''))) / length(o) <> 1 then raise exception 'skala'; end if;
  d := replace(d, o, 'pg := least(0.60, greatest(0.06, 0.535 * (case kq');
  d := replace(d, 'FUNCTION public.match_sim(', 'FUNCTION public.match_sim_next(');
  execute d;
  revoke all on function public.match_sim_next(jsonb, jsonb, integer, jsonb) from public, anon, authenticated;
end $m$;
;
do $m$ declare d text;
begin
  select pg_get_functiondef('public.match_sim_next(jsonb,jsonb,integer,jsonb)'::regprocedure) into d;
  execute replace(d, 'FUNCTION public.match_sim_next(', 'FUNCTION public.match_sim(');
  drop function public.match_sim_next(jsonb, jsonb, integer, jsonb);
end $m$;
revoke all on function public.match_sim(jsonb, jsonb, integer, jsonb) from public, anon, authenticated;
grant execute on function public.match_sim(jsonb, jsonb, integer, jsonb) to service_role;
;
