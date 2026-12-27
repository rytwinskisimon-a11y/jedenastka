-- Czat: wiadomość do 400 znaków (było 200). Ten sam limit ma strona (CHAT_MAX w ui.js).
do $m$ declare d text := pg_get_functiondef('public.player_api_chat(uuid,text,jsonb,boolean)'::regprocedure);
begin
  if d not like '%length(v_txt) > 200 then%' or d not like '%najwyżej 200 znaków.%' then raise exception 'czat'; end if;
  execute replace(replace(d, 'length(v_txt) > 200 then', 'length(v_txt) > 400 then'), 'najwyżej 200 znaków.', 'najwyżej 400 znaków.');
end $m$;
