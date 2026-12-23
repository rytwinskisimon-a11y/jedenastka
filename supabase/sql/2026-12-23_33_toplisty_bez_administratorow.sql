-- Toplisty: konta administracji nie są liczone w rankingu graczy ani na liście „Kluby graczy”.
create or replace function public.top_players(p_limit integer default 300)
 returns table(user_id uuid, name text, pub jsonb)
 language sql
 stable
 set search_path to ''
as $function$
  select p.user_id, p.name, p.pub || jsonb_build_object('pid', p.pid)
  from public.players p where p.pub is not null
    and not exists (select 1 from public.admins a where a.user_id = p.user_id)
  order by case when jsonb_typeof(p.pub->'um') = 'number' then (p.pub->>'um')::numeric else 0 end desc, p.name
  limit least(greatest(coalesce(p_limit, 300), 1), 500)
$function$;
revoke all on function public.top_players(integer) from public, anon, authenticated;
grant execute on function public.top_players(integer) to service_role;
