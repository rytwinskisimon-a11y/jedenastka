// Jedenastka: dawny adres publicznych liczb na stronę główną. Wyłączony.
// Strona główna czyta teraz liczby i ranking z tabeli public_stats_cache, którą baza odświeża co 2 minuty.
// Funkcja wymaga logowania i nie sięga do bazy, więc zalew zapytań bez logowania nie uruchamia tego kodu.
Deno.serve(() => new Response(JSON.stringify({ ok: false, gone: true }), { status: 410, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }));
