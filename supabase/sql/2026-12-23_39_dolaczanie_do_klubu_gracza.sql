-- Dołączanie do klubu innego gracza: prośba gracza, zgoda właściciela, na start właściciel i jeden gracz.
-- Mechanika podań i członkostwa była w bazie od początku, wyłączała ją tylko blokada na górze player_api.
-- Kontrakty z pensją (offer, sign) i powiększanie kadry (expand) zostają wyłączone.
create or replace function public.player_api(p_uid uuid, p_op text, p_arg jsonb, p_commit boolean)
 returns jsonb
 language plpgsql
 set search_path to ''
as $function$
declare r jsonb; v_club smallint; v_n int; v_me text; v_max constant int := 1;
begin
  if p_op in ('offer', 'sign', 'expand') then
    return jsonb_build_object('ok', false, 'err', 'Kontrakty z pensją są na razie wyłączone.');
  end if;
  if p_op in ('apply', 'accept') then
    if p_op = 'apply' then v_club := case when (p_arg->>'club') ~ '^[0-9]{1,4}$' then (p_arg->>'club')::smallint end;
    else select id into v_club from public.clubs where owner = p_uid; end if;
    if v_club is not null then
      select count(*) into v_n from public.club_members where club_id = v_club;
      if v_n >= v_max then return jsonb_build_object('ok', false, 'err', 'W klubie gra właściciel i jeden gracz. To miejsce jest już zajęte.'); end if;
    end if;
    r := public.player_api_solo_in(p_uid, p_op, p_arg, p_commit);
    if p_op = 'apply' and p_commit and coalesce((r->>'ok')::boolean, false) then
      select name into v_me from public.players where user_id = p_uid;
      insert into public.rewards(user_id, d)
        select c.owner, jsonb_build_object('t', format('%s chce dołączyć do Twojego klubu. Prośba czeka w profilu klubu, w zakładce Kadra.', v_me), 'k', 'info')
        from public.clubs c where c.id = v_club and c.owner is not null;
    end if;
    return r;
  end if;
  if p_op in ('mkinfo', 'mkbuy', 'mksell') then return public.market_api(p_uid, p_op, p_arg, p_commit); end if;
  if p_op = 'clubrank' and p_commit then
    select c.v into r from public.api_cache c where c.k = 'clubrank' and c.at > now() - interval '180 seconds';
    if r is not null then return r; end if;
    r := public.player_api_solo_in(p_uid, p_op, p_arg, p_commit);
    if coalesce((r->>'ok')::boolean, false) then
      insert into public.api_cache as c (k, v, at) values ('clubrank', r, now()) on conflict (k) do update set v = excluded.v, at = excluded.at;
    end if;
    return r;
  end if;
  return public.player_api_solo_in(p_uid, p_op, p_arg, p_commit);
end $function$;

-- Komunikaty bez wzmianek o kontraktach
do $mig$
declare d text;
begin
  d := pg_get_functiondef('public.player_api_ko(uuid,text,jsonb,boolean)'::regprocedure);
  if position('Właściciel może teraz wysłać Ci ofertę kontraktu z pensją.' in d) = 0 then raise exception 'brak tekstu w player_api_ko'; end if;
  d := replace(d, 'Jesteś w kadrze klubu %s. Właściciel może teraz wysłać Ci ofertę kontraktu z pensją.', 'Grasz teraz w klubie %s. Skład na mecze ustala właściciel.');
  execute d;
  d := pg_get_functiondef('public.player_api_mid(uuid,text,jsonb,boolean)'::regprocedure);
  if position('Nie masz kontraktu, więc odejście trwa 3 godziny. Potem sam wypadniesz z kadry.' in d) = 0 then raise exception 'brak tekstu w player_api_mid'; end if;
  d := replace(d, 'Nie masz kontraktu, więc odejście trwa 3 godziny. Potem sam wypadniesz z kadry.', 'Odejście trwa 3 godziny. Potem sam wypadniesz z kadry.');
  execute d;
end $mig$;
