-- Filtr czatu: wykrywa wulgaryzmy, obelgi i mowę nienawiści, także pisane z odstępami, kropkami, cyframi zamiast liter i powtórzonymi literami.
-- Ta sama lista rdzeni jest w przeglądarce (ui.js, funkcja chatBad), żeby gracz widział ostrzeżenie od razu; rozstrzyga zawsze baza.
create or replace function public.chat_bad(p_txt text) returns boolean
language plpgsql immutable set search_path to '' as $fn$
declare t text; c text; d text;
  r constant text := '(kurw|kurew|kurv|qrw|kurla\M|huj|jeb|pierd|pizd|cwel|kutas|fiut|\mcip(a|e|ie|y|o|ka|ki|ke|ek|sk)|dziwk|zdzir|\msuk(a|i|o|e|ami|om)\M|szmato\M|szmaciar|\mdup(a|e|y|ie|ek|ka|ki|sko|ska|cia|ku)\M|gowno|gowna|gownie|gownem|gowien|gowniar|gownian|\m(za|wy|po|o|ob|na)?sra(c|m|sz|j|l|la|li|ny|na|cz|ka)\M|\m(wy|po|za|prze|roz)?rucha(c|m|sz|l|la|li|ny|nie|j)\M|lachociag|obciaga|porno|sperm|penis|debil|kretyn|idiot|imbecyl|\mpedal(y|e|a|em|ow|om|ami|ek|ki|sk[a-z]*)?\M|\mciot(a|y|o|e)\M|czarnuch|ciapat|\mzyd|hitler|heil|\mjude|pedofil|gwalc|zabije cie|zabij sie|powies sie|zdychaj|zdechnij|fuck|\mshit|shit\M|bitch|cunt|\mdick|ashole|asshole|motherf|whore|\mslut|bastard|fagot|faggot|retard|nigg|\mniga\M|\mnigas\M|pusy\M|pussy|wank)';
begin
  t := translate(lower(coalesce(p_txt, '')), 'ąćęłńóśźż0134578@$!|', 'acelnoszzoieastbasii');
  if t ~ '(k[*#]+rw|ku[*#]+w|k[*#]{2,}a\M|ch[*#]+j|\mh[*#]+j|j[*#]+b|p[*#]+zd|pi[*#]+d|p[*#]+erd|f[*#]+ck|fu[*#]+k|sh[*#]+t)' then return true; end if;
  c := regexp_replace(t, '\m([[:alpha:]])[[:space:]]+(?=[[:alpha:]]\M)', '\1', 'g');
  c := regexp_replace(c, '([[:alpha:]])[._*+~^-]+(?=[[:alpha:]])', '\1', 'g');
  d := regexp_replace(c, '([[:alpha:]])\1+', '\1', 'g');
  return c ~ r or d ~ r;
end $fn$;
revoke execute on function public.chat_bad(text) from public, anon, authenticated;
grant execute on function public.chat_bad(text) to service_role;

-- Czat: zamiast gwiazdkować wulgaryzmy, serwer odrzuca całą wiadomość, żeby gracz mógł ją poprawić.
do $do$
declare src text; a text; n int;
begin
  select pg_get_functiondef(p.oid) into src from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace where ns.nspname = 'public' and p.proname = 'player_api_chat';
  if position('public.chat_bad(v_txt)' in src) > 0 then return; end if;
  a := 'v_txt := regexp_replace(v_txt, ''[[:alpha:]]*(kurw|chuj|huj|jeb|pierd|pizd|fuck|cwel|skurw)[[:alpha:]]*'', ''***'', ''gi'');';
  n := (length(src) - length(replace(src, a, ''))) / length(a);
  if n <> 1 then raise exception 'wzorzec występuje % razy', n; end if;
  src := replace(src, a, 'if public.chat_bad(v_txt) then return jsonb_build_object(''ok'', false, ''err'', ''Wiadomość zawiera wulgarne albo zakazane słowo. Popraw ją i wyślij jeszcze raz.''); end if;');
  execute src;
end $do$;
