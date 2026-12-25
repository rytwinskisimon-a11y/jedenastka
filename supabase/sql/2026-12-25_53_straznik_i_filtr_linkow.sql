-- 1. Linki w czacie i wiadomościach: jedna funkcja dla wszystkich miejsc, wyłapuje też zapisy ze spacją i słowem „kropka”
create or replace function public.has_link(p text) returns boolean language sql immutable set search_path to '' as $f$
  with a as (select regexp_replace(lower(coalesce(p, '')), '\s*[\[\(\{]?\s*\m(kropka|dot)\M\s*[\]\)\}]?\s*', '.', 'g') as t),
  b as (select regexp_replace(t, '([a-z0-9])\s+\.\s*(pl|com|net|org|eu|gg|io)(?![a-z0-9])', '\1.\2', 'g') as t from a)
  select t ~ '(https?:|www\s*\.|://)' or t ~ '[a-z0-9-]{2,}\.(pl|com|net|org|eu|io|gg|ru|xyz|info|online|site|me|tv|app|dev|link|shop|store|top|cc|click|bet|ly|gl|be)(/|\s|[[:punct:]]|$)'
      or t ~ '\m(discord|dsc)\s*\.?\s*gg\M' or t ~ '\mt\s*\.\s*me\s*/' from b
$f$;
revoke all on function public.has_link(text) from public, anon, authenticated;
grant execute on function public.has_link(text) to service_role;
-- 2. Dziennik strażnika i powiadomienia dla administratora (najwyżej jedno danego rodzaju na 6 godzin)
create table if not exists public.guard_log (id bigint generated always as identity primary key, kind text not null, key text not null default '', n int not null default 1, t text not null, at timestamptz not null default now());
alter table public.guard_log enable row level security;
revoke all on public.guard_log from anon, authenticated; grant select, insert, update, delete on public.guard_log to service_role;
create index if not exists guard_log_kind on public.guard_log (kind, key, at desc);
create or replace function public.guard_note(p_kind text, p_key text, p_t text) returns boolean language plpgsql set search_path to '' as $f$
begin
  if exists(select 1 from public.guard_log g where g.kind = p_kind and g.key = coalesce(p_key, '') and g.at > now() - interval '6 hours') then
    update public.guard_log set n = n + 1 where id = (select id from public.guard_log g where g.kind = p_kind and g.key = coalesce(p_key, '') order by g.at desc limit 1); return false; end if;
  insert into public.guard_log(kind, key, t) values (left(p_kind, 20), left(coalesce(p_key, ''), 60), left(p_t, 300));
  insert into public.rewards(user_id, d) select a.user_id, jsonb_build_object('k', 'info', 't', left('Ochrona gry: ' || p_t, 300)) from public.admins a join public.players p on p.user_id = a.user_id;
  return true;
end $f$;
-- zgłoszenie z serwera gry: konto zalewa serwer zapytaniami
create or replace function public.guard_flood(p_uid uuid) returns void language plpgsql set search_path to '' as $f$
declare r record;
begin
  select pid, name into r from public.players where user_id = p_uid;
  perform public.guard_note('zalew', coalesce(r.pid::text, 'bez piłkarza'), 'gracz ' || coalesce(r.name || ' (ID ' || r.pid || ')', 'bez piłkarza') || ' wysyłał zapytania bez przerwy, jak skrypt. Serwer odciął go na 10 minut.');
