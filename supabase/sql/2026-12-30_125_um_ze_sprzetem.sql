-- Um gracza razem ze sprzętem: kolejność w toplistach, ranking na stronie głównej i kadry narodowe
create or replace function public.um_all(p_pub jsonb) returns numeric language sql immutable set search_path to '' as $$
  select case when jsonb_typeof(p_pub->'um') = 'number' then (p_pub->>'um')::numeric else 0 end
       + case when jsonb_typeof(p_pub->'ui') = 'number' then greatest(0, (p_pub->>'ui')::numeric) else 0 end $$;
revoke all on function public.um_all(jsonb) from public, anon, authenticated;
grant execute on function public.um_all(jsonb) to service_role;
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.top_players(integer)'::regprocedure);
  n := replace(d, 'order by x.um desc, p.name', 'order by public.um_all(p.pub) desc, p.name');
  if n = d then raise exception 'top_players'; end if; execute n;
  d := pg_get_functiondef('public.public_stats()'::regprocedure);
  n := replace(d, $a$where j.key <> 'produkcja')::bigint as um$a$, $a$where j.key <> 'produkcja')::bigint + (case when jsonb_typeof(p.pub->'ui') = 'number' then greatest(0, (p.pub->>'ui')::numeric) else 0 end)::bigint as um$a$);
  if n = d then raise exception 'public_stats'; end if; execute n;
  d := pg_get_functiondef('public.nt_info(uuid)'::regprocedure);
  n := replace(d, $a$p.state->>'pos' as pos, public.nt_um(p.pub) as um, public.nt_pot$a$, $a$p.state->>'pos' as pos, public.um_all(p.pub) as um, public.nt_pot$a$);
  if n = d then raise exception 'nt_info'; end if; execute n;
end $do$;
