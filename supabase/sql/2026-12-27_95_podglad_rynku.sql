-- Podgląd rynku transferowego dla prowadzącego grę, którego klub nie gra w lidze: lista wybranej ligi, propozycje skautów i zawodnicy już kupieni. Tylko odczyt.
create or replace function public.market_view(p_uid uuid, p_lg text)
 returns jsonb language plpgsql set search_path to ''
as $function$
declare ref numeric; d date := (now() at time zone 'Europe/Warsaw')::date;
begin
  if not exists(select 1 from public.admins a where a.user_id = p_uid) or not exists(select 1 from public.clubs k where k.lg = p_lg) then return null; end if;
  perform public.market_gen(p_lg, d);
  ref := public.league_ref(p_lg);
  return jsonb_build_object('view', true, 'lg', p_lg, 'day', d,
    'list', (select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'pos', o.pos, 'cls', o.cls, 'seed', o.seed, 'str', round(public.market_mult(o.cls) * ref), 'k', public.role_attrs(o.pos, round(public.market_mult(o.cls) * ref)),
        'req', public.market_req(o.cls, ref), 'w', public.market_price(o.cls), 'cid', coalesce(o.sold_to, o.club), 'for', (select k.name from public.clubs k where k.id = o.club), 'sold', (select k.name from public.clubs k where k.id = o.sold_to))
        order by (o.club is not null), o.cls desc, o.id), '[]'::jsonb) from public.market_offers o where o.lg = p_lg and o.day = d),
    'own', (select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'pos', g.pos, 'cls', g.cls, 'seed', g.seed, 'str', round(public.market_mult(g.cls) * ref + public.market_bonus(k.id)), 'k', public.role_attrs(g.pos, round(public.market_mult(g.cls) * ref + public.market_bonus(k.id))),
        'cid', k.id, 'sold', k.name) order by g.id desc), '[]'::jsonb) from public.club_signings g join public.clubs k on k.id = g.club where k.lg = p_lg));
end $function$;
revoke all on function public.market_view(uuid, text) from public, anon, authenticated;
grant execute on function public.market_view(uuid, text) to service_role;
do $m$
declare d text; a text := $a$  if c.lg is null then return jsonb_build_object('ok', false, 'err', 'Rynek transferowy działa$a$;
begin
  d := pg_get_functiondef('public.market_api'::regproc);
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'nie znaleziono miejsca'; end if;
  execute replace(d, a, $n$  if c.lg is null and p_op = 'mkinfo' and exists(select 1 from public.admins z where z.user_id = p_uid) then
    if not p_commit then return jsonb_build_object('ok', true); end if;
    return jsonb_build_object('ok', true, 'data', jsonb_build_object('mk', public.market_view(p_uid, coalesce(p_arg->>'mlg', 'PL'))));
  end if;
$n$ || a);
end $m$;
