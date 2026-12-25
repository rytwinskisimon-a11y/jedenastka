-- Odpowiedź na taktykę rywala. Do tej pory taktyka zmieniała tylko siłę linii i przy równych drużynach plusy zjadały minusy
-- (440 meczów na wariant: 1,25-1,40 pkt, bez zmian 1,40). Teraz dobra odpowiedź na to, co gra rywal, daje groźniejsze sytuacje, a zła odbiera.
-- Wynik dotyczy obu stron naraz: co zyskuje jedna drużyna, traci druga.
-- Pomiar po zmianie, równe drużyny: jedna trafna odpowiedź 1,63 pkt, dwie 1,71, trzy 1,83 (wygrane 38% -> 52%); drużyna słabsza o 20%: 0,73 -> 0,88.
-- p_me, p_op: taktyka pięcioma znakami (nastawienie, pressing, tempo, kierunek, pułapka); p_md..p_om: obrońcy i pomocnicy obu drużyn;
-- p_x: siła mojej drużyny do siły rywala. Przy wyrównanych drużynach liczy się w całości, przy dużej różnicy tylko w części.
create or replace function public.tx_edge(p_me text, p_op text, p_md int, p_mm int, p_od int, p_om int, p_x numeric)
returns numeric language sql immutable set search_path to '' as $f$
  select greatest(0.3, 1 - 1.7 * greatest(0, abs(ln(greatest(0.05, p_x))) - 0.08)) * greatest(-0.3, least(0.3,
    -- nastawienie: defensywne na ofensywne (kontra), ofensywne na normalne (inicjatywa), normalne na defensywne (cierpliwość)
    0.12 * (case substr(p_me, 1, 1) || substr(p_op, 1, 1) when 'do' then 1 when 'on' then 1 when 'nd' then 1 when 'od' then -1 when 'no' then -1 when 'dn' then -1 else 0 end)
    -- pressing na tempo rywala: wysoki łapie wolną grę, niski zabiera miejsce szybkiej; odwrotnie szkodzi
    + 0.12 * (case substr(p_me, 2, 1) || substr(p_op, 3, 1) when 'ww' then 1 when 'ns' then 1 when 'ws' then -1 when 'nw' then -1 else 0 end)
    - 0.12 * (case substr(p_op, 2, 1) || substr(p_me, 3, 1) when 'ww' then 1 when 'ns' then 1 when 'ws' then -1 when 'nw' then -1 else 0 end)
    -- kierunek: tam, gdzie rywal ma mniej ludzi
    + 0.04 * greatest(-2, least(2, case substr(p_me, 4, 1) when 's' then 4 - p_od when 'c' then 4 - p_om else 0 end))
    - 0.04 * greatest(-2, least(2, case substr(p_op, 4, 1) when 's' then 4 - p_md when 'c' then 4 - p_mm else 0 end))
    -- pułapka: dobra na grę środkiem, zła na skrzydła
    + 0.08 * (case when substr(p_me, 5, 1) = '1' then (case substr(p_op, 4, 1) when 'c' then 1 when 's' then -1 else 0 end) else 0 end)
    - 0.08 * (case when substr(p_op, 5, 1) = '1' then (case substr(p_me, 4, 1) when 'c' then 1 when 's' then -1 else 0 end) else 0 end)))
$f$;
revoke all on function public.tx_edge(text, text, int, int, int, int, numeric) from public, anon, authenticated;
grant execute on function public.tx_edge(text, text, int, int, int, int, numeric) to service_role;

do $m$
declare d text; a text := 'lf := lf * tmf * fa[sd] / fd[od];'; b text;
begin
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'match_sim';
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'match_sim: nie znalazłem miejsca na zmianę'; end if;
  b := 'lf := lf * tmf * fa[sd] / fd[od] * (1 + coalesce(public.tx_edge(tac[sd] || substr(T[sd]->>''tx'', 2), tac[od] || substr(T[od]->>''tx'', 2), d1[sd], d2[sd], d1[od], d2[od], ((T[sd]->>''A'')::numeric + (T[sd]->>''D'')::numeric + (T[sd]->>''M'')::numeric) / greatest(1, (T[od]->>''A'')::numeric + (T[od]->>''D'')::numeric + (T[od]->>''M'')::numeric)), 0))::double precision;';
  execute replace(d, a, b);
end $m$;
