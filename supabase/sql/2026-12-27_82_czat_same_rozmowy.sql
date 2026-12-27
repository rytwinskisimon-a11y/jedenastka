-- Decyzja właściciela: na czacie są tylko rozmowy graczy, bez wpisów z gry (cofa wyzwalacze z migracji 80).
drop trigger if exists players_chat_um on public.players;
drop trigger if exists clubs_chat_owner on public.clubs;
drop trigger if exists feats_chat on public.feats;
drop function if exists public.chat_um_trg();
drop function if exists public.chat_club_trg();
drop function if exists public.chat_leg_trg();
drop function if exists public.chat_sys(uuid, text);
delete from public.chat where room = 's';
