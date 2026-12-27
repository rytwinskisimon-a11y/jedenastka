-- Ankieta 'tryby' (WDROŻONE 27 grudnia 2026, migracja `ankieta_tryby`): v = true wystarczy, v = false chce kolejny tryb, txt = propozycja gracza.
-- Wynik: select v, count(*) from public.poll_votes where poll = 'tryby' group by v;
alter table public.poll_votes add column if not exists txt text not null default '';
create or replace function public.poll_state(p_poll text) returns integer language sql stable security definer set search_path to '' as
$$ select case when auth.uid() is null or p_poll is distinct from 'tryby' then -1
    when exists (select 1 from public.admins a where a.user_id = auth.uid()) then 1
    when exists (select 1 from public.poll_votes v where v.poll = p_poll and v.user_id = auth.uid()) then 1
    when exists (select 1 from public.players p where p.user_id = auth.uid() and jsonb_typeof(p.pub->'um') = 'number' and (p.pub->>'um')::numeric >= 200) then 0
    else -1 end $$;
create or replace function public.poll_send(p_poll text, p_v boolean, p_txt text) returns integer language plpgsql security definer set search_path to '' as
$$ declare st integer := public.poll_state(p_poll);
begin
  if p_v is null or st = -1 then return 0; end if;
  if st = 1 then return 2; end if;
  insert into public.poll_votes (poll, user_id, v, txt)
    values (p_poll, auth.uid(), p_v, btrim(left(btrim(regexp_replace(left(coalesce(p_txt, ''), 2000), '[\u0001-\u0008\u000b-\u001f]', '', 'g')), 500))) on conflict do nothing;
  return case when found then 1 else 2 end;
end $$;
create or replace function public.poll_list(p_poll text) returns jsonb language plpgsql stable security definer set search_path to '' as
$$ begin
  if auth.uid() is null or not exists (select 1 from public.admins a where a.user_id = auth.uid()) then return null; end if;
  return jsonb_build_object('t', (select count(*) from public.poll_votes v where v.poll = p_poll and v.v), 'n', (select count(*) from public.poll_votes v where v.poll = p_poll and not v.v),
    'l', (select coalesce(jsonb_agg(jsonb_build_array(z.at, z.name, z.v, z.txt) order by z.at desc), '[]'::jsonb)
            from (select v.at, p.name, v.v, v.txt from public.poll_votes v join public.players p on p.user_id = v.user_id where v.poll = p_poll and v.txt <> '' order by v.at desc limit 200) z));
end $$;
revoke all on function public.poll_state(text), public.poll_send(text, boolean, text), public.poll_list(text) from public, anon;
grant execute on function public.poll_state(text), public.poll_send(text, boolean, text), public.poll_list(text) to authenticated;
drop function if exists public.poll_vote(text, boolean);
