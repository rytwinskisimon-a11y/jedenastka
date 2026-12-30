-- Strona główna pokazuje te same um co toplista (razem ze sprzętem i Produkcją)
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.public_stats()'::regprocedure);
  n := replace(d, '(select * from u where not adm order by um desc limit 20) t)', '(select u.user_id, u.name, u.club, case when jsonb_typeof(p.pub->''um'') = ''number'' then public.um_all(p.pub) else u.um end as um from u join public.players p on p.user_id = u.user_id where not u.adm order by 4 desc, u.name limit 20) t)');
  if n = d then raise exception 'public_stats'; end if; execute n;
end $do$;
