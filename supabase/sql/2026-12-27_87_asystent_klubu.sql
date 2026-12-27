-- Asystent klubu: rolę daje właściciel drugiemu graczowi w klubie. Co wolno, sprawdza baza (club_lead, asst_owner).
alter table public.club_members add column if not exists asst boolean not null default false;
create or replace function public.club_lead(p_uid uuid) returns smallint language sql stable set search_path to '' as $f$
  select z.id from (select k.id, 0 as o from public.clubs k where k.owner = p_uid
    union all select m.club_id, 1 from public.club_members m join public.clubs k on k.id = m.club_id where m.user_id = p_uid and m.asst and k.owner is not null) z order by z.o limit 1
$f$;
create or replace function public.asst_owner(p_uid uuid) returns uuid language sql stable set search_path to '' as $f$
  select k.owner from public.club_members m join public.clubs k on k.id = m.club_id where m.user_id = p_uid and m.asst and k.owner is not null and k.owner <> p_uid limit 1
$f$;
revoke all on function public.club_lead(uuid), public.asst_owner(uuid) from public, anon, authenticated;
grant execute on function public.club_lead(uuid), public.asst_owner(uuid) to service_role;
create or replace function public.club_asst(p_uid uuid, p_arg jsonb, p_commit boolean) returns jsonb language plpgsql set search_path to '' as $f$
declare c record; m record; v_on boolean := p_arg->>'ok' = '1';
begin
  select id, name into c from public.clubs where owner = p_uid;
  if c.id is null then return jsonb_build_object('ok', false, 'err', 'Asystenta wybiera właściciel klubu.'); end if;
  select x.user_id, x.asst, p.name into m from public.club_members x join public.players p on p.user_id = x.user_id where x.club_id = c.id order by x.joined_at limit 1;
  if m.user_id is null then return jsonb_build_object('ok', false, 'err', 'W Twoim klubie nie gra jeszcze drugi gracz. Przyjmij go w zakładce Prośby.'); end if;
  if m.asst = v_on then return jsonb_build_object('ok', false, 'err', case when v_on then format('%s jest już asystentem.', m.name) else format('%s nie jest asystentem.', m.name) end); end if;
  if p_commit then
    update public.club_members set asst = v_on where user_id = m.user_id and club_id = c.id;
    insert into public.rewards(user_id, d) values (m.user_id, jsonb_build_object('k', 'info', 't', case when v_on
      then format('Jesteś asystentem w klubie %s. Ustawiasz skład i taktykę, robisz zmiany w trakcie meczu i umawiasz sparingi. Wszystko znajdziesz w zakładce Klub.', c.name)
      else format('Nie jesteś już asystentem w klubie %s. Dalej grasz w jego kadrze.', c.name) end));
  end if;
  return jsonb_build_object('ok', true, 'msg', case when v_on then format('%s jest teraz asystentem.', m.name) else format('%s nie jest już asystentem.', m.name) end);
end $f$;
revoke all on function public.club_asst(uuid, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.club_asst(uuid, jsonb, boolean) to service_role;
create or replace function public.club_asst_reset() returns trigger language plpgsql set search_path to '' as $f$
begin
  update public.club_members set asst = false where club_id = new.id and asst;
  return null;
end $f$;
create trigger clubs_asst_reset after update of owner on public.clubs for each row when (new.owner is distinct from old.owner) execute function public.club_asst_reset();
do $m$ declare d text; r record; n int;
begin
  for r in select * from (values
    ('public.player_api(uuid,text,jsonb,boolean)', E'  if p_op in (''mkinfo'', ''mkbuy'', ''mksell'') then', E'  if p_op = ''asst'' then return public.club_asst(p_uid, p_arg, p_commit); end if;\n  if p_op in (''mkinfo'', ''mkbuy'', ''mksell'') then'),
    ('public.player_api_solo_in(uuid,text,jsonb,boolean)', 'select id, lg into c from public.clubs where owner = p_uid;', 'select k.id, k.lg, k.owner as oid into c from public.clubs k where k.id = public.club_lead(p_uid);'),
    ('public.player_api_solo_in(uuid,text,jsonb,boolean)', 'into tx from public.players p where p.user_id = p_uid;', 'into tx from public.players p where p.user_id = c.oid;'),
    ('public.player_api_solo_in(uuid,text,jsonb,boolean)', '(p.user_id = p_uid or exists(', '(p.user_id = c.oid or exists('),
    ('public.player_api_solo_in(uuid,text,jsonb,boolean)', 'Zmiany w meczu robi właściciel klubu.', 'Zmiany w meczu robi właściciel klubu albo jego asystent.'),
    ('public.spar_api(uuid,text,jsonb,boolean)', '(k.owner = p_uid) as own', '(k.id = public.club_lead(p_uid)) as own'),
    ('public.spar_api(uuid,text,jsonb,boolean)', 'Sparingi umawia właściciel klubu.', 'Sparingi umawia właściciel klubu albo jego asystent.'),
    ('public.league_info(text)', '''r'', ''m'') as x from', '''r'', ''m'', ''a'', cm.asst) as x from'),
    ('public.player_api_ko(uuid,text,jsonb,boolean)', '''leave'', x.leave_at is not null,', '''leave'', x.leave_at is not null, ''as'', x.asst,')) v(f, a, b) loop
    d := pg_get_functiondef(r.f::regprocedure); n := (length(d) - length(replace(d, r.a, ''))) / length(r.a);
    if n <> 1 and not (r.f like '%league_info%' and n = 0) then raise exception '% : % razy %', r.f, n, r.a; end if;
    if n = 0 then r.a := '''r'', ''m'') from public.club_members cm'; r.b := '''r'', ''m'', ''a'', cm.asst) from public.club_members cm'; n := (length(d) - length(replace(d, r.a, ''))) / length(r.a); if n <> 1 then raise exception 'liga %', n; end if; end if;
    execute replace(d, r.a, r.b);
  end loop;
end $m$;

do $m$ declare d text := pg_get_functiondef('public.spar_api(uuid,text,jsonb,boolean)'::regprocedure); a text := '(k.id = public.club_lead(p_uid)) as own';
begin
  if (length(d) - length(replace(d, a, ''))) <> length(a) then raise exception 'spar'; end if;
  execute replace(d, a, 'coalesce(k.id = public.club_lead(p_uid), false) as own');
end $m$;
