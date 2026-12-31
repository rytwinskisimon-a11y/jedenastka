-- Funkcja wyzwalacza nie musi być dostępna z zewnątrz (sam wyzwalacz działa bez tego prawa)
revoke execute on function public.club_asst_reset() from public, anon, authenticated;
