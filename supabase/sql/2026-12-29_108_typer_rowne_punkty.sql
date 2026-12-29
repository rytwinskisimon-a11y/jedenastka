-- Typer: przy równych punktach i trafieniach wyżej jest ten, kto typował wcześniej (średnio więcej czasu przed gwizdkiem), a nie kolejność alfabetyczna.
create or replace function public.tip_lead(p_uid uuid, p_wk date) returns numeric language sql stable set search_path to '' as $f$
  select coalesce(avg(extract(epoch from m.kickoff - t.at)), 0)::numeric from public.tips t join public.tip_matches m on m.day = t.day and m.n = t.n
   where t.user_id = p_uid and t.day between p_wk and p_wk + 6 $f$;
revoke all on function public.tip_lead(uuid, date) from public, anon, authenticated;
grant execute on function public.tip_lead(uuid, date) to service_role;
do $x$
declare d text; a text; b text;
begin
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'tip_info';
  a := 'order by z.pts desc, z.hits desc, z.name)'; if position(a in d) = 0 then raise exception 'tip_info'; end if;
  execute replace(d, a, 'order by z.pts desc, z.hits desc, public.tip_lead(z.user_id, v_wk) desc, z.name)');
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'tip_tick';
  b := 'order by b.pts desc, b.hits desc, b.name limit 10'; if position(b in d) = 0 then raise exception 'tip_tick'; end if;
  execute replace(d, b, 'order by b.pts desc, b.hits desc, public.tip_lead(b.user_id, pw) desc, b.name limit 10');
end $x$;
