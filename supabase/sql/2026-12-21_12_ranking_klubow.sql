-- Ranking najsilniejszych klubów na całym serwerze (wszystkie ligi, także kluby AI): siła pierwszej jedenastki
do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.player_api(uuid,text,jsonb,boolean)'::regprocedure);
  n := replace(d, $a$  if p_op = 'live' then$a$, $b$  if p_op = 'clubrank' then
    if not p_commit then return jsonb_build_object('ok', true); end if;
    return jsonb_build_object('ok', true, 'data', jsonb_build_object('clubrank', (
      select coalesce(jsonb_agg(jsonb_build_array(z.id, z.lg, z.name, z.o, z.s) order by z.s desc, z.id), '[]'::jsonb) from (
        select k.id, k.lg, k.name, (select p.name from public.players p where p.user_id = k.owner) as o,
               round(((tt.t->>'A')::numeric + (tt.t->>'D')::numeric + (tt.t->>'M')::numeric) / 3, 1) as s
          from public.clubs k join (select l.lg, public.league_ref(l.lg) as ref from public.leagues l) lr on lr.lg = k.lg
          cross join lateral (select public.club_team(k.id, lr.ref) as t) tt) z)));
  end if;
  if p_op = 'live' then$b$);
  if n = d then raise exception 'player_api: brak miejsca na ranking klubów'; end if;
  execute n;
end $patch$;
