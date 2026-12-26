-- Klub czołówki przechodzi na gracza ze swoim stadionem i częścią kibiców, tym większą, im wyższy próg um (cały komplet dawałby wpływy z biletów ok. 12 razy większe niż u innych).
-- Dla pozostałych klubów funkcja nic nie zwraca. Wywołuje ją serwer gry tuż przed przejęciem, gdy klub nie ma jeszcze właściciela.
create function public.club_gift(p_id smallint) returns jsonb
language sql stable set search_path to '' as $f$
  select jsonb_build_object('st', least(5, (s.j->>'lv')::int), 'fans', least((s.j->>'fans')::numeric::int,
           case public.club_need(c.factor) when 5000 then 3000 when 3500 then 2500 when 2000 then 2000 else 1500 end))
    from public.clubs c cross join lateral (select public.club_stadium(c.id) as j) s
   where c.id = p_id and c.owner is null and public.club_need(c.factor) > 0
$f$;
revoke all on function public.club_gift(smallint) from public, anon, authenticated;
grant execute on function public.club_gift(smallint) to service_role;
