-- Konto gracza: samodzielne usunięcie konta i pobranie własnych danych. Administrator: lista kont rosnących szybciej, niż pozwala gra.
-- Porządki: wpisy na czacie znikają po 30 dniach, wiadomości prywatne po 180 dniach, historia wyciszeń po 12 miesiącach od końca kary.
-- Wiadomości prywatne dostają ten sam filtr co czat: bez linków, wulgaryzmy zamieniane na gwiazdki.

-- najwyższa liczba um, jaką da się uczciwie mieć po tylu dniach gry (z zapasem ponad symulację gracza grającego na maksimum)
create or replace function public.max_um(p_days numeric)
 returns numeric language plpgsql immutable set search_path to '' as $function$
declare d numeric[] := array[1, 3, 7, 14, 21, 30, 45, 60, 90, 120, 150, 180];
  s numeric[] := array[2900, 7100, 15800, 34000, 55000, 86000, 149000, 223000, 409000, 638000, 913000, 1227000];
  x numeric := greatest(0, coalesce(p_days, 0)); i int;
begin
  if x <= 1 then return 700 + 2200 * x; end if;
  if x >= 180 then return round(s[12] * power(x / 180, 1.7)); end if;
  for i in 1..11 loop
    if x <= d[i + 1] then return round(s[i] * power(x / d[i], ln(s[i + 1] / s[i]) / ln(d[i + 1] / d[i]))); end if;
  end loop;
  return s[12];
end $function$;

create or replace function public.player_api_acc(p_uid uuid, p_op text, p_arg jsonb, p_commit boolean)
 returns jsonb language plpgsql security definer set search_path to '' as $function$
declare me record;
begin
  select p.pid, p.name, p.created_at into me from public.players p where p.user_id = p_uid;
  if me.pid is null then return jsonb_build_object('ok', false, 'err', 'Najpierw stwórz piłkarza.'); end if;

  if p_op = 'delacc' then
    if exists(select 1 from public.admins ad where ad.user_id = p_uid) then return jsonb_build_object('ok', false, 'err', 'Konta administratora nie da się usunąć z gry.'); end if;
    if lower(btrim(coalesce(p_arg->>'name', ''))) <> lower(me.name) then return jsonb_build_object('ok', false, 'err', 'Wpisz dokładnie nazwę swojego piłkarza, żeby potwierdzić usunięcie konta.'); end if;
    if not p_commit then return jsonb_build_object('ok', true); end if;
    perform public.league_leave(p_uid);
    delete from public.club_members where user_id = p_uid;
    delete from public.club_apps where user_id = p_uid;
    delete from public.owner_pay where user_id = p_uid;
    delete from public.rewards where user_id = p_uid or d->>'fid' = p_uid::text;
    delete from public.chat where pid = me.pid;
    delete from public.chat_mutes where user_id = p_uid;
    delete from public.msg_blocks where user_id = p_uid or blocked = p_uid;
    delete from public.players where user_id = p_uid;
    delete from auth.users where id = p_uid;
    return jsonb_build_object('ok', true, 'msg', 'Konto zostało usunięte.', 'data', jsonb_build_object('gone', true));

  elsif p_op = 'mydata' then
    if not p_commit then return jsonb_build_object('ok', true); end if;
    return jsonb_build_object('ok', true, 'data', jsonb_build_object('mydata', jsonb_build_object(
      'wygenerowano', to_char(now() at time zone 'Europe/Warsaw', 'YYYY-MM-DD HH24:MI'),
      'konto', (select jsonb_build_object('email', u.email, 'zalozone', u.created_at, 'ostatnie_logowanie', u.last_sign_in_at, 'dane_z_rejestracji', u.raw_user_meta_data) from auth.users u where u.id = p_uid),
      'pilkarz', (select jsonb_build_object('numer', p.pid, 'nazwa', p.name, 'utworzony', p.created_at, 'ostatnia_zmiana', p.updated_at, 'wizytowka_publiczna', p.pub - 'u', 'stan_gry', p.state) from public.players p where p.user_id = p_uid),
      'klub_wlasny', (select jsonb_build_object('nazwa', k.name, 'liga', k.lg, 'opis', k.descr, 'herb', k.crest is not null) from public.clubs k where k.owner = p_uid),
      'klub_czlonkostwo', (select jsonb_build_object('klub', k.name, 'od', cm.joined_at) from public.club_members cm join public.clubs k on k.id = cm.club_id where cm.user_id = p_uid limit 1),
      'czat', (select coalesce(jsonb_agg(jsonb_build_object('kiedy', c.at, 'tresc', c.body) order by c.id), '[]'::jsonb) from public.chat c where c.pid = me.pid),
      'wiadomosci_odebrane', (select coalesce(jsonb_agg(jsonb_build_object('kiedy', r.at, 'od', r.d->>'from', 'tresc', r.d->>'t') order by r.id), '[]'::jsonb) from public.rewards r where r.user_id = p_uid and r.d->>'k' = 'msg'),
      'wiadomosci_wyslane', (select coalesce(jsonb_agg(jsonb_build_object('kiedy', r.at, 'do', (select p2.name from public.players p2 where p2.user_id = r.user_id), 'tresc', r.d->>'t') order by r.id), '[]'::jsonb) from public.rewards r where r.d->>'k' = 'msg' and r.d->>'fid' = p_uid::text),
      'zablokowani_gracze', (select coalesce(jsonb_agg(p3.name), '[]'::jsonb) from public.msg_blocks b join public.players p3 on p3.user_id = b.blocked where b.user_id = p_uid),
      'wyciszenie_na_czacie_do', (select m.until from public.chat_mutes m where m.user_id = p_uid))));

  elsif p_op = 'admsus' then
    if not exists(select 1 from public.admins ad where ad.user_id = p_uid) then return jsonb_build_object('ok', false, 'err', 'To może zrobić tylko administrator.'); end if;
    if not p_commit then return jsonb_build_object('ok', true); end if;
    return jsonb_build_object('ok', true, 'data', jsonb_build_object('sus', (
      select coalesce(jsonb_agg(jsonb_build_array(z.pid, z.name, z.um, round(z.age, 1), z.lim, round(z.um / greatest(1, z.lim), 2)) order by z.um / greatest(1, z.lim) desc), '[]'::jsonb)
        from (select p.pid, p.name, coalesce(case when jsonb_typeof(p.pub->'um') = 'number' then (p.pub->>'um')::numeric end, 0) as um,
                     (extract(epoch from now() - p.created_at) / 86400.0)::numeric as age,
                     public.max_um((extract(epoch from now() - p.created_at) / 86400.0)::numeric) as lim
                from public.players p order by 3 desc limit 300) z
       where z.um / greatest(1, z.lim) >= 0.6)));
  end if;
  return jsonb_build_object('ok', false, 'err', 'Nieprawidłowe żądanie.');
