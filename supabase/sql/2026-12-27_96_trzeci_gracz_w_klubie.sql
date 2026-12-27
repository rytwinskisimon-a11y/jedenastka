-- W klubie gra właściciel i dwóch graczy (dotąd jeden). Asystent dalej jest jeden: właściciel wskazuje go po nazwie, a danie roli drugiemu graczowi odbiera ją poprzedniemu.
-- O prośbie o dołączenie dowiaduje się też asystent, bo może ją przyjąć.
do $m$
declare d text;
  a1 text := 'v_max constant int := 1;';
  a2 text := $a$return jsonb_build_object('ok', false, 'err', 'W klubie gra właściciel i jeden gracz. To miejsce jest już zajęte.')$a$;
  a3 text := $a$      select count(*) into v_n from public.club_members where club_id = v_club;$a$;
  a4 text := $a$        from public.clubs c where c.id = v_club and c.owner is not null;$a$;
  b1 text := $a$not exists (select 1 from public.club_members b where b.club_id = c.id)$a$;
begin
  d := pg_get_functiondef('public.player_api'::regproc);
  if position(a1 in d) = 0 or position(a2 in d) = 0 or position(a3 in d) = 0 or position(a4 in d) = 0 then raise exception 'player_api: nie znaleziono miejsca'; end if;
  d := replace(d, a1, 'v_max constant int := 2;');
  d := replace(d, a2, $n$return jsonb_build_object('ok', false, 'err', 'W tym klubie jest już komplet: właściciel i dwóch graczy.')$n$);
  d := replace(d, a3, $n$      -- dwie zgody naraz (właściciel i asystent) nie mogą przekroczyć limitu
      if p_commit and p_op = 'accept' then perform pg_advisory_xact_lock(7314, v_club); end if;
$n$ || a3);
  d := replace(d, a4, a4 || $n$
      insert into public.rewards(user_id, d)
        select cm.user_id, jsonb_build_object('t', format('%s chce dołączyć do klubu. Jako asystent możesz zdecydować: Klub, zakładka Prośby.', v_me), 'k', 'info')
        from public.club_members cm where cm.club_id = v_club and cm.asst;$n$);
  execute d;
  d := pg_get_functiondef('public.club_pick_in'::regproc);
  if position(b1 in d) = 0 then raise exception 'club_pick_in: nie znaleziono miejsca'; end if;
  execute replace(d, b1, '(select count(*) from public.club_members b where b.club_id = c.id) < 2');
end $m$;
create or replace function public.club_asst(p_uid uuid, p_arg jsonb, p_commit boolean)
 returns jsonb language plpgsql set search_path to ''
as $function$
declare c record; m record; v_old record; v_on boolean := p_arg->>'ok' = '1'; v_n text := btrim(coalesce(p_arg->>'name', ''));
begin
  select id, name into c from public.clubs where owner = p_uid;
  if c.id is null then return jsonb_build_object('ok', false, 'err', 'Asystenta wybiera właściciel klubu.'); end if;
  select x.user_id, x.asst, p.name into m from public.club_members x join public.players p on p.user_id = x.user_id
    where x.club_id = c.id and (v_n = '' or p.name = v_n) order by (x.asst is distinct from v_on) desc, x.joined_at limit 1;
  if m.user_id is null then return jsonb_build_object('ok', false, 'err', case when v_n = '' then 'W Twoim klubie nie gra jeszcze żaden inny gracz. Przyjmij go w zakładce Prośby.' else 'Ten gracz nie gra już w Twoim klubie.' end); end if;
  if m.asst = v_on then return jsonb_build_object('ok', false, 'err', case when v_on then format('%s jest już asystentem.', m.name) else format('%s nie jest asystentem.', m.name) end); end if;
  if p_commit then
    -- asystent jest jeden: poprzedni traci rolę i dostaje o tym wiadomość
    if v_on then
      for v_old in update public.club_members set asst = false where club_id = c.id and asst and user_id <> m.user_id returning user_id loop
        insert into public.rewards(user_id, d) values (v_old.user_id, jsonb_build_object('k', 'info', 't', format('Nie jesteś już asystentem w klubie %s. Dalej grasz w jego kadrze.', c.name)));
      end loop;
    end if;
    update public.club_members set asst = v_on where user_id = m.user_id and club_id = c.id;
    insert into public.rewards(user_id, d) values (m.user_id, jsonb_build_object('k', 'info', 't', case when v_on
      then format('Jesteś asystentem w klubie %s. Ustawiasz skład i taktykę, robisz zmiany w trakcie meczu, umawiasz sparingi, rozbudowujesz klub za pieniądze z jego budżetu i decydujesz o prośbach graczy. Wszystko znajdziesz w zakładce Klub.', c.name)
      else format('Nie jesteś już asystentem w klubie %s. Dalej grasz w jego kadrze.', c.name) end));
  end if;
  return jsonb_build_object('ok', true, 'msg', case when v_on then format('%s jest teraz asystentem.', m.name) else format('%s nie jest już asystentem.', m.name) end);
end $function$;
