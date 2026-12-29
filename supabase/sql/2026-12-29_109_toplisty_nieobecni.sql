-- Toplisty: gole, asysty, odbiory, obrony i mecze graczy, których chwilę nie ma w grze. Wizytówka (pub) zmienia się dopiero po wejściu do gry,
-- więc doliczamy statystyki z nieodebranych jeszcze wpisów (rewards.d->'st', te same granice co w inboxApply).
create or replace function public.top_players(p_limit integer default 300) returns table(user_id uuid, name text, pub jsonb) language sql stable set search_path to '' as $function$
  select p.user_id, p.name, p.pub || jsonb_build_object('pid', p.pid,
           'wu', greatest(0, x.um - coalesce(w.um0, x.um)),
           'wp', case when v.um0 is null then 0 else greatest(0, coalesce(w.um0, x.um) - v.um0) end)
         || case when ck.name is not null then jsonb_build_object('club', ck.name) else '{}'::jsonb end
         || case when ck.name is not null and q.n > 0 then jsonb_build_object('m', coalesce((p.pub->>'m')::int, 0) + q.n, 'g', coalesce((p.pub->>'g')::int, 0) + q.g,
              'a', coalesce((p.pub->>'a')::int, 0) + q.a, 'iv', coalesce((p.pub->>'iv')::int, 0) + q.iv, 'sv', coalesce((p.pub->>'sv')::int, 0) + q.sv) else '{}'::jsonb end
  from public.players p
  cross join lateral (select case when jsonb_typeof(p.pub->'um') = 'number' then (p.pub->>'um')::numeric else 0 end as um) x
  left join public.um_week w on w.user_id = p.user_id and w.wk = public.week_start()
  left join public.um_week v on v.user_id = p.user_id and v.wk = public.week_start() - 7
  left join lateral (select k.name from public.clubs k where k.owner = p.user_id
                     union all select k.name from public.club_members m join public.clubs k on k.id = m.club_id where m.user_id = p.user_id
                     limit 1) ck on true
  left join lateral (select count(*)::int as n, coalesce(sum(z.g), 0)::int as g, coalesce(sum(least(z.a, z.gf - z.g)), 0)::int as a, coalesce(sum(z.iv), 0)::int as iv, coalesce(sum(z.sv), 0)::int as sv
                       from (select least(coalesce((r.d#>>'{st,gf}')::int, 0), 20) as gf, least(coalesce((r.d#>>'{st,g}')::int, 0), coalesce((r.d#>>'{st,gf}')::int, 0), 20) as g, least(coalesce((r.d#>>'{st,a}')::int, 0), 20) as a,
                                    least(coalesce((r.d#>>'{st,iv}')::int, 0), 60) as iv, least(coalesce((r.d#>>'{st,sv}')::int, 0), 60) as sv
                               from public.rewards r where r.user_id = p.user_id and r.id > coalesce((p.pub->>'rw')::bigint, 0) and jsonb_typeof(r.d->'st') = 'object') z) q on true
  where p.pub is not null
    and not exists (select 1 from public.admins a where a.user_id = p.user_id)
  order by x.um desc, p.name
  limit least(greatest(coalesce(p_limit, 300), 1), 500)
$function$;
