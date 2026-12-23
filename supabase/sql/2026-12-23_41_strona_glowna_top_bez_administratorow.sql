-- Ranking na stronie głównej: bez kont administratorów. Odświeżanie co minutę zamiast co dwie. Zastosowane 23 grudnia 2026.
do $mig$
declare d text;
begin
  d := pg_get_functiondef('public.public_stats()'::regprocedure);
  if position('from (select * from u order by um desc limit 20) t)' in d) = 0 then raise exception 'brak listy top'; end if;
  if position('select p.name,' in d) = 0 then raise exception 'brak kolumn'; end if;
  d := replace(d, 'select p.name,', 'select p.name, exists(select 1 from public.admins ad where ad.user_id = p.user_id) as adm,');
  d := replace(d, 'from (select * from u order by um desc limit 20) t)', 'from (select * from u where not adm order by um desc limit 20) t)');
  execute d;
end $mig$;
select cron.alter_job((select jobid from cron.job where jobname = 'public-stats'), schedule := '* * * * *');
select public.public_stats_refresh();
