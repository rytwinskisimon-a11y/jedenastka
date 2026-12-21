-- Poczta między graczami z folderami: odebrane, wysłane, spam, kosz. Wiadomości mają własną tabelę (wcześniej trafiały między powiadomienia).
-- Każda strona rozmowy ma własny folder dla tej samej wiadomości: przeniesienie do kosza u odbiorcy nie rusza kopii nadawcy.
create table if not exists public.pm (
  id bigint generated always as identity primary key,
  from_id uuid not null references auth.users(id) on delete cascade,
  to_id uuid not null references auth.users(id) on delete cascade,
  from_name text not null,
  to_name text not null,
  body text not null,
  at timestamptz not null default now(),
  read_at timestamptz,
  box_to text not null default 'i' check (box_to in ('i', 's', 't', 'x')),   -- u odbiorcy: odebrane, spam, kosz, usunięta
  box_from text not null default 'o' check (box_from in ('o', 't', 'x')),    -- u nadawcy: wysłane, kosz, usunięta
  rep boolean not null default false
);
create index if not exists pm_to_idx on public.pm (to_id, id desc);
create index if not exists pm_from_idx on public.pm (from_id, id desc);
alter table public.pm enable row level security;
revoke all on public.pm from anon, authenticated;

-- Zawartość skrzynki jednego gracza. Wiersz: [id, druga strona, treść, czas w ms, przeczytana 0/1, kierunek].
create or replace function public.pm_boxes(p_uid uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'in', (select coalesce(jsonb_agg(jsonb_build_array(x.id, x.from_name, x.body, floor(extract(epoch from x.at) * 1000), (x.read_at is not null)::int, 'i') order by x.id desc), '[]'::jsonb)
             from (select * from public.pm where to_id = p_uid and box_to = 'i' order by id desc limit 100) x),
    'spam', (select coalesce(jsonb_agg(jsonb_build_array(x.id, x.from_name, x.body, floor(extract(epoch from x.at) * 1000), 1, 'i') order by x.id desc), '[]'::jsonb)
             from (select * from public.pm where to_id = p_uid and box_to = 's' order by id desc limit 100) x),
    'out', (select coalesce(jsonb_agg(jsonb_build_array(x.id, x.to_name, x.body, floor(extract(epoch from x.at) * 1000), 1, 'o') order by x.id desc), '[]'::jsonb)
             from (select * from public.pm where from_id = p_uid and box_from = 'o' order by id desc limit 100) x),
    'trash', (select coalesce(jsonb_agg(z.a order by z.id desc), '[]'::jsonb) from (
               select y.id, y.a from (
                 select id, jsonb_build_array(id, from_name, body, floor(extract(epoch from at) * 1000), 1, 'i') as a from public.pm where to_id = p_uid and box_to = 't'
                 union all
                 select id, jsonb_build_array(id, to_name, body, floor(extract(epoch from at) * 1000), 1, 'o') from public.pm where from_id = p_uid and box_from = 't') y
               order by y.id desc limit 100) z),
    'unread', (select count(*) from public.pm where to_id = p_uid and box_to = 'i' and read_at is null),
    'blocked', (select coalesce(jsonb_agg(p.name order by p.name), '[]'::jsonb) from public.msg_blocks b join public.players p on p.user_id = b.blocked where b.user_id = p_uid))
$$;

