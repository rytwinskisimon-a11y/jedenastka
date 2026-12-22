-- Ranking klubów jest taki sam dla wszystkich graczy, a liczy się długo (skład każdego z 96 klubów, ponad sekundę).
-- Serwer trzyma go przez 3 minuty i w tym czasie oddaje gotowy. Przejęcie albo oddanie klubu od razu kasuje zapamiętany ranking.
create table if not exists public.api_cache (k text primary key, v jsonb not null, at timestamptz not null default now());
alter table public.api_cache enable row level security;
revoke all on table public.api_cache from public, anon, authenticated;
grant select, insert, update, delete on table public.api_cache to service_role;

create or replace function public.player_api(p_uid uuid, p_op text, p_arg jsonb, p_commit boolean) returns jsonb language plpgsql set search_path to '' as $function$
declare r jsonb;
begin
  if p_op in ('apply', 'unapply', 'accept', 'reject', 'offer', 'sign', 'expand') then
    return jsonb_build_object('ok', false, 'err', 'Każdy gracz prowadzi teraz własny klub. Do klubów innych graczy nie da się dołączać.');
  end if;
  if p_op = 'clubrank' and p_commit then
    select c.v into r from public.api_cache c where c.k = 'clubrank' and c.at > now() - interval '180 seconds';
    if r is not null then return r; end if;
    r := public.player_api_solo_in(p_uid, p_op, p_arg, p_commit);
    if coalesce((r->>'ok')::boolean, false) then
      insert into public.api_cache as c (k, v, at) values ('clubrank', r, now()) on conflict (k) do update set v = excluded.v, at = excluded.at;
    end if;
    return r;
  end if;
  return public.player_api_solo_in(p_uid, p_op, p_arg, p_commit);
end $function$;
-- league_join i league_leave kasują zapamiętany ranking: delete from public.api_cache where k = 'clubrank'.
