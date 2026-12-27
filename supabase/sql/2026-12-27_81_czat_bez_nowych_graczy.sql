-- Decyzja właściciela: bez wpisów o nowych graczach na czacie.
drop trigger if exists players_chat_new on public.players;
drop function if exists public.chat_new_trg();
delete from public.chat where room = 's' and body = 'nowy|';
