-- Rzuty karne i kontuzje w silniku meczu.
-- Rzut karny: przy akcji pod bramką obrońca może sfaulować w polu karnym (ok. jeden karny na trzy mecze). Strzela najlepszy wykonawca
-- drużyny (skuteczność i strzały) przeciw bronieniu bramkarza; trafia zwykle 3 na 4. W zapisie: faul 'u' z typem 2, zdarzenie 'p', a wynik jako gol, obrona albo pudło z typem 3.
-- Kontuzja: po faulu poszkodowany może doznać urazu (5% fauli). W następnej minucie schodzi, wchodzi zawodnik komputera z ławki. W zapisie zdarzenie 'j' z ciężkością 1-3.
-- Po meczu ligowym kontuzjowany gracz pauzuje 1, 2 albo 3 najbliższe mecze ligowe klubu (jak przy kartkach). W pucharze i sparingu kończy się na zejściu z boiska.
alter table public.bans add column if not exists left_n smallint not null default 1;
create or replace function public.match_injuries(p_home smallint, p_away smallint, p_sim jsonb) returns void language plpgsql set search_path to '' as $f$
declare e jsonb; sd int; sl int; uid text; cl smallint; nm text; sv int;
begin
  for e in select x from jsonb_array_elements(coalesce(p_sim->'tl', '[]'::jsonb)) x where x->>2 = 'j' loop
    sd := (e->>1)::int; sl := (e->>3)::int; uid := p_sim->'u'->sd->>sl; sv := least(3, greatest(1, coalesce((e->>4)::int, 1)));
    continue when uid is null or uid !~ '^[0-9a-f-]{36}$';
    cl := case when sd = 0 then p_home else p_away end; nm := p_sim->'lu'->sd->sl->>'n';
    insert into public.bans as b (club, pkey, n, why, left_n) values (cl, uid, nm, 'k', sv)
      on conflict (club, pkey) do update set at = now(), why = 'k', left_n = greatest(b.left_n, excluded.left_n);
    insert into public.rewards(user_id, d) values (uid::uuid, jsonb_build_object('k', 'info', 't', format('Kontuzja w meczu ligowym: %s. Pauzujesz %s.',
      case sv when 1 then 'lekki uraz' when 2 then 'naciągnięty mięsień' else 'poważniejszy uraz' end, case sv when 1 then 'jeden najbliższy mecz ligowy klubu' when 2 then 'dwa najbliższe mecze ligowe klubu' else 'trzy najbliższe mecze ligowe klubu' end)));
  end loop;
