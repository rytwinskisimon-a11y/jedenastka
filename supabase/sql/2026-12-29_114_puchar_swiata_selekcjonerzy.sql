-- Puchar Świata: zaplanowani selekcjonerzy. Pierwsza szesnastka rankingu z 29 grudnia dostaje kraje na stałe (nt_teams.plan), podgląd i start korzystają z tej samej listy.
-- Gdy ktoś z planu nie gra od 4 dni, przy starcie jego miejsce zajmuje następny z rankingu.
alter table public.nt_teams add column plan uuid unique references public.players(user_id) on delete set null;
with rk as (select p.user_id, row_number() over (order by public.nt_um(p.pub) desc, p.name) as n from public.players p
         where p.pub is not null and public.nt_um(p.pub) >= 100 and p.updated_at > now() - interval '4 days' and not exists (select 1 from public.admins a where a.user_id = p.user_id)),
tm as (select t.cc, row_number() over (order by md5(t.cc)) as n from public.nt_teams t)
update public.nt_teams t set plan = rk.user_id from rk join tm on tm.n = rk.n
  where t.cc = case tm.cc when 'FR' then 'JP' when 'JP' then 'FR' else tm.cc end; -- decyzja właściciela: Francja i Japonia zamienione
do $do$
declare s text := pg_get_functiondef('public.nt_info(uuid)'::regprocedure); n text; i int; j int;
begin
  i := position('  tm as (select t.cc, row_number()' in s); j := position('  sq as (select * from real_q' in s);
  if i = 0 or j < i then raise exception 'nt_info: nie znaleziono miejsca'; end if;
  n := left(s, i - 1) || '  co as (select t.plan as user_id, t.cc, row_number() over (order by coalesce(rk.um, 0), t.cc) - 1 as k from public.nt_teams t left join rk on rk.user_id = t.plan),
  re as (select rk.user_id, (row_number() over (order by rk.pos, rk.um desc) - 1) % 16 as k from rk where not exists (select 1 from public.nt_teams z where z.plan = rk.user_id)),
' || substr(s, j);
  n := replace(n, 'from co union all', 'from co where not v_open and co.user_id is not null union all');
  if n not like '%where not v_open and co.user_id%' then raise exception 'nt_info: selekcjonerzy'; end if;
  execute n;
end $do$;
create or replace function public.nt_start() returns int language plpgsql set search_path to '' as $f$
declare x record;
begin
  perform pg_advisory_xact_lock(7331, 1);
  if (select open from public.nt_cfg) then return 0; end if;
  update public.nt_teams set coach = null where coach is not null; delete from public.nt_squad where true;
  update public.players set state = state - 'nat', pub = pub - 'nat', rev = rev + 1 where state ? 'nat';
  for x in with ok as (select p.user_id, row_number() over (order by public.nt_um(p.pub) desc, p.name) as r from public.players p where p.updated_at > now() - interval '4 days' and public.nt_um(p.pub) >= 100
         and p.state->>'pos' is not null and not exists (select 1 from public.admins z where z.user_id = p.user_id)),
      a as (select t.cc, t.name, t.plan as user_id from public.nt_teams t join ok on ok.user_id = t.plan),
      b as (select t.cc, t.name, row_number() over (order by random()) as n from public.nt_teams t where not exists (select 1 from a where a.cc = t.cc)),
      c as (select ok.user_id, row_number() over (order by ok.r) as n from ok where not exists (select 1 from a where a.user_id = ok.user_id))
      select a.user_id, a.cc, a.name from a union all select c.user_id, b.cc, b.name from b join c on c.n = b.n loop
    perform public.nt_put(x.user_id, x.cc);
    update public.nt_teams set coach = x.user_id where cc = x.cc;
    insert into public.rewards(user_id, d) values (x.user_id, jsonb_build_object('k', 'info', 't', format('Jesteś w najlepszej szesnastce rankingu i zostajesz selekcjonerem kadry: %s. Szczegóły w Rozgrywkach, w zakładce Puchar Świata.', x.name)));
  end loop;
  update public.nt_cfg set open = true where id;
  return public.nt_tick();
end $f$;