end $function$;

-- porządki raz na dobę
create or replace function public.retention_tick()
 returns jsonb language plpgsql set search_path to '' as $function$
declare a int; b int; c int; e int;
begin
  delete from public.chat where at < now() - interval '30 days'; get diagnostics a = row_count;
  delete from public.rewards where d->>'k' = 'msg' and at < now() - interval '180 days'; get diagnostics b = row_count;
  delete from public.chat_mutes where until < now() - interval '12 months'; get diagnostics c = row_count;
  delete from public.spar_invites where at < now() - interval '30 days'; get diagnostics e = row_count;
  return jsonb_build_object('czat', a, 'wiadomosci', b, 'wyciszenia', c, 'zaproszenia', e);
end $function$;

do $cron$
begin
  if to_regnamespace('cron') is not null then
    perform cron.schedule('retention-daily', '17 3 * * *', 'select public.retention_tick()');
  end if;
end $cron$;

-- player_api: nowe akcje konta, a wiadomości prywatne z filtrem linków i wulgaryzmów
do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.player_api(uuid,text,jsonb,boolean)'::regprocedure);
  if position('player_api_acc' in d) = 0 then
    n := replace(d, $a$  if p_op = 'clubrank' then$a$, $b$  if p_op in ('delacc', 'mydata', 'admsus') then return public.player_api_acc(p_uid, p_op, p_arg, p_commit); end if;
  if p_op = 'clubrank' then$b$);
    if n = d then raise exception 'player_api: brak wejścia do akcji konta'; end if;
    execute n;
  end if;
  if to_regprocedure('public.player_api_msg(uuid,text,jsonb,boolean)') is not null then
    d := pg_get_functiondef('public.player_api_msg(uuid,text,jsonb,boolean)'::regprocedure);
    if position('Linki są w wiadomościach wyłączone' in d) = 0 then
      n := replace(d, $a$  if length(v_txt) > 300 then return jsonb_build_object('ok', false, 'err', 'Wiadomość może mieć najwyżej 300 znaków.'); end if;$a$,
        $b$  if length(v_txt) > 300 then return jsonb_build_object('ok', false, 'err', 'Wiadomość może mieć najwyżej 300 znaków.'); end if;
  if v_txt ~* '(https?://|www\.|[a-z0-9-]{2,}\.(pl|com|net|org|eu|io|gg|ru|xyz|info|online|site)(/|[[:space:]]|$))' then return jsonb_build_object('ok', false, 'err', 'Linki są w wiadomościach wyłączone.'); end if;
  v_txt := regexp_replace(v_txt, '[[:alpha:]]*(kurw|chuj|huj|jeb|pierd|pizd|fuck|cwel|skurw)[[:alpha:]]*', '***', 'gi');$b$);
      if n = d then raise exception 'player_api_msg: brak miejsca na filtr'; end if;
      execute n;
    end if;
  end if;
  if to_regprocedure('public.player_api_chat(uuid,text,jsonb,boolean)') is not null then
    d := pg_get_functiondef('public.player_api_chat(uuid,text,jsonb,boolean)'::regprocedure);
    if position('(pl|com|net|org|eu|io|gg|ru|xyz|info|online|site)' in d) = 0 then
      n := replace(d, $a$    if v_txt ~* '(https?://|www\.)' then return$a$, $b$    if v_txt ~* '(https?://|www\.|[a-z0-9-]{2,}\.(pl|com|net|org|eu|io|gg|ru|xyz|info|online|site)(/|[[:space:]]|$))' then return$b$);
      if n = d then raise exception 'player_api_chat: brak filtra linków'; end if;
      execute n;
    end if;
  end if;
end $patch$;

revoke all on function public.player_api_acc(uuid, text, jsonb, boolean), public.retention_tick(), public.max_um(numeric) from public, anon, authenticated;
grant execute on function public.player_api_acc(uuid, text, jsonb, boolean), public.retention_tick(), public.max_um(numeric) to service_role;
