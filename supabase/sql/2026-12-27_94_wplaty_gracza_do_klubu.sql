-- Gracz, który gra w cudzym klubie, może wpłacić własne euro do budżetu klubu.
-- member_boss: właściciel klubu gracza i data dołączenia. club_give: zapisuje oba stany naraz albo żaden (kontrola wersji po obu stronach).
create or replace function public.member_boss(p_uid uuid)
 returns jsonb language sql stable set search_path to ''
as $function$
  select jsonb_build_object('boss', k.owner, 'at', floor(extract(epoch from m.joined_at) * 1000))
    from public.club_members m join public.clubs k on k.id = m.club_id where m.user_id = p_uid and k.owner is not null and k.owner <> p_uid limit 1
$function$;
create or replace function public.club_give(p_uid uuid, p_rev bigint, p_state jsonb, p_pub jsonb, p_boss uuid, p_brev bigint, p_bstate jsonb, p_bpub jsonb)
 returns boolean language plpgsql set search_path to ''
as $function$
declare v_ok int;
begin
  if p_state is null or p_bstate is null or p_uid = p_boss or (public.member_boss(p_uid)->>'boss')::uuid is distinct from p_boss then return false; end if;
  -- blokada w stałej kolejności, żeby dwie wpłaty naraz nie czekały na siebie nawzajem
  select count(*) into v_ok from (select 1 from public.players where (user_id = p_uid and rev = p_rev) or (user_id = p_boss and rev = p_brev) order by user_id for update) x;
  if v_ok <> 2 then return false; end if;
  update public.players set state = p_state, pub = coalesce(p_pub, pub), rev = rev + 1, updated_at = now() where user_id = p_uid;
  update public.players set state = p_bstate, pub = coalesce(p_bpub, pub), rev = rev + 1 where user_id = p_boss;
  return true;
end $function$;
revoke all on function public.member_boss(uuid) from public, anon, authenticated;
revoke all on function public.club_give(uuid, bigint, jsonb, jsonb, uuid, bigint, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.member_boss(uuid) to service_role;
grant execute on function public.club_give(uuid, bigint, jsonb, jsonb, uuid, bigint, jsonb, jsonb) to service_role;
-- strona pokazuje, od kiedy gracz jest w klubie (pole since)
do $m$
declare d text; a text := $a$jsonb_build_object('offer', m.offer, 'salary', coalesce(m.salary, m.offer, 0)$a$;
begin
  d := pg_get_functiondef('public.player_api_ko'::regproc);
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'nie znaleziono miejsca'; end if;
  execute replace(d, a, $n$jsonb_build_object('since', (select floor(extract(epoch from z.joined_at) * 1000) from public.club_members z where z.user_id = p_uid), 'offer', m.offer, 'salary', coalesce(m.salary, m.offer, 0)$n$);
end $m$;
