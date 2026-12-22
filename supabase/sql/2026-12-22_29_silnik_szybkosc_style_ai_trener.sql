-- 2026-12-22: silnik meczu i kluby komputera
-- Stan funkcji po migracjach: silnik_szybkosc_styl_ai_reakcje_trenera, silnik_pozycje_i_statystyki_pucharu,
-- silnik_boczny_obronca_dosrodkowuje, silnik_trener_ai_wysokie_wyniki, silnik_wysokie_prowadzenie_mniej_goli,
-- silnik_czerwona_kartka_mocniejszy_skutek, silnik_bez_hokejowych_wynikow, silnik_taktyka_mocniej_ai_pod_rywala_kartki,
-- silnik_zolte_kartki_bez_serii, silnik_wiecej_rzutow_roznych,
-- silnik_ai_faworyt_nie_otwiera_gry_bez_pokrycia, silnik_bez_kart_taktycznych (23 grudnia).
--
-- Co się zmieniło:
--  * Szybkość (k.v) liczy się w meczu: pojedynki, wyjścia sam na sam, odbiór piłki, bramkarz w sytuacjach sam na sam.
--  * Kluby komputera mają stały styl gry: st = (id * 7 + 3) % 5
--    (0 zrównoważony, 1 wysoki pressing, 2 gra z kontry, 3 gra na posiadanie, 4 gra skrzydłami) i same wybierają pułapkę ofsajdową.
--  * Trener komputera reaguje po przerwie oraz w 60., 70. i 80. minucie: goni wynik, broni prowadzenia,
--    przy prowadzeniu trzema golami oszczędza siły, przy stracie trzech ogranicza straty; z dużo słabszym rywalem (siła > 1,4x) nie forsuje ataku.
--  * Strzały z dystansu zależą od profilu strzelca; boczny obrońca prowadzi 35% ataków skrzydłem; bramkarz: szybkość (sam na sam), obrona (stałe fragmenty).
--  * Drużyna prowadząca strzela rzadziej: x0,84 przy dwóch golach przewagi, 0,58 przy trzech, 0,38 przy czterech, 0,24 przy pięciu, 0,14 od sześciu.
--  * Bardzo duża przewaga siły przekłada się na gole coraz słabiej: lf powyżej 1,25 rośnie z potęgą 0,35.
--    Pomiar: drużyna 2x mocniejsza 2,8:0,5 (84% wygranych), 3x 3,4:0,3 (94%), 5x 4,0:0,2 (99%), 10x 4,7:0,2, najwyżej 8 goli.
--  * cup_stats: strzelcy i asysty pucharu kraju, razem z zawodnikami komputera; league_info zwraca je w polu cstats.
--  * Czerwona kartka: mocniejsze osłabienie linii (obrońca: atak x0,90, obrona x0,80, pomoc x0,95; pomocnik: 0,88/0,88/0,86;
--    napastnik: 0,80/0,94/0,94) oraz mnożnik gry w przewadze 0,85 do potęgi różnicy czerwonych kartek.
--    Pomiar (2652 mecze): drużyna po czerwonej kartce strzela 0,75 tego co zwykle, rywal 1,27.
--  * Taktyka (23 grudnia): nastawienie ofensywne atak x1,15 i obrona x0,87, defensywne atak x0,85 i obrona x1,18; tempo zmienia liczbę akcji o 9%.
--    Spłaszczenie dużej przewagi nie obejmuje mnożników taktyki, więc ustawienie działa w pełni także ze znacznie mocniejszym rywalem.
--  * Komputer wybiera nastawienie i pressing z pojedynków linii z konkretnym rywalem (la, ld, lm). Lustro w kliencie: aiTx.
--  * Kartki: bezpośrednia czerwona 0,004 / 0,010 / 0,02; zawodnik z żółtą kartką dostaje drugą z mnożnikiem 0,45.
--    Po trzeciej żółtej kartce drużyny kolejna pada o połowę rzadziej, po piątej cztery razy rzadziej (licznik yt).
--    Pomiar: 2,0 żółtej i 0,12 czerwonej na mecz; najwyżej 5 żółtych jednej drużyny w 2880 próbach.
--  * Rzuty rożne: co czwarta akcja pod bramką kończy się rożnym (było 0,11), akcji jest więcej (rate 0,44), gol po rożnym pada z mnożnikiem 0,36.
--    Faul przed polem karnym 0,09*pf, rzut karny 0,009*pf, faul w środku pola 0,115*pf. Pomiar (1302 mecze): 9,95 rożnego, 3,3 wolnego,
--    0,36 karnego, 9,8 faula, 2,72 gola na mecz.
--  * Lekki faworyt (siła 1,1 do 1,4 raza) gra ofensywnie tylko gdy ld >= 0,97, wysokim pressingiem gdy ld >= 1, szybko gdy ld >= 1,05.
--  * Karty taktyczne wyłączone: nowy mecz nie ma karty ani u gracza, ani u komputera (wcześniej komputer zagrywał kartę w 20% meczów).
--    Mecz z kartą w zapisie liczy się z nią do końca. Przy okazji: update players set pub = pub - 'tc'.
-- Pomiar po zmianach (wszystkie pary w ligach, 1326 meczów komputer z komputerem): 2,87 gola na mecz,
-- remisy 18%, 0:0 6%, mecze z 6+ golami 6,6%; mecze wyrównane 2,6 gola, przy dużej różnicy sił 3,3.
-- Uprawnienia: wszystkie funkcje tylko dla service_role.

CREATE OR REPLACE FUNCTION public.cup_stats(p_comp text, p_season integer)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  with e as (
    select m.home, m.away, m.sim, (x.e->>1)::int as sd, case when jsonb_typeof(x.e->3) = 'number' then (x.e->>3)::int end as sl,
           case when jsonb_typeof(x.e->4) = 'number' then (x.e->>4)::int end as asl
      from public.cup_matches m cross join lateral jsonb_array_elements(m.sim->'tl') x(e)
     where m.comp = p_comp and m.season = p_season and m.hg is not null and m.sim is not null and x.e->>2 = 'g'),
  r as (
    select 'g' as k, case sd when 0 then home else away end as club, sl, sim->'lu'->sd->sl->>'n' as n from e
    union all select 'a', case sd when 0 then home else away end, asl, sim->'lu'->sd->asl->>'n' from e where asl is not null),
  q as (
    select k, club, n, case when n is null then sl end as sl, count(*) as c, row_number() over (partition by k order by count(*) desc, club) as rn
      from r group by k, club, n, case when n is null then sl end)
  select coalesce(jsonb_object_agg(z.k, z.rows), '{}'::jsonb) from (select k, jsonb_agg(jsonb_build_array(club, sl, n, c) order by c desc, club) as rows from q where rn <= 15 group by k) z
