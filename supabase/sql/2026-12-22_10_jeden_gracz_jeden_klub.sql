-- Jeden gracz, jeden klub: do klubów innych graczy nie da się już dołączać. Podania, przyjęcia, oferty kontraktów
-- i powiększanie kadry są wyłączone na serwerze. Dotychczasowa funkcja zostaje pod nową nazwą i obsługuje resztę akcji.
alter function public.player_api(uuid, text, jsonb, boolean) rename to player_api_solo_in;
create function public.player_api(p_uid uuid, p_op text, p_arg jsonb, p_commit boolean) returns jsonb
language plpgsql set search_path to '' as $f$
begin
  if p_op in ('apply', 'unapply', 'accept', 'reject', 'offer', 'sign', 'expand') then
    return jsonb_build_object('ok', false, 'err', 'Każdy gracz prowadzi teraz własny klub. Do klubów innych graczy nie da się dołączać.');
  end if;
  return public.player_api_solo_in(p_uid, p_op, p_arg, p_commit);
end $f$;
revoke all on function public.player_api(uuid, text, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.player_api(uuid, text, jsonb, boolean) to service_role;
