-- Różne twarze na liście rynku (WDROŻONE 27 grudnia 2026, migracja `rynek_rozne_twarze_na_liscie`).
-- Ziarno = dzień (0..63) * 31250000 + miejsce na liście (0..15) * 1953125 + los (1..1953125). Skaut ma miejsce 15.
create or replace function public.market_seed(p_day date, p_slot int, p_rnd int) returns int language sql immutable set search_path to '' as
$$ select ((p_day - date '2026-01-01') % 64) * 31250000 + least(greatest(p_slot, 0), 15) * 1953125 + 1 + abs(p_rnd % 1953125) $$;
revoke all on function public.market_seed(date, int, int) from public, anon, authenticated;
grant execute on function public.market_seed(date, int, int) to service_role;
-- market_gen: s := public.market_seed(p_day, k, floor(random() * 1953125)::int); k := k + 1;   (k od 0 na początku listy)
-- market_state, oferta skauta: public.market_seed(d, 15, hashtext('skaut:' || c.id || ':' || d))
-- Dzisiejsze niesprzedane oferty przeliczone jednorazowo.