create or replace function public.player_api_pm(p_uid uuid, p_op text, p_arg jsonb, p_commit boolean) returns jsonb
language plpgsql set search_path = '' as $$
declare r jsonb; v_me text; v_to uuid; v_tn text; v_txt text; v_n text; v_id bigint; v_box text; v_sub text; m public.pm%rowtype; v_msg text;
begin
  -- lista poczty: stara odpowiedź (powiadomienia, kontrakt) plus foldery wiadomości
  if p_op = 'mail' then
    r := public.player_api_tit(p_uid, p_op, p_arg, p_commit);
    if coalesce((r->>'ok')::boolean, false) and jsonb_typeof(r->'data') = 'object' then r := jsonb_set(r, '{data,pm}', public.pm_boxes(p_uid)); end if;
    return r;
  end if;
  -- kopia danych gracza: dokładamy jego wiadomości
  if p_op = 'mydata' then
    r := public.player_api_acc(p_uid, p_op, p_arg, p_commit);
    if jsonb_typeof(r->'data'->'mydata') = 'object' then
      r := jsonb_set(r, '{data,mydata,wiadomosci_prywatne}', (select coalesce(jsonb_agg(jsonb_build_object('od', x.from_name, 'do', x.to_name, 'tresc', x.body, 'kiedy', x.at) order by x.id), '[]'::jsonb)
        from public.pm x where (x.to_id = p_uid and x.box_to <> 'x') or (x.from_id = p_uid and x.box_from <> 'x')));
    end if;
    return r;
  end if;
  select name into v_me from public.players where user_id = p_uid;
  if v_me is null then return jsonb_build_object('ok', false, 'err', 'Najpierw stwórz piłkarza.'); end if;

  if p_op = 'msg' then
    v_n := btrim(coalesce(p_arg->>'name', ''));
    if v_n ~ '^[0-9]{1,9}$' then select user_id, name into v_to, v_tn from public.players where pid = v_n::integer;
    else select user_id, name into v_to, v_tn from public.players where lower(name) = lower(v_n); end if;
    if v_to is null then return jsonb_build_object('ok', false, 'err', 'Nie ma gracza o takiej nazwie.'); end if;
    if v_to = p_uid then return jsonb_build_object('ok', false, 'err', 'Nie możesz pisać do siebie.'); end if;
    v_txt := btrim(regexp_replace(coalesce(p_arg->>'text', ''), '[[:cntrl:]]+', ' ', 'g'));
    if length(v_txt) < 2 then return jsonb_build_object('ok', false, 'err', 'Wpisz treść wiadomości.'); end if;
    if length(v_txt) > 300 then return jsonb_build_object('ok', false, 'err', 'Wiadomość może mieć najwyżej 300 znaków.'); end if;
    if v_txt ~* '(https?://|www\.|[a-z0-9-]{2,}\.(pl|com|net|org|eu|io|gg|ru|xyz|info|online|site)(/|[[:space:]]|$))' then return jsonb_build_object('ok', false, 'err', 'Linki są w wiadomościach wyłączone.'); end if;
    v_txt := regexp_replace(v_txt, '[[:alpha:]]*(kurw|chuj|huj|jeb|pierd|pizd|fuck|cwel|skurw)[[:alpha:]]*', '***', 'gi');
    if exists(select 1 from public.msg_blocks where user_id = v_to and blocked = p_uid) then return jsonb_build_object('ok', false, 'err', 'Ten gracz nie przyjmuje od Ciebie wiadomości.'); end if;
    if (select count(*) from public.pm where from_id = p_uid and at > now() - interval '24 hours') >= 20 then
      return jsonb_build_object('ok', false, 'err', 'Limit 20 wiadomości na dobę jest wykorzystany.'); end if;
    if not p_commit then return jsonb_build_object('ok', true); end if;
    insert into public.pm(from_id, to_id, from_name, to_name, body) values (p_uid, v_to, v_me, v_tn, v_txt);
    return jsonb_build_object('ok', true, 'msg', 'Wiadomość wysłana do: ' || v_tn || '.', 'data', jsonb_build_object('pm', public.pm_boxes(p_uid)));
  end if;

  -- działania na folderach przychodzą jako akcja "del" z polem pm: move, del, empty, seen, report
  v_sub := coalesce(p_arg->>'pm', '');
  if v_sub not in ('move', 'del', 'empty', 'seen', 'report') then return jsonb_build_object('ok', false, 'err', 'Nieprawidłowe żądanie.'); end if;
  if v_sub = 'seen' then
    if p_commit then update public.pm set read_at = now() where to_id = p_uid and box_to = 'i' and read_at is null; end if;
    return jsonb_build_object('ok', true, 'data', jsonb_build_object('pm', public.pm_boxes(p_uid)));
  end if;
  if v_sub = 'empty' then
    if p_commit then
      update public.pm set box_to = 'x' where to_id = p_uid and box_to = 't';
      update public.pm set box_from = 'x' where from_id = p_uid and box_from = 't';
      delete from public.pm where (to_id = p_uid or from_id = p_uid) and box_to = 'x' and box_from = 'x';
    end if;
    return jsonb_build_object('ok', true, 'msg', 'Kosz jest pusty.', 'data', jsonb_build_object('pm', public.pm_boxes(p_uid)));
  end if;
  v_id := case when (p_arg->>'id') ~ '^[0-9]{1,15}$' then (p_arg->>'id')::bigint end;
  select * into m from public.pm where id = v_id and ((to_id = p_uid and box_to <> 'x') or (from_id = p_uid and box_from <> 'x'));
  if m.id is null then return jsonb_build_object('ok', false, 'err', 'Nie ma takiej wiadomości.'); end if;
  if v_sub = 'move' then
    v_box := coalesce(p_arg->>'box', '');
    if m.to_id = p_uid then
      if v_box not in ('i', 's', 't') then return jsonb_build_object('ok', false, 'err', 'Nieprawidłowy folder.'); end if;
      if p_commit then update public.pm set box_to = v_box, read_at = coalesce(read_at, now()) where id = m.id; end if;
      v_msg := case v_box when 's' then 'Przeniesiono do spamu.' when 't' then 'Przeniesiono do kosza.' else 'Przywrócono do odebranych.' end;
    else
      if v_box not in ('i', 'o', 't') then return jsonb_build_object('ok', false, 'err', 'Nieprawidłowy folder.'); end if;
      if p_commit then update public.pm set box_from = case when v_box = 't' then 't' else 'o' end where id = m.id; end if;
      v_msg := case when v_box = 't' then 'Przeniesiono do kosza.' else 'Przywrócono do wysłanych.' end;
    end if;
  elsif v_sub = 'del' then
    if p_commit then
      if m.to_id = p_uid then update public.pm set box_to = 'x' where id = m.id; else update public.pm set box_from = 'x' where id = m.id; end if;
      delete from public.pm where id = m.id and box_to = 'x' and box_from = 'x';
    end if;
    v_msg := 'Wiadomość usunięta.';
  else
    if m.to_id <> p_uid then return jsonb_build_object('ok', false, 'err', 'Zgłosić można tylko wiadomość, którą dostałeś.'); end if;
    if m.rep then return jsonb_build_object('ok', false, 'err', 'Ta wiadomość jest już zgłoszona.'); end if;
    if p_commit then
      update public.pm set rep = true, box_to = 's', read_at = coalesce(read_at, now()) where id = m.id;
      insert into public.rewards(user_id, d) select a.user_id, jsonb_build_object('t', format('Zgłoszona wiadomość. Od: %s, do: %s. Treść: %s', m.from_name, m.to_name, m.body), 'k', 'info') from public.admins a;
    end if;
    v_msg := 'Wiadomość zgłoszona administratorowi i przeniesiona do spamu.';
  end if;
  return jsonb_build_object('ok', true, 'msg', v_msg, 'data', jsonb_build_object('pm', public.pm_boxes(p_uid)));
