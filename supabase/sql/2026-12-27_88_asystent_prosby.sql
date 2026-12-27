-- Asystent decyduje też o prośbach graczy: przyjmuje, odrzuca i zwalnia. Właściciel dostaje o tym powiadomienie.
do $m$ declare d text; a text; b text; f regprocedure;
begin
  -- 1. przyjmowanie, odrzucanie i zwalnianie: także asystent
  f := 'public.player_api_base(uuid,text,jsonb,boolean)'::regprocedure; d := pg_get_functiondef(f);
  a := $a$  if c.id is null then return jsonb_build_object('ok', false, e, 'To może zrobić tylko właściciel klubu.'); end if;$a$;
  b := $b$  if c.id is null and p_op in ('accept', 'reject', 'kick') then select * into c from public.clubs where id = public.club_lead(p_uid); end if;
$b$ || a;
  if (length(d) - length(replace(d, a, ''))) <> length(a) then raise exception 'base1'; end if; d := replace(d, a, b);
  a := $a$    if p_op = 'reject' then
$a$;
  b := $b$    if p_op = 'kick' and v_t = p_uid then return jsonb_build_object('ok', false, e, 'Siebie nie zwolnisz. Z klubu odejdziesz w zakładce Klub.'); end if;
    -- właściciel dowiaduje się, kogo asystent przyjął, odrzucił albo zwolnił
    if p_commit and c.owner <> p_uid and (p_op <> 'accept' or not exists(select 1 from public.clubs where owner = v_t) and not exists(select 1 from public.club_members where user_id = v_t)) then
      insert into public.rewards(user_id, d) values (c.owner, jsonb_build_object('k', 'info', 't', format(case p_op when 'accept' then 'Asystent %s przyjął do klubu gracza %s.' when 'kick' then 'Asystent %s zwolnił gracza %s.' else 'Asystent %s odrzucił prośbę gracza %s.' end, me.name, v_tn)));
    end if;
$b$ || a;
  if (length(d) - length(replace(d, a, ''))) <> length(a) then raise exception 'base2'; end if; execute replace(d, a, b);
  -- 2. limit miejsc liczony dla klubu, który gracz prowadzi
  f := 'public.player_api(uuid,text,jsonb,boolean)'::regprocedure; d := pg_get_functiondef(f);
  a := 'else select id into v_club from public.clubs where owner = p_uid; end if;';
  if (length(d) - length(replace(d, a, ''))) <> length(a) then raise exception 'api'; end if;
  execute replace(d, a, 'else v_club := public.club_lead(p_uid); end if;');
  -- 3. wiadomość dla przyjętego gracza
  f := 'public.player_api_ko(uuid,text,jsonb,boolean)'::regprocedure; d := pg_get_functiondef(f);
  a := $a$elsif p_op = 'accept' and p_commit then
    select * into c from public.clubs where owner = p_uid;$a$;
  if (length(d) - length(replace(d, a, ''))) <> length(a) then raise exception 'ko'; end if;
  execute replace(d, a, $b$elsif p_op = 'accept' and p_commit then
    select * into c from public.clubs where id = public.club_lead(p_uid);$b$);
  -- 4. treść wiadomości o nadaniu roli
  f := 'public.club_asst(uuid,jsonb,boolean)'::regprocedure; d := pg_get_functiondef(f);
  a := 'robisz zmiany w trakcie meczu i umawiasz sparingi.';
  if (length(d) - length(replace(d, a, ''))) <> length(a) then raise exception 'asst'; end if;
  execute replace(d, a, 'robisz zmiany w trakcie meczu, umawiasz sparingi i decydujesz o prośbach graczy.');
end $m$;
