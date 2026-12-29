-- Puchar Świata: siła kadr liczy się z potencjału (tak jak w klubach), a lista kadry pokazuje też klub gracza.
create function public.nt_pot(p_pub jsonb) returns numeric language sql immutable set search_path to '' as $f$
  select case when jsonb_typeof(p_pub->'pot') = 'number' then (p_pub->>'pot')::numeric when jsonb_typeof(p_pub->'um') = 'number' then (p_pub->>'um')::numeric else 0 end $f$;
revoke all on function public.nt_pot(jsonb) from public, anon, authenticated;
grant execute on function public.nt_pot(jsonb) to service_role;
do $do$
declare s text; n text;
begin
  -- odczyt: dochodzi potencjał i klub
  s := pg_get_functiondef('public.nt_info(uuid)'::regprocedure);
  n := replace(s, 'public.nt_um(p.pub) as um from sq join public.players p on p.user_id = sq.user_id)',
    'public.nt_um(p.pub) as um, public.nt_pot(p.pub) as pot, (select k.name from public.clubs k where k.owner = p.user_id union all select k.name from public.club_members m join public.clubs k on k.id = m.club_id where m.user_id = p.user_id limit 1) as klub from sq join public.players p on p.user_id = sq.user_id)');
  n := replace(n, 'jsonb_build_array(f.cc, f.name, f.pos, f.um) order by f.um desc', 'jsonb_build_array(f.cc, f.name, f.pos, f.um, f.pot, f.klub) order by f.pot desc');
  if n not like '%f.pot, f.klub%' or n not like '%as klub from sq%' then raise exception 'nt_info: nie znaleziono miejsca'; end if;
  execute n;
  -- losowanie: siłę kadr wyrównuje potencjał
  s := pg_get_functiondef('public.nt_draw(uuid,jsonb,boolean)'::regprocedure);
  n := replace(s, 'coalesce(sum(public.nt_um(p.pub)), 0) as um', 'coalesce(sum(public.nt_pot(p.pub)), 0) as um');
  n := replace(n, 'within group (order by public.nt_um(p.pub)) into v_med', 'within group (order by public.nt_pot(p.pub)) into v_med');
  n := replace(n, 'case when v_um >= v_med', 'case when (select public.nt_pot(z.pub) from public.players z where z.user_id = p_uid) >= v_med');
  if (length(n) - length(replace(n, 'nt_pot', ''))) / 6 <> 3 then raise exception 'nt_draw: nie znaleziono miejsca'; end if;
  execute n;
end $do$;

-- Gospodarz: Polska (grupa A, mecz otwarcia). Kolejka 1 i 2: każdy mecz ma swój termin; ostatnia kolejka: oba mecze grupy naraz. Godziny omijają ligę (12:00-15:45 i 18:00-21:45).
alter table public.nt_cfg add column host text not null default 'PL';
alter table public.nt_matches add column city text;
update public.nt_teams set grp = case grp when 'A' then 'B' else 'A' end where grp in ('A', 'B');
update public.nt_matches set grp = case grp when 'A' then 'B' else 'A' end where grp in ('A', 'B');
with g as (select id, rnd, grp, row_number() over (partition by rnd, grp order by id) as k from public.nt_matches where st = 'g')
update public.nt_matches m set
  kickoff = ((date '2027-01-14' + (g.rnd - 1) * 2 + case when g.grp in ('C', 'D') then 1 else 0 end)
    + case when g.rnd = 3 then case when g.grp in ('A', 'C') then time '17:30' else time '22:00' end
           when g.grp in ('A', 'C') then case when g.k = 1 then time '17:00' else time '17:30' end
           else case when g.k = 1 then time '22:00' else time '22:30' end end) at time zone 'Europe/Warsaw'
from g where g.id = m.id;
update public.nt_matches set kickoff = (case id when 25 then timestamp '2027-01-20 17:30' when 26 then timestamp '2027-01-20 22:00' when 27 then timestamp '2027-01-21 17:30' when 28 then timestamp '2027-01-21 22:00'
  when 29 then timestamp '2027-01-22 17:30' when 30 then timestamp '2027-01-22 22:00' else timestamp '2027-01-24 17:30' end) at time zone 'Europe/Warsaw' where st = 'k';
with o as (select id, row_number() over (order by kickoff, grp, id) as n from public.nt_matches)
update public.nt_matches m set city = case when m.id = 31 then 'Warszawa' else (array['Warszawa', 'Kraków', 'Gdańsk', 'Poznań', 'Wrocław', 'Chorzów', 'Łódź', 'Lublin'])[1 + (o.n - 1) % 8] end from o where o.id = m.id;
do $do$
declare s text := pg_get_functiondef('public.nt_info(uuid)'::regprocedure); n text;
begin
  n := replace(s, 'm.hl, m.al) order by m.id)', 'm.hl, m.al, m.city) order by m.kickoff, m.grp, m.id)');
  n := replace(n, '''pre'', not v_open)', '''pre'', not v_open, ''host'', (select c.host from public.nt_cfg c))');
  if n not like '%m.city%' or n not like '%c.host%' then raise exception 'nt_info: nie znaleziono miejsca'; end if;
  execute n;
end $do$;
