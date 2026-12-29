-- Puchar Świata: wyrównanie kadr. Mocny gracz (od 5% średniej sumy potencjału kadry) trafia do najsłabszej kadry, z lekkim pierwszeństwem dla brakującej pozycji;
-- słabszy uzupełnia brakującą pozycję, potem liczbę graczy, potem najsłabszą kadrę. Kadry różnią się najwyżej o dwóch graczy.
create or replace function public.nt_pick(p_uid uuid) returns text language plpgsql set search_path to '' as $f$
declare v_pos text; v_pot numeric; v_avg numeric; v_min bigint; v_cc text;
begin
  select state->>'pos', public.nt_pot(pub) into v_pos, v_pot from public.players where user_id = p_uid;
  select coalesce(sum(public.nt_pot(p.pub)), 0) / 16 into v_avg from public.nt_squad q join public.players p on p.user_id = q.user_id;
  select min(c.n) into v_min from (select count(q.user_id) as n from public.nt_teams t left join public.nt_squad q on q.cc = t.cc group by t.cc) c;
  with c as (select t.cc, count(q.user_id) as n, count(q.user_id) filter (where p.state->>'pos' = v_pos) as ps, coalesce(sum(public.nt_pot(p.pub)), 0) as s
             from public.nt_teams t left join public.nt_squad q on q.cc = t.cc left join public.players p on p.user_id = q.user_id group by t.cc)
  select c.cc into v_cc from c where c.n <= v_min + case when v_pot >= v_avg * 0.05 then 2 else 1 end
  order by case when v_pot >= v_avg * 0.05 then c.s + c.ps * v_avg * 0.1 end, c.ps, c.n, c.s, random() limit 1;
  return v_cc;
end $f$;
