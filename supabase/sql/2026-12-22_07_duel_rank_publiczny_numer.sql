-- Ranking pojedynków zwraca dodatkowo publiczny numer gracza (pid). Serwer gry wysyła do przeglądarki ten numer zamiast identyfikatora konta.
drop function if exists public.duel_rank(text);
create function public.duel_rank(p_wk text)
 returns table(user_id uuid, pid bigint, name text, pts bigint, wins bigint, fights bigint)
 language sql stable
 set search_path to ''
as $function$
  select x.u, p.pid, p.name, sum(x.p)::bigint, sum(x.w)::bigint, sum(x.f)::bigint
  from (
    select a as u, pts_a as p, win::int as w, 1 as f from public.duels where wk = p_wk
    union all
    select d, pts_d, 0, 0 from public.duels where wk = p_wk
  ) x
  join public.players p on p.user_id = x.u
  group by x.u, p.pid, p.name
  order by 4 desc, 5 desc, 3 asc
$function$;
revoke all on function public.duel_rank(text) from public, anon, authenticated;
grant execute on function public.duel_rank(text) to service_role;