$function$;

CREATE OR REPLACE FUNCTION public.match_sim(h jsonb, a jsonb, p_from integer DEFAULT 0, p_prev jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare vs numeric; vd numeric; p2 numeric; pl0 numeric; sr numeric := 1; xr numeric[] := array[1, 1]; st int; dg int; ntac text; T jsonb[] := array[h, a]; av numeric[] := array[0, 0]; dv numeric[] := array[0, 0]; mv numeric[] := array[0, 0]; tac text[] := array['n', 'n']; tx text; opp jsonb; rate numeric; tempo numeric := 0; ad1 int := 0; inj int[] := array[0, 0]; sev int; ad2 int := 0; nt int := 90;
  mi int; sd int; od int; ph numeric; sc int[] := array[0, 0]; ev jsonb := '[]'::jsonb; tl jsonb := '[]'::jsonb; sh int[] := array[0, 0]; ont int[] := array[0, 0]; tk int[] := array[1, 1];
  sl int; dl int; asl int; nd int; n1 int; n2 int; w numeric[] := array_fill(0::numeric, array[11]); tot numeric; x numeric; i int; j int; cnt jsonb; done boolean[] := array_fill(false, array[22]);
  P jsonb; Dp jsonb; G jsonb; lf double precision; tmf double precision; la numeric; ld numeric; lm numeric; pint numeric; pacc numeric; pg numeric; fin numeric; rs numeric; trap boolean; x_e jsonb; qs int[] := array_fill(0, array[22]);
  off boolean[] := array_fill(false, array[22]); yl int[] := array_fill(0, array[22]); reds int[] := array[0, 0]; yt int[] := array[0, 0]; pf numeric[] := array[1, 1]; d1 int[] := array[4, 4]; d2 int[] := array[4, 4];
  zn text := ''; pp text := ''; fo int; vi int; s1 int; s2 int; rt int; role int; fk int; pyl numeric; prd numeric; fs int; bs int := 1; bh int := 2; p0 int; rc int; ic int; q numeric; ex numeric; ps text := ''; pe text := ''; lo int; hi int; ub int[] := '{}'; px0 jsonb; tcd text[] := array[null::text, null::text]; abc constant text := '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; cq numeric := 1; kq int := 1;
begin
  -- doliczony czas gry: sędzia dolicza 1-3 minuty do pierwszej połowy i 2-6 do drugiej. Losuje się raz, na początku meczu, i zostaje przy przeliczeniach
  if p_prev is not null then ad1 := coalesce((p_prev->'at'->>0)::int, 0); ad2 := coalesce((p_prev->'at'->>1)::int, 0);
  else x := random(); ad1 := case when x < 0.45 then 1 when x < 0.85 then 2 else 3 end; x := random(); ad2 := case when x < 0.15 then 2 when x < 0.45 then 3 when x < 0.75 then 4 when x < 0.92 then 5 else 6 end; end if;
  nt := 90 + ad1 + ad2;
  -- komputer ustawia się pod rywala: słabszy gra defensywnie i wolno, mocniejszy ofensywnie i szybko; atakuje tam, gdzie rywal ma mniej ludzi
  for i in 1..2 loop
    if p_prev is null and not coalesce((T[i]->>'own')::boolean, false) then
      opp := T[3 - i];
      x := ((T[i]->>'A')::numeric + (T[i]->>'D')::numeric + (T[i]->>'M')::numeric) / greatest(1, (opp->>'A')::numeric + (opp->>'D')::numeric + (opp->>'M')::numeric);
      -- styl: 0 zrównoważony, 1 wysoki pressing, 2 gra z kontry, 3 gra na posiadanie, 4 gra skrzydłami
      st := case when (T[i]->>'id') ~ '^[0-9]+$' then ((T[i]->>'id')::int * 7 + 3) % 5 else 0 end;
      -- pojedynki linii z tym konkretnym rywalem: mój atak na jego obronę, moja obrona na jego atak, pomoc na pomoc
      la := (T[i]->>'A')::numeric / greatest(1, (opp->>'D')::numeric); ld := (T[i]->>'D')::numeric / greatest(1, (opp->>'A')::numeric); lm := (T[i]->>'M')::numeric / greatest(1, (opp->>'M')::numeric);
      T[i] := T[i] || jsonb_build_object('tx',
        (case when x < 0.9 then 'd' when x > 1.4 then 'n' when x > 1.1 then (case when ld >= 0.97 then 'o' else 'n' end) when ld < 0.92 and la < 1.05 then 'd' when la > 1.08 and ld >= 0.97 then 'o' else 'n' end)
        || (case when st = 2 then 'n' when st = 1 and x >= 0.9 then 'w' when x < 0.9 then 'n' when x > 1.1 then (case when ld >= 1 then 'w' else 's' end) when ld < 0.9 then 'n' when lm >= 1 and ld >= 1 then 'w' else 's' end)
        || (case when st = 2 then 's' when st = 3 then 'w' when x < 0.9 then 'w' when x > 1.4 then 'n' when x > 1.1 then (case when ld >= 1.05 then 's' else 'n' end) else 'n' end)
        || (case when st = 3 and (opp->'c'->>1)::int < 5 then 'c' when st = 4 and (opp->'c'->>0)::int < 5 then 's' when (opp->'c'->>0)::int <= 3 then 's' when (opp->'c'->>1)::int <= 3 then 'c' else 'm' end)
        || (case when (T[i]->>'D')::numeric > 1.15 * (opp->>'A')::numeric then '1' else '0' end));
      if substr(T[i]->>'tx', 1, 1) <> 'n' then tl := tl || jsonb_build_array(jsonb_build_array(1, i - 1, 't', substr(T[i]->>'tx', 1, 1))); end if;
    end if;
  end loop;
  for i in 1..2 loop
    tx := T[i]->>'tx'; opp := T[3 - i]; tac[i] := substr(tx, 1, 1); d1[i] := (T[i]->'c'->>0)::int; d2[i] := (T[i]->'c'->>1)::int;
    av[i] := (T[i]->>'A')::numeric * (case tac[i] when 'o' then 1.15 when 'd' then 0.85 else 1 end) * (case when i = 1 then 1.08 else 1 end)
           * (case substr(tx, 4, 1) when 's' then 1 + 0.03 * (4 - (opp->'c'->>0)::int) when 'c' then 1 + 0.03 * (4 - (opp->'c'->>1)::int) else 1 end);
    dv[i] := (T[i]->>'D')::numeric * (case tac[i] when 'o' then 0.87 when 'd' then 1.18 else 1 end) * (case substr(tx, 2, 1) when 'w' then 0.93 when 'n' then 1.06 else 1 end);
    mv[i] := power(greatest(1, (T[i]->>'M')::numeric * (case substr(tx, 2, 1) when 'w' then 1.10 when 'n' then 0.92 else 1 end) * (case when i = 1 then 1.08 else 1 end))::double precision, 0.6)::numeric;
    tempo := tempo + (case substr(tx, 3, 1) when 's' then 1 when 'w' then -1 else 0 end);
    -- wysoki pressing to więcej fauli, niski mniej
    pf[i] := case substr(tx, 2, 1) when 'w' then 1.35 when 'n' then 0.75 else 1 end;
    -- stałe fragmenty wykonuje zawodnik z najlepszymi dośrodkowaniami w jedenastce
    x := -1;
    for j in 1..11 loop
      if coalesce((T[i]->'xi'->(j - 1)->'k'->>'d')::numeric, 0) > x then x := coalesce((T[i]->'xi'->(j - 1)->'k'->>'d')::numeric, 0); tk[i] := j; end if;
    end loop;
  end loop;
  -- numer zawodnika w protokole meczu: rezerwowy dostaje własny numer, więc gole i odbiory zostają przy tym, kto je zrobił
  for i in 1..2 loop for j in 1..11 loop qs[(i - 1) * 11 + j] := coalesce((T[i]->'xi'->(j - 1)->>'q')::int, j - 1); end loop; end loop;
  -- karty taktyczne: właściciel wybiera kartę przed meczem, klub AI zagrywa losową w co piątym meczu
  for i in 1..2 loop
    tcd[i] := case when p_prev is not null then p_prev->'tc'->>(i - 1)
                   when false then null
                   end;
    if tcd[i] is not null and not (tcd[i] = any(array['sedzia', 'prowokator', 'stalowe', 'taran', 'sauna', 'rakieta', 'strzelec', 'snajper'])) then tcd[i] := null; end if;
  end loop;
  for i in 1..2 loop
    if tcd[i] is not null and p_prev is null then tl := tl || jsonb_build_array(jsonb_build_array(1, i - 1, 'k', tcd[i])); end if;
    if tcd[i] = 'taran' then dv[3 - i] := dv[3 - i] * 0.85; end if;
    if tcd[i] = 'rakieta' and p_from >= 61 + ad1 then av[3 - i] := av[3 - i] * 0.9; dv[3 - i] := dv[3 - i] * 0.9; end if;
    if tcd[i] = 'stalowe' then
      x := (select coalesce(sum((e->>'r')::numeric / (0.5 + 0.005 * coalesce((e->>'f')::numeric, 100))) / nullif(sum((e->>'r')::numeric), 0), 1) from jsonb_array_elements(T[i]->'xi') e);
      av[i] := av[i] * x; dv[i] := dv[i] * x; mv[i] := mv[i] * power(x::double precision, 0.6)::numeric;
    end if;
  end loop;
  -- skład z początku tego przeliczenia; zmiany zawodników komputera odtwarzają się z protokołu meczu
  px0 := jsonb_build_array(T[1]->'xi', T[2]->'xi');
  -- przeliczenie od środka meczu: wszystko, co stało się do tej minuty, zostaje (wynik, kartki, wykluczenia)
  if p_prev is not null then
    zn := rpad(left(coalesce(p_prev->>'zn', ''), p_from), p_from, '2'); pp := rpad(left(coalesce(p_prev->>'pp', ''), p_from), p_from, '0'); ps := rpad(left(coalesce(p_prev->>'ps', ''), 3 * p_from), 3 * p_from, '0'); pe := rpad(left(coalesce(p_prev->>'pe', ''), 2 * p_from), 2 * p_from, '0');
    for x_e in select e from jsonb_array_elements(p_prev->'tl') e where (e->>0)::int <= p_from loop
      tl := tl || jsonb_build_array(x_e); i := (x_e->>1)::int + 1; fo := null;
      if x_e->>2 in ('y', 'r', 'c', 'j') then
        for j in 1..11 loop if qs[(i - 1) * 11 + j] = (x_e->>3)::int then fo := j; exit; end if; end loop;
      end if;
      if x_e->>2 = 'g' then
        sc[i] := sc[i] + 1; ont[i] := ont[i] + 1; sh[i] := sh[i] + 1; ev := ev || jsonb_build_array(jsonb_build_array((x_e->>0)::int, i - 1, (x_e->>3)::int, public.match_label((x_e->>0)::int, ad1)));
      elsif x_e->>2 = 's' then ont[i] := ont[i] + 1; sh[i] := sh[i] + 1;
      elsif x_e->>2 = 'm' then sh[i] := sh[i] + 1;
      elsif x_e->>2 = 'c' then
        av[i] := av[i] * 1.01; dv[i] := dv[i] * 1.01;
        if fo is not null then done[(i - 1) * 11 + fo] := true; yl[(i - 1) * 11 + fo] := 0; end if; if fo is not null and inj[i] = fo then inj[i] := 0; end if;
        if fo is not null and jsonb_array_length(x_e) >= 5 then
          ub := ub || (i * 100 + (x_e->>4)::int); qs[(i - 1) * 11 + fo] := (x_e->>4)::int;
          T[i] := jsonb_set(T[i], array['xi', (fo - 1)::text], coalesce((select jsonb_build_object('b', 1, 'q', (b->>'q')::int, 'r', b->'r', 'k', public.role_attrs(b->>'p', (b->>'r')::numeric))
            from jsonb_array_elements(coalesce(T[i]->'bench', '[]'::jsonb)) b where b->>'b' = '1' and (b->>'q')::int = (x_e->>4)::int limit 1), (T[i]->'xi'->(fo - 1)) || jsonb_build_object('q', (x_e->>4)::int)));
        end if;
      elsif x_e->>2 = 'j' then inj[i] := coalesce(fo, 0);
      elsif x_e->>2 = 'y' and fo is not null then yl[(i - 1) * 11 + fo] := yl[(i - 1) * 11 + fo] + 1; yt[i] := yt[i] + 1;
      elsif x_e->>2 = 'r' and fo is not null then
        off[(i - 1) * 11 + fo] := true; reds[i] := reds[i] + 1; role := case when fo - 1 <= d1[i] then 1 when fo - 1 <= d1[i] + d2[i] then 2 else 3 end;
        av[i] := av[i] * (case role when 1 then 0.90 when 2 then 0.88 else 0.80 end); dv[i] := dv[i] * (case role when 1 then 0.80 when 2 then 0.88 else 0.94 end);
        mv[i] := mv[i] * (case role when 1 then 0.95 when 2 then 0.86 else 0.94 end);
      elsif x_e->>2 = 't' and (x_e->>0)::int > 1 and not coalesce((T[i]->>'own')::boolean, false) then
        if tac[i] = 'o' then av[i] := av[i] / 1.15; dv[i] := dv[i] / 0.87; elsif tac[i] = 'd' then av[i] := av[i] / 0.85; dv[i] := dv[i] / 1.18; end if;
        tac[i] := x_e->>3;
        if tac[i] = 'o' then av[i] := av[i] * 1.15; dv[i] := dv[i] * 0.87; elsif tac[i] = 'd' then av[i] := av[i] * 0.85; dv[i] := dv[i] * 1.18; end if;
      end if;
    end loop;
    for i in 1..2 loop
      if off[(i - 1) * 11 + tk[i]] then
        x := -1;
        for j in 2..11 loop
          if not off[(i - 1) * 11 + j] and coalesce((T[i]->'xi'->(j - 1)->'k'->>'d')::numeric, 0) > x then x := coalesce((T[i]->'xi'->(j - 1)->'k'->>'d')::numeric, 0); tk[i] := j; end if;
        end loop;
      end if;
    end loop;
  end if;
  for i in 1..2 loop
    xr[i] := ((T[i]->>'A')::numeric + (T[i]->>'D')::numeric + (T[i]->>'M')::numeric) / greatest(1, (T[3 - i]->>'A')::numeric + (T[3 - i]->>'D')::numeric + (T[3 - i]->>'M')::numeric);
  end loop;
  ph := mv[1] / (mv[1] + mv[2]); rate := 0.44 * (1 + 0.09 * tempo);
  -- po przeliczeniu od środka meczu piłkę ma ten, kto miał ją w tej minucie
  if p_prev is not null and p_from >= 1 and length(coalesce(p_prev->>'pe', '')) >= 2 * p_from then
    bs := (substr(pe, 2 * p_from - 1, 1) = '1')::int + 1; bh := null;
    for j in 1..11 loop if qs[(bs - 1) * 11 + j] = position(substr(pe, 2 * p_from, 1) in abc) - 1 then bh := j; exit; end if; end loop;
    if bh is null or off[(bs - 1) * 11 + bh] then bh := public.pick_on(off, (bs - 1) * 11, 2, 11); end if;
  end if;
  for mi in (p_from + 1)..nt loop
    if mi > p_from + 1 then pe := pe || (bs - 1)::text || substr(abc, qs[(bs - 1) * 11 + bh] + 1, 1); end if;
    -- kontuzja z poprzedniej minuty: kontuzjowany schodzi, wchodzi zawodnik komputera z ławki (najpierw z tej samej pozycji)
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
    if mi - ad1 in (58, 67, 76) then
      for i in 1..2 loop
        for j in 1..10 loop
          sl := (select cand from generate_series(2, 11) cand order by coalesce((T[i]->'xi'->(cand - 1)->>'f')::numeric, 100), (T[i]->'xi'->(cand - 1)->>'r')::numeric, cand offset j - 1 limit 1);
          if (T[i]->'xi'->(sl - 1)->>'b') = '1' and not done[(i - 1) * 11 + sl] and not off[(i - 1) * 11 + sl] and not (i = bs and sl = bh) then
            x_e := (select b from jsonb_array_elements(coalesce(T[i]->'bench', '[]'::jsonb)) b where b->>'b' = '1' and jsonb_typeof(b->'q') = 'number'
                      and b->>'p' = (case when sl - 1 <= d1[i] then 'OBR' when sl - 1 <= d1[i] + d2[i] then 'POM' else 'NAP' end) and not ((i * 100 + (b->>'q')::int) = any(ub)) order by (b->>'r')::numeric desc limit 1);
            continue when x_e is null;
            done[(i - 1) * 11 + sl] := true; yl[(i - 1) * 11 + sl] := 0; av[i] := av[i] * 1.01; dv[i] := dv[i] * 1.01;
            tl := tl || jsonb_build_array(jsonb_build_array(mi, i - 1, 'c', qs[(i - 1) * 11 + sl], (x_e->>'q')::int)); ub := ub || (i * 100 + (x_e->>'q')::int); qs[(i - 1) * 11 + sl] := (x_e->>'q')::int;
            T[i] := jsonb_set(T[i], array['xi', (sl - 1)::text], jsonb_build_object('b', 1, 'q', (x_e->>'q')::int, 'r', x_e->'r', 'k', public.role_attrs(x_e->>'p', (x_e->>'r')::numeric))); exit;
          end if;
        end loop;
      end loop;
    end if;
    if mi = 61 + ad1 then
      for i in 1..2 loop if tcd[i] = 'rakieta' then av[3 - i] := av[3 - i] * 0.9; dv[3 - i] := dv[3 - i] * 0.9; end if; end loop;
    end if;
    -- trener komputera patrzy na wynik po przerwie oraz w 60., 70. i 80. minucie: goni wynik, broni prowadzenia,
    -- cofa się po czerwonej kartce, a przy wysokim prowadzeniu wraca do spokojnej gry
    if mi - ad1 in (46, 60, 70, 80) then
      for i in 1..2 loop
        if not coalesce((T[i]->>'own')::boolean, false) then
          dg := sc[i] - sc[3 - i]; st := mi - ad1;
          ntac := case
            when reds[i] > reds[3 - i] and dg >= 0 then 'd'
            when dg >= 3 then 'd'
            when dg <= -3 then (case when xr[i] < 0.9 then 'd' else 'n' end)
            when dg <= -2 then (case when xr[i] < 0.75 then tac[i] else 'o' end)
            when dg = -1 and st >= 60 then 'o'
            when dg = 0 and st >= 70 and xr[i] > 1.1 then 'o'
            when dg = 0 and st >= 70 and xr[i] < 0.9 then 'd'
            when dg >= 1 and st >= 80 then 'd'
            when dg >= 1 and st >= 70 and xr[i] < 0.9 then 'd'
            when dg >= 2 and tac[i] = 'o' then 'n'
            else tac[i] end;
          if ntac <> tac[i] then
            if tac[i] = 'o' then av[i] := av[i] / 1.15; dv[i] := dv[i] / 0.87; elsif tac[i] = 'd' then av[i] := av[i] / 0.85; dv[i] := dv[i] / 1.18; end if;
            tac[i] := ntac;
            if tac[i] = 'o' then av[i] := av[i] * 1.15; dv[i] := dv[i] * 0.87; elsif tac[i] = 'd' then av[i] := av[i] * 0.85; dv[i] := dv[i] * 1.18; end if;
            tl := tl || jsonb_build_array(jsonb_build_array(mi, i - 1, 't', ntac));
          end if;
        end if;
      end loop;
    end if;
    -- każda minuta ma swoją drużynę przy piłce i strefę boiska (0 pole karne gospodarzy ... 4 pole karne gości)
    -- kto ma piłkę przy nodze: mecz zaczynają gospodarze, drugą połowę goście; dalej piłkę ma ten, kto skończył z nią poprzednią minutę
    if mi = 1 or mi = 46 + ad1 then bs := case when mi = 1 then 1 else 2 end; bh := public.pick_on(off, (bs - 1) * 11, 2 + d1[bs] + d2[bs], 11); end if;
    if off[(bs - 1) * 11 + bh] then bh := public.pick_on(off, (bs - 1) * 11, 2, 11); end if;
    p0 := bs; x := random(); fs := case when x < 0.5 then 2 when x < 0.8 then 1 else 3 end;
    -- podanie: im lepsze Podania zawodnika z piłką i im słabsza Obrona rywala, który go naciska, tym rzadziej strata.
    -- Drużyna z mocniejszą pomocą traci piłkę rzadziej, więc częściej ją ma i częściej atakuje
    -- o piłkę walczy rywal z tej strefy; częściej ten, kto ma lepszą Obronę, więc jeden dobry odbierający w linii robi różnicę
    lo := case fs when 1 then 2 + d1[3 - p0] + d2[3 - p0] when 2 then 2 + d1[3 - p0] else 2 end; hi := case fs when 1 then 11 when 2 then 1 + d1[3 - p0] + d2[3 - p0] else 1 + d1[3 - p0] end; tot := 0; ic := null;
    for i in lo..hi loop
      w[i] := case when off[(2 - p0) * 11 + i] then 0 else coalesce((T[3 - p0]->'xi'->(i - 1)->'k'->>'o')::numeric, 0) + 0.05 * (T[3 - p0]->'xi'->(i - 1)->>'r')::numeric + 1 end; tot := tot + w[i];
    end loop;
    x := random() * tot;
    for i in lo..hi loop x := x - w[i]; if x <= 0 and w[i] > 0 then ic := i; exit; end if; end loop;
    if ic is null then ic := public.pick_on(off, (2 - p0) * 11, lo, hi); end if;
    rs := (T[p0]->'xi'->(bh - 1)->>'r')::numeric; ex := rs * (case when bh = 1 then 0.075 when bh - 1 <= d1[p0] then 0.10 when bh - 1 <= d1[p0] + d2[p0] then 0.15 else 0.05 end);
    q := least(1.8, greatest(0.5, power(((ex + 1) / (greatest(coalesce((T[p0]->'xi'->(bh - 1)->'k'->>'p')::numeric, ex), case when bh - 1 > d1[p0] + d2[p0] then ex else 0 end) + 1))::double precision, 0.75)::numeric));
    rs := (T[3 - p0]->'xi'->(ic - 1)->>'r')::numeric; ex := rs * (case when ic - 1 <= d1[3 - p0] then 0.225 when ic - 1 <= d1[3 - p0] + d2[3 - p0] then 0.075 else 0.03 end);
    q := q * least(1.8, greatest(0.5, power(((greatest(coalesce((T[3 - p0]->'xi'->(ic - 1)->'k'->>'o')::numeric, ex), case when ic - 1 > d1[3 - p0] + d2[3 - p0] then ex else 0 end) + 1) / (ex + 1))::double precision, 0.75)::numeric));
    q := q * least(1.12, greatest(0.90, power(((greatest(coalesce((T[3 - p0]->'xi'->(ic - 1)->'k'->>'v')::numeric, 0), 0.05 * rs) + 1) / (0.085 * rs + 1))::double precision, 0.2)::numeric));
    q := least(0.75, greatest(0.04, q * least(0.6, greatest(0.03, (case when p0 = 1 then 1 - ph else ph end) * 1.0 - 0.34))));
    if random() < q then
      ps := ps || substr(abc, qs[(p0 - 1) * 11 + bh] + 1, 1) || substr(abc, qs[(2 - p0) * 11 + ic] + 1, 1) || 'x'; bs := 3 - p0; bh := ic;
    else
      rc := case fs when 1 then (case when random() < 0.15 then 1 else public.pick_on(off, (p0 - 1) * 11, 2, 1 + d1[p0]) end) when 2 then public.pick_on(off, (p0 - 1) * 11, 2 + d1[p0], 1 + d1[p0] + d2[p0]) else public.pick_on(off, (p0 - 1) * 11, 2 + d1[p0], 11) end;
      if rc = bh then rc := public.pick_on(off, (p0 - 1) * 11, 2, 11); end if;
      if rc = bh then rc := public.pick_on(off, (p0 - 1) * 11, 2, 11); end if;
      ps := ps || substr(abc, qs[(p0 - 1) * 11 + bh] + 1, 1) || substr(abc, qs[(p0 - 1) * 11 + rc] + 1, 1) || 'k'; bh := rc;
    end if;
    sd := bs; od := 3 - sd; pp := pp || (sd - 1)::text;
    -- zawodnik z piłką, który dobrze podaje, częściej zawiązuje akcję pod bramką rywala
    rs := (T[sd]->'xi'->(bh - 1)->>'r')::numeric; ex := rs * (case when bh = 1 then 0.075 when bh - 1 <= d1[sd] then 0.10 when bh - 1 <= d1[sd] + d2[sd] then 0.15 else 0.05 end);
    q := least(1.25, greatest(0.8, power(((greatest(coalesce((T[sd]->'xi'->(bh - 1)->'k'->>'p')::numeric, ex), case when bh - 1 > d1[sd] + d2[sd] then ex else 0 end) + 1) / (ex + 1))::double precision, 0.3)::numeric));
    n1 := d1[sd]; n2 := d2[sd]; nd := d1[od]; fo := null; fk := null;
    if random() >= rate * q then
      zn := zn || (case when p0 = 1 then fs else 4 - fs end)::text;
      continue when random() >= 0.115 * pf[od];
      -- faul w środku pola
      fo := public.pick_on(off, (od - 1) * 11, 2, 1 + d1[od] + d2[od]); vi := bh; pyl := 0.20; prd := 0.004;
      tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'u', qs[(od - 1) * 11 + fo], qs[(sd - 1) * 11 + vi], 0));
    else
      trap := substr(T[od]->>'tx', 5, 1) = '1';
      if trap and random() < 0.10 then
        tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'o')); zn := zn || (case when sd = 1 then 3 else 1 end)::text; bs := od; bh := public.pick_on(off, (od - 1) * 11, 2, 1 + nd); continue;
      end if;
      -- początek akcji: kto wyprowadza piłkę, kto rozgrywa i którędy idzie atak
      rt := case when random() < (case substr(T[sd]->>'tx', 4, 1) when 's' then 0.75 when 'c' then 0.25 else 0.5 end) then 1 else 0 end;
      s1 := bh; s2 := case when rt = 1 and random() < 0.35 then public.pick_on(off, (sd - 1) * 11, 2, 1 + n1) else public.pick_on(off, (sd - 1) * 11, 2 + n1, 1 + n1 + n2) end;
      tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'b', rt, qs[(sd - 1) * 11 + s1], qs[(sd - 1) * 11 + s2]));
      dl := public.pick_on(off, (od - 1) * 11, 2, 1 + nd);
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
      if x < 0.09 * pf[od] then
        -- faul przed polem karnym: rzut wolny
        fk := 1; fo := dl; vi := public.pick_on(off, (sd - 1) * 11, 2 + n1, 11); pyl := 0.30; prd := 0.010;
        tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'u', qs[(od - 1) * 11 + fo], qs[(sd - 1) * 11 + vi], 1));
      elsif x < 0.09 * pf[od] + 0.25 then fk := 0;
      elsif x < 0.09 * pf[od] + 0.25 + 0.009 * pf[od] then
        -- faul w polu karnym: rzut karny
        fk := 2; fo := dl; vi := public.pick_on(off, (sd - 1) * 11, 2 + n1, 11); pyl := 0.35; prd := 0.02;
        tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'u', qs[(od - 1) * 11 + fo], qs[(sd - 1) * 11 + vi], 2));
      end if;
    end if;
    -- kartka za faul: druga żółta to czerwona, za brutalny faul czerwona od razu; drużyna gra do końca w osłabieniu
    if fo is not null then
      -- kontuzja po faulu: poszkodowany nie jest w stanie grać dalej i w następnej minucie schodzi z boiska
      if vi > 1 and inj[sd] = 0 and not off[(sd - 1) * 11 + vi] and random() < 0.05 then
        x := random(); sev := case when x < 0.70 then 1 when x < 0.95 then 2 else 3 end; inj[sd] := vi;
        tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'j', qs[(sd - 1) * 11 + vi], sev));
      end if;
      if tcd[od] = 'sedzia' then pyl := 0; prd := 0; elsif tcd[sd] = 'prowokator' then pyl := pyl * 1.25; prd := prd * 1.25; end if;
      pyl := pyl * (case when yt[od] >= 5 then 0.25 when yt[od] >= 3 then 0.5 else 1 end); x := random(); i := (od - 1) * 11 + fo;
      if reds[od] < 2 and (x < prd or (x < prd + pyl * 0.45 and yl[i] >= 1)) then
        off[i] := true; reds[od] := reds[od] + 1; role := case when fo - 1 <= d1[od] then 1 when fo - 1 <= d1[od] + d2[od] then 2 else 3 end;
        tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'r', qs[i], case when x < prd then 1 else 2 end));
        av[od] := av[od] * (case role when 1 then 0.90 when 2 then 0.88 else 0.80 end); dv[od] := dv[od] * (case role when 1 then 0.80 when 2 then 0.88 else 0.94 end);
        mv[od] := mv[od] * (case role when 1 then 0.95 when 2 then 0.86 else 0.94 end); ph := mv[1] / (mv[1] + mv[2]);
        if tk[od] = fo then
          x := -1;
          for j in 2..11 loop
            if not off[(od - 1) * 11 + j] and coalesce((T[od]->'xi'->(j - 1)->'k'->>'d')::numeric, 0) > x then x := coalesce((T[od]->'xi'->(j - 1)->'k'->>'d')::numeric, 0); tk[od] := j; end if;
          end loop;
        end if;
        if fk is not null then dl := public.pick_on(off, (od - 1) * 11, 2, 1 + nd); end if;
      elsif x < prd + pyl and yl[i] < 1 then
        yl[i] := yl[i] + 1; yt[od] := yt[od] + 1; tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'y', qs[i]));
      end if;
      continue when fk is null;
    end if;
    lf := power(greatest(1, av[sd])::double precision / greatest(1, dv[od])::double precision, 0.5) * power(0.85::double precision, (reds[sd] - reds[od])::double precision); tmf := sqrt(((case tac[sd] when 'o' then 1.15 when 'd' then 0.85 else 1 end) / ((case tac[od] when 'o' then 0.87 when 'd' then 1.18 else 1 end) * (case substr(T[od]->>'tx', 2, 1) when 'w' then 0.93 when 'n' then 1.06 else 1 end)))::double precision); lf := lf / tmf; if lf > 1.25 then lf := 1.25 * power(lf / 1.25, 0.35); end if; lf := lf * tmf;
    Dp := T[od]->'xi'->(dl - 1)->'k'; G := T[od]->'xi'->0->'k';
    if fk = 2 then
      -- rzut karny: strzela najlepszy wykonawca w drużynie (skuteczność i strzały) przeciw bronieniu bramkarza
      zn := zn || (case when sd = 1 then 4 else 0 end)::text;
      sl := (select cand from generate_series(2, 11) cand where not off[(sd - 1) * 11 + cand] and cand <> inj[sd] order by coalesce((T[sd]->'xi'->(cand - 1)->'k'->>'f')::numeric, 0) + 0.5 * coalesce((T[sd]->'xi'->(cand - 1)->'k'->>'s')::numeric, 0) desc, (T[sd]->'xi'->(cand - 1)->>'r')::numeric desc, cand limit 1);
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
    end if;
    if fk is not null then
      -- stały fragment gry (rzut rożny albo wolny): im lepsze dośrodkowania wykonawcy przy obronie rywala, tym większa szansa na gola
      zn := zn || (case when sd = 1 then 4 else 0 end)::text;
      sl := tk[sd]; P := T[sd]->'xi'->(sl - 1)->'k'; tot := 0;
      for j in 2..nd + 1 loop tot := tot + coalesce((T[od]->'xi'->(j - 1)->'k'->>'o')::numeric, 0); end loop;
      pg := least(0.25, greatest(0.03, 0.10 * power((greatest(1, coalesce((P->>'d')::numeric, 0)) / greatest(1, 0.44 * tot / nd))::double precision, 0.7) * lf * (case when sc[sd] - sc[od] >= 6 then 0.14 when sc[sd] - sc[od] = 5 then 0.24 when sc[sd] - sc[od] = 4 then 0.38 when sc[sd] - sc[od] = 3 then 0.58 when sc[sd] - sc[od] = 2 then 0.84 else 1 end) * least(1.3, greatest(0.75, power(((0.40 * (T[od]->'xi'->0->>'r')::numeric + 1) / (greatest(1, coalesce((G->>'b')::numeric, 0)) + 2 * coalesce((G->>'o')::numeric, 0.05 * (T[od]->'xi'->0->>'r')::numeric) + 1))::double precision, 0.4)))));
      tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'f', qs[(sd - 1) * 11 + sl], fk));
      -- rzutów rożnych jest dużo, ale gol pada po nich rzadko; do strzałów liczy się tylko stały fragment zakończony golem
      if fk = 0 then pg := pg * 0.36; end if;
      if random() < pg then
        sh[sd] := sh[sd] + 1;
        asl := sl; sl := null;
        for j in 1..12 loop i := 2 + floor(random() * 10)::int; if i <> asl and not off[(sd - 1) * 11 + i] and (i > 1 + n1 + n2 or i <= 1 + n1 or random() < 0.4) then sl := i; exit; end if; end loop;
        if sl is null then sl := public.pick_on(off, (sd - 1) * 11, 2 + n1, 11); end if;
        sc[sd] := sc[sd] + 1; ont[sd] := ont[sd] + 1;
        ev := ev || jsonb_build_array(jsonb_build_array(mi, sd - 1, qs[(sd - 1) * 11 + sl], public.match_label(mi, ad1))); tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + sl], qs[(sd - 1) * 11 + asl])); bs := od; bh := public.pick_on(off, (od - 1) * 11, 2 + d1[od] + d2[od], 11);
      else tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'i', qs[(od - 1) * 11 + dl])); bs := od; bh := dl; end if;
      continue;
    end if;
    -- akcja z gry: kto kończy akcję
    tot := 0;
    for i in 2..11 loop
      w[i] := case when off[(sd - 1) * 11 + i] then 0 else (T[sd]->'xi'->(i - 1)->>'r')::numeric * (case when i - 1 <= n1 then 0.35 when i - 1 <= n1 + n2 then 1.3 else 3 end) end; tot := tot + w[i];
    end loop;
    x := random() * tot; sl := null;
    for i in 2..11 loop x := x - w[i]; if x <= 0 and w[i] > 0 then sl := i; exit; end if; end loop;
    if sl is null then sl := public.pick_on(off, (sd - 1) * 11, 2 + n1, 11); end if;
    P := T[sd]->'xi'->(sl - 1)->'k'; rs := (T[sd]->'xi'->(sl - 1)->>'r')::numeric;
    -- pojedynek z obrońcą: obrona obrońcy przeciw atakowi kończącego
    vs := greatest(coalesce((P->>'v')::numeric, 0), 0.05 * rs); vd := greatest(coalesce((Dp->>'v')::numeric, 0), 0.05 * (T[od]->'xi'->(dl - 1)->>'r')::numeric);
    sr := case when P ? 's' and P ? 'o' then least(1.6, greatest(0.7, power(((coalesce((P->>'s')::numeric, 0) + 1) / (0.10 * rs + 1))::double precision, 0.5)::numeric)) else 1 end;
    pint := least(0.6, greatest(0.08, 0.34 * power((greatest(1, coalesce((Dp->>'o')::numeric, 0)) / 1.5 / greatest(1, coalesce((P->>'a')::numeric, 0), 0.1 * rs))::double precision, 0.8) / lf / cq));
    pint := least(0.6, greatest(0.08, pint * least(1.15, greatest(0.87, power(((vd + 1) / (vs + 1))::double precision, 0.25)::numeric))));
    if random() < pint then
      tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'i', qs[(od - 1) * 11 + dl], qs[(sd - 1) * 11 + sl])); zn := zn || (case when sd = 1 then 3 else 1 end)::text; bs := od; bh := dl; continue;
    end if;
    sh[sd] := sh[sd] + 1; zn := zn || (case when sd = 1 then 4 else 0 end)::text;
    -- rodzaj sytuacji: 0 strzał z dystansu, 1 zwykła okazja, 2 sytuacja sam na sam
    p2 := least(0.30, greatest(0.08, 0.15 * power(((vs + 1) / (vd + 1))::double precision, 0.5)::numeric)); pl0 := least(0.40, 0.25 * sr);
    x := random(); kq := case when x < pl0 then 0 when x < 1 - p2 then 1 else 2 end;
    -- celność strzału: celność i strzały kończącego
    pacc := least(0.65, greatest(0.25, 0.55 * (case kq when 0 then 0.85 when 2 then 1.12 else 1 end) * power(((coalesce((P->>'c')::numeric, 0) + coalesce((P->>'s')::numeric, 0) + 1) / greatest(1, 0.175 * rs))::double precision, 0.5)));
    if random() >= pacc then tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'm', qs[(sd - 1) * 11 + sl], kq)); bs := od; bh := 1; continue; end if;
    ont[sd] := ont[sd] + 1;
    -- strzał celny: skuteczność i strzały kończącego przeciw bronieniu bramkarza
    fin := greatest(coalesce((P->>'f')::numeric, 0) + 0.5 * coalesce((P->>'s')::numeric, 0), 0.06 * rs) / 0.35;
    x := greatest(1, coalesce((G->>'b')::numeric, 0)) / 0.6;
    if kq = 2 then x := x * least(1.25, greatest(0.85, power(((coalesce((G->>'v')::numeric, 0) + 1) / (0.03 * (T[od]->'xi'->0->>'r')::numeric + 1))::double precision, 0.3)::numeric)); end if;
    pg := least(0.60, greatest(0.06, 0.56 * (case kq when 0 then 0.55 * least(1.45, greatest(0.85, sr)) when 2 then 1.5 else 1 end) * power(fin::double precision, 1.2) / (power(fin::double precision, 1.2) + power(x::double precision, 1.2)) * power(lf, 0.8) * (case when sc[sd] - sc[od] >= 6 then 0.14 when sc[sd] - sc[od] = 5 then 0.24 when sc[sd] - sc[od] = 4 then 0.38 when sc[sd] - sc[od] = 3 then 0.58 when sc[sd] - sc[od] = 2 then 0.84 else 1 end) * (case when trap then 1.30 else 1 end) * (case tcd[sd] when 'strzelec' then 1.05 when 'snajper' then 1.10 else 1 end)));
    if random() < pg then
      -- asysta: najczęściej pomocnik z dobrymi podaniami
      asl := null;
      if random() < 0.7 then
        tot := 0;
        for i in 2..11 loop
          w[i] := case when i = sl or off[(sd - 1) * 11 + i] then 0 else (coalesce((T[sd]->'xi'->(i - 1)->'k'->>'p')::numeric, 0) + 1) * (case when i - 1 <= n1 then 0.3 when i - 1 <= n1 + n2 then 1.5 else 0.6 end) end; tot := tot + w[i];
        end loop;
        x := random() * tot;
        for i in 2..11 loop x := x - w[i]; if x <= 0 and w[i] > 0 then asl := i; exit; end if; end loop;
      end if;
      sc[sd] := sc[sd] + 1;
      ev := ev || jsonb_build_array(jsonb_build_array(mi, sd - 1, qs[(sd - 1) * 11 + sl], public.match_label(mi, ad1)));
      tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + sl], case when asl is null then null else qs[(sd - 1) * 11 + asl] end, kq)); bs := od; bh := public.pick_on(off, (od - 1) * 11, 2 + d1[od] + d2[od], 11);
    else tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 's', qs[(sd - 1) * 11 + sl], kq)); bs := od; bh := 1; end if;
  end loop;
  if p_from < nt then pe := pe || (bs - 1)::text || substr(abc, qs[(bs - 1) * 11 + bh] + 1, 1); end if;
  return jsonb_build_object('at', jsonb_build_array(ad1, ad2), 'hg', sc[1], 'ag', sc[2], 'ev', ev, 'tl', tl, 'zn', zn, 'pp', pp, 'ps', ps, 'pe', pe,
    'st', jsonb_build_object('p', jsonb_build_array(round(100.0 * length(replace(pp, '1', '')) / greatest(1, length(pp))), 100 - round(100.0 * length(replace(pp, '1', '')) / greatest(1, length(pp)))), 's', to_jsonb(sh), 't', to_jsonb(ont)),
    'fm', jsonb_build_array(h->>'fm', a->>'fm'), 'tx', jsonb_build_array(T[1]->>'tx', T[2]->>'tx'), 'zg', jsonb_build_array(h->'zg', a->'zg'), 'tk', jsonb_build_array(qs[tk[1]], qs[11 + tk[2]]),
    'ln', jsonb_build_array(jsonb_build_array(h->'A', h->'D', h->'M'), jsonb_build_array(a->'A', a->'D', a->'M')),
    'lu', coalesce(p_prev->'lu', jsonb_build_array(h->'xi', a->'xi')), 'u', coalesce(p_prev->'u', jsonb_build_array(h->'u', a->'u')), 'px', px0,
    'bb', jsonb_build_array((select coalesce(jsonb_agg(b), '[]'::jsonb) from jsonb_array_elements(coalesce(T[1]->'bench', '[]'::jsonb)) b where b->>'b' = '1'), (select coalesce(jsonb_agg(b), '[]'::jsonb) from jsonb_array_elements(coalesce(T[2]->'bench', '[]'::jsonb)) b where b->>'b' = '1')),
    'own', jsonb_build_array(coalesce((h->>'own')::boolean, false), coalesce((a->>'own')::boolean, false)), 'tc', to_jsonb(tcd), 'chg', coalesce(p_prev->'chg', '[0,0]'::jsonb), 'sb', coalesce(p_prev->'sb', '[0,0]'::jsonb),
    'pw', round(((h->>'A')::numeric + (h->>'D')::numeric + (h->>'M')::numeric) / greatest(1, (h->>'A')::numeric + (h->>'D')::numeric + (h->>'M')::numeric + (a->>'A')::numeric + (a->>'D')::numeric + (a->>'M')::numeric), 3));
end $function$;

CREATE OR REPLACE FUNCTION public.role_attrs(p_role text, p_r numeric)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  select case p_role
    when 'BR' then jsonb_build_object('b', round(p_r * 0.30), 'p', round(p_r * 0.075), 'o', round(p_r * 0.05), 'v', round(p_r * 0.03))
    when 'OBR' then jsonb_build_object('o', round(p_r * 0.225), 'p', round(p_r * 0.10), 'd', round(p_r * 0.075), 'v', round(p_r * 0.09))
    when 'POM' then jsonb_build_object('p', round(p_r * 0.15), 'd', round(p_r * 0.10), 'a', round(p_r * 0.075), 'o', round(p_r * 0.075), 'c', round(p_r * 0.05), 'v', round(p_r * 0.08))
    else jsonb_build_object('a', round(p_r * 0.15), 'f', round(p_r * 0.125), 's', round(p_r * 0.10), 'c', round(p_r * 0.075), 'v', round(p_r * 0.09)) end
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
$function$;

revoke all on function public.cup_stats(text, integer) from public, anon, authenticated;
grant execute on function public.cup_stats(text, integer) to service_role;