end $f$;
revoke all on function public.match_injuries(smallint, smallint, jsonb) from public, anon, authenticated;
grant execute on function public.match_injuries(smallint, smallint, jsonb) to service_role;
create function public._patch(p_fn regprocedure, p text[]) returns void language plpgsql as $f$ declare d text; i int; begin d := pg_get_functiondef(p_fn); for i in 0..(array_length(p, 1) / 3 - 1) loop if (length(d) - length(replace(d, p[3 * i + 1], ''))) / length(p[3 * i + 1]) <> p[3 * i + 3]::int then raise exception '% wzorzec %', p_fn, i + 1; end if; d := replace(d, p[3 * i + 1], p[3 * i + 2]); end loop; execute d; end $f$;
select public._patch('public.match_sim(jsonb,jsonb,integer,jsonb)', array[
  $q$ad1 int := 0;$q$, $q$ad1 int := 0; inj int[] := array[0, 0]; sev int;$q$, '1',
  $q$if x_e->>2 in ('y', 'r', 'c') then$q$, $q$if x_e->>2 in ('y', 'r', 'c', 'j') then$q$, '1',
  $q$if fo is not null then done[(i - 1) * 11 + fo] := true; yl[(i - 1) * 11 + fo] := 0; end if;$q$, $q$if fo is not null then done[(i - 1) * 11 + fo] := true; yl[(i - 1) * 11 + fo] := 0; end if; if fo is not null and inj[i] = fo then inj[i] := 0; end if;$q$, '1',
  $q$elsif x_e->>2 = 'y' and fo is not null then$q$, $q$elsif x_e->>2 = 'j' then inj[i] := coalesce(fo, 0);
      elsif x_e->>2 = 'y' and fo is not null then$q$, '1',
  $q$if mi - ad1 in (58, 67, 76) then$q$, $q$-- kontuzja z poprzedniej minuty: kontuzjowany schodzi, wchodzi zawodnik komputera z ławki (najpierw z tej samej pozycji)
    for i in 1..2 loop
      if inj[i] > 0 then
        sl := inj[i]; inj[i] := 0;
        if not off[(i - 1) * 11 + sl] then
          x_e := (select b from jsonb_array_elements(coalesce(T[i]->'bench', '[]'::jsonb)) b where b->>'b' = '1' and jsonb_typeof(b->'q') = 'number' and b->>'p' <> 'BR' and not ((i * 100 + (b->>'q')::int) = any(ub))
                   order by (b->>'p' = (case when sl - 1 <= d1[i] then 'OBR' when sl - 1 <= d1[i] + d2[i] then 'POM' else 'NAP' end)) desc, (b->>'r')::numeric desc limit 1);
          if x_e is not null then
            done[(i - 1) * 11 + sl] := true; yl[(i - 1) * 11 + sl] := 0; av[i] := av[i] * 1.01; dv[i] := dv[i] * 1.01;
            tl := tl || jsonb_build_array(jsonb_build_array(mi, i - 1, 'c', qs[(i - 1) * 11 + sl], (x_e->>'q')::int)); ub := ub || (i * 100 + (x_e->>'q')::int); qs[(i - 1) * 11 + sl] := (x_e->>'q')::int;
            T[i] := jsonb_set(T[i], array['xi', (sl - 1)::text], jsonb_build_object('b', 1, 'q', (x_e->>'q')::int, 'r', x_e->'r', 'k', public.role_attrs(x_e->>'p', (x_e->>'r')::numeric)));
          end if;
        end if;
      end if;
    end loop;
    if mi - ad1 in (58, 67, 76) then$q$, '1',
  $q$elsif x < 0.11 * pf[od] + 0.11 then fk := 0;$q$, $q$elsif x < 0.11 * pf[od] + 0.11 then fk := 0;
      elsif x < 0.11 * pf[od] + 0.11 + 0.011 * pf[od] then
        -- faul w polu karnym: rzut karny
        fk := 2; fo := dl; vi := public.pick_on(off, (sd - 1) * 11, 2 + n1, 11); pyl := 0.35; prd := 0.03;
        tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'u', qs[(od - 1) * 11 + fo], qs[(sd - 1) * 11 + vi], 2));$q$, '1',
  $q$if tcd[od] = 'sedzia' then pyl := 0; prd := 0;$q$, $q$-- kontuzja po faulu: poszkodowany nie jest w stanie grać dalej i w następnej minucie schodzi z boiska
      if vi > 1 and inj[sd] = 0 and not off[(sd - 1) * 11 + vi] and random() < 0.05 then
        x := random(); sev := case when x < 0.70 then 1 when x < 0.95 then 2 else 3 end; inj[sd] := vi;
        tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'j', qs[(sd - 1) * 11 + vi], sev));
      end if;
      if tcd[od] = 'sedzia' then pyl := 0; prd := 0;$q$, '1',
  $q$Dp := T[od]->'xi'->(dl - 1)->'k'; G := T[od]->'xi'->0->'k';$q$, $q$Dp := T[od]->'xi'->(dl - 1)->'k'; G := T[od]->'xi'->0->'k';
    if fk = 2 then
      -- rzut karny: strzela najlepszy wykonawca w drużynie (skuteczność i strzały) przeciw bronieniu bramkarza
      zn := zn || (case when sd = 1 then 4 else 0 end)::text;
      sl := (select cand from generate_series(2, 11) cand where not off[(sd - 1) * 11 + cand] order by coalesce((T[sd]->'xi'->(cand - 1)->'k'->>'f')::numeric, 0) + 0.5 * coalesce((T[sd]->'xi'->(cand - 1)->'k'->>'s')::numeric, 0) desc, (T[sd]->'xi'->(cand - 1)->>'r')::numeric desc, cand limit 1);
      if sl is null then sl := public.pick_on(off, (sd - 1) * 11, 2, 11); end if;
      P := T[sd]->'xi'->(sl - 1)->'k'; rs := (T[sd]->'xi'->(sl - 1)->>'r')::numeric;
      fin := greatest(coalesce((P->>'f')::numeric, 0) + 0.5 * coalesce((P->>'s')::numeric, 0), 0.06 * rs) / 0.35; x := greatest(1, coalesce((G->>'b')::numeric, 0)) / 0.6;
      pg := least(0.92, greatest(0.55, 0.78 * power((fin / x)::double precision, 0.25)));
      tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'p', qs[(sd - 1) * 11 + sl])); sh[sd] := sh[sd] + 1;
      x := random();
      if x < pg then
        sc[sd] := sc[sd] + 1; ont[sd] := ont[sd] + 1;
        ev := ev || jsonb_build_array(jsonb_build_array(mi, sd - 1, qs[(sd - 1) * 11 + sl], public.match_label(mi, ad1)));
        tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + sl], null, 3)); bs := od; bh := public.pick_on(off, (od - 1) * 11, 2 + d1[od] + d2[od], 11);
      elsif x < pg + (1 - pg) * 0.7 then ont[sd] := ont[sd] + 1; tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 's', qs[(sd - 1) * 11 + sl], 3)); bs := od; bh := 1;
      else tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'm', qs[(sd - 1) * 11 + sl], 3)); bs := od; bh := 1; end if;
      continue;
    end if;$q$, '1']);
select public._patch('public.league_tick()', array[
  $q$delete from public.bans where club in (m.home, m.away) and at < m.kickoff;$q$, $q$update public.bans set left_n = left_n - 1 where club in (m.home, m.away) and at < m.kickoff; delete from public.bans where club in (m.home, m.away) and at < m.kickoff and left_n <= 0;$q$, '1',
  $q$perform public.match_cards(m.season, m.home, m.away, s);$q$, $q$perform public.match_cards(m.season, m.home, m.away, s); perform public.match_injuries(m.home, m.away, s);$q$, '1']);
select public._patch('public.club_team(smallint,numeric)', array[
  $q$jsonb_build_object('n', bn.n, 'w', bn.why) order by bn.at)$q$, $q$jsonb_build_object('n', bn.n, 'w', bn.why, 'l', bn.left_n) order by bn.at)$q$, '1']);
select public._patch('public.player_api_solo_in(uuid,text,jsonb,boolean)', array[
  $q$'Ten gracz pauzuje za kartki.'$q$, $q$'Ten gracz pauzuje za kartki albo leczy kontuzję.'$q$, '1']);
drop function public._patch(regprocedure, text[]);-- Poprawka po wdrożeniu: rzutu karnego nie wykonuje zawodnik, który przed chwilą doznał kontuzji (w wyborze strzelca: and cand <> inj[sd]).
