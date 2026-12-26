-- Usunięcie wpisu z czatu i wyciszenie wysyłają graczowi wiadomość: co się stało, za co i jak się odwołać (akt o usługach cyfrowych, art. 17).
do $d$
declare s text := pg_get_functiondef('public.player_api_chat'::regproc);
  a1 text := 'if p_commit then update public.chat set hidden = true where id = v_id; end if;';
  b1 text := 'if p_commit then
      with x as (update public.chat set hidden = true where id = v_id and not hidden returning pid, body)
      insert into public.pm(from_id, to_id, from_name, to_name, body)
        select p_uid, p.user_id, me.name, p.name, ''Usunęliśmy Twój wpis na czacie: „'' || x.body || ''”. Powód: naruszenie zasad czatu, punkt 5 regulaminu. Decyzję podjął administrator po przeczytaniu wpisu. Jeśli się nie zgadzasz, odwołaj się w ciągu 14 dni: odpisz na tę wiadomość albo napisz na kontakt@mojajedenastka.pl.''
          from x join public.players p on p.pid = x.pid where p.user_id <> p_uid;
    end if;';
  a2 text := 'on conflict (user_id) do update set until = excluded.until; end if;';
  b2 text := 'on conflict (user_id) do update set until = excluded.until;
      if v_t <> p_uid then insert into public.pm(from_id, to_id, from_name, to_name, body) values (p_uid, v_t, me.name, v_tn, ''Nie możesz pisać na czacie do '' || to_char((now() + make_interval(mins => v_min)) at time zone ''Europe/Warsaw'', ''DD.MM.YYYY HH24:MI'') || ''. Powód: naruszenie zasad czatu, punkt 5 regulaminu. Decyzję podjął administrator. Reszta gry działa normalnie. Jeśli się nie zgadzasz, odwołaj się w ciągu 14 dni: odpisz na tę wiadomość albo napisz na kontakt@mojajedenastka.pl.''); end if;
    end if;';
begin
  if (length(s) - length(replace(s, a1, ''))) / length(a1) <> 1 or (length(s) - length(replace(s, a2, ''))) / length(a2) <> 1 then raise exception 'player_api_chat: inna treść'; end if;
  execute replace(replace(s, a1, b1), a2, b2);
end $d$;