end $f$;
create or replace function public.guard_tick() returns int language plpgsql set search_path to '' as $f$
declare c int; k int := 0; r record;
begin
  select count(*) into c from public.players where created_at > now() - interval '1 hour';
  if c >= 40 and public.guard_note('konta', '', 'w ostatniej godzinie powstało ' || c || ' nowych kont. Jeśli nie ma teraz reklamy, mogą to być boty.') then k := k + 1; end if;
  for r in select p.pid, p.name, z.w from public.players p cross join lateral (select (p.pub->>'um')::numeric / greatest(1, public.max_um((extract(epoch from now() - p.created_at) / 86400.0)::numeric)) as w) z
            where jsonb_typeof(p.pub->'um') = 'number' and z.w >= 1.05 and not exists(select 1 from public.admins a where a.user_id = p.user_id) limit 20 loop
    if public.guard_note('um', r.pid::text || ':' || to_char(now(), 'IYYYIW'), 'gracz ' || r.name || ' (ID ' || r.pid || ') ma więcej um, niż da się uczciwie zdobyć w tym czasie. Sprawdź listę w Czacie.') then k := k + 1; end if;
  end loop;
  select count(*) into c from cron.job_run_details where status = 'failed' and start_time > now() - interval '30 minutes';
  if c >= 5 and public.guard_note('zadania', '', 'zadania w tle zgłosiły ' || c || ' błędów w pół godziny.') then k := k + 1; end if;
  select count(*) into c from public.league_matches where hg is null and home is not null and away is not null and kickoff < now() - interval '30 minutes';
  if c > 0 and public.guard_note('liga', '', c || ' meczów ligi nie ma wyniku, choć powinny być zakończone.') then k := k + 1; end if;
  select count(*) into c from public.chat where at > now() - interval '10 minutes';
  if c >= 120 and public.guard_note('czat', '', 'na czacie pojawiło się ' || c || ' wiadomości w 10 minut.') then k := k + 1; end if;
  for r in select max(name) as name, pid, sum(rep) as s from public.chat where at > now() - interval '24 hours' and not hidden group by pid having sum(rep) >= 5 limit 10 loop
    if public.guard_note('zgloszenia', r.pid::text, 'wpisy gracza ' || r.name || ' (ID ' || r.pid || ') zgłoszono na czacie ' || r.s || ' razy.') then k := k + 1; end if;
  end loop;
  delete from public.guard_log where at < now() - interval '60 days';
  return k;
end $f$;
revoke all on function public.guard_note(text, text, text) from public, anon, authenticated; revoke all on function public.guard_flood(uuid) from public, anon, authenticated; revoke all on function public.guard_tick() from public, anon, authenticated;
grant execute on function public.guard_note(text, text, text) to service_role; grant execute on function public.guard_flood(uuid) to service_role; grant execute on function public.guard_tick() to service_role;
-- 3. Podmiana filtra linków w trzech funkcjach oraz hamulec dla świeżych kont i powtarzanych wpisów
do $m$ declare d text; f text; o text := $q$v_txt ~* '(https?://|www\.|[a-z0-9-]{2,}\.(pl|com|net|org|eu|io|gg|ru|xyz|info|online|site)(/|[[:space:]]|$))'$q$; c text;
begin
  foreach f in array array['player_api_chat', 'player_api_msg', 'player_api_pm'] loop
    select pg_get_functiondef(('public.' || f || '(uuid,text,jsonb,boolean)')::regprocedure) into d;
    if (length(d) - length(replace(d, o, ''))) / length(o) <> 1 then raise exception 'linki %', f; end if;
    d := replace(d, o, 'public.has_link(v_txt)');
    if f = 'player_api_chat' then
      c := '    if p_commit then insert into public.chat(';
      if (length(d) - length(replace(d, c, ''))) / length(c) <> 1 then raise exception 'czat'; end if;
      d := replace(d, c, $q$    if exists(select 1 from public.chat where pid = me.pid and at > now() - interval '10 minutes' and lower(body) = lower(v_txt)) then return jsonb_build_object('ok', false, 'err', 'Taką samą wiadomość wysłałeś przed chwilą.'); end if;
    if (select p.created_at from public.players p where p.user_id = p_uid) > now() - interval '1 hour' and (select count(*) from public.chat where pid = me.pid) >= 10 then return jsonb_build_object('ok', false, 'err', 'Nowe konto może wysłać 10 wiadomości w pierwszej godzinie gry.'); end if;
$q$ || c);
    end if;
    execute d;
  end loop;
end $m$;
-- 4. Zapytania graczy prosto do bazy są krótkie, więc ciężkie zapytanie przerywamy szybciej
alter role authenticated set statement_timeout = '5s';
select cron.schedule('guard-tick', '*/10 * * * *', 'select public.guard_tick()');
;