end $$;

revoke execute on function public.pm_boxes(uuid) from public, anon, authenticated;
revoke execute on function public.player_api_pm(uuid, text, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.pm_boxes(uuid) to service_role;
grant execute on function public.player_api_pm(uuid, text, jsonb, boolean) to service_role;
-- Podpięcie poczty do głównej funkcji akcji i do codziennego sprzątania (180 dni)
do $do$
declare s text;
begin
  select pg_get_functiondef(p.oid) into s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'player_api';
  if position('player_api_pm' in s) = 0 then
    if position($a$if p_op in ('delacc', 'mydata', 'admsus') then return public.player_api_acc(p_uid, p_op, p_arg, p_commit); end if;$a$ in s) = 0 then raise exception 'brak kotwicy w player_api'; end if;
    s := replace(s, $a$if p_op in ('delacc', 'mydata', 'admsus') then return public.player_api_acc(p_uid, p_op, p_arg, p_commit); end if;$a$,
      $b$if p_op in ('msg', 'mail', 'mydata') or (p_op = 'del' and p_arg ? 'pm') then return public.player_api_pm(p_uid, p_op, p_arg, p_commit); end if;
  if p_op in ('delacc', 'mydata', 'admsus') then return public.player_api_acc(p_uid, p_op, p_arg, p_commit); end if;$b$);
    execute s;
  end if;
  select pg_get_functiondef(p.oid) into s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'retention_tick';
  if position('public.pm ' in s) = 0 then
    if position($a$delete from public.chat_mutes$a$ in s) = 0 then raise exception 'brak kotwicy w retention_tick'; end if;
    s := replace(s, $a$delete from public.chat_mutes$a$, $b$delete from public.pm where at < now() - interval '180 days';
  delete from public.chat_mutes$b$);
    execute s;
  end if;
end $do$;

-- Serwer gry (rola service_role) musi móc czytać i zapisywać tabelę wiadomości. Gracze nadal nie mają do niej dostępu.
grant select, insert, update, delete on public.pm to service_role;
