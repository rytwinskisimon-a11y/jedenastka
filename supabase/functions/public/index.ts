// Jedenastka: publiczne dane na stronę główną. Dostępne bez logowania.
// Zwraca tylko liczby (zawodnicy, kluby, mecze) i ranking z nazwami piłkarzy. Żadnych adresów e-mail ani stanu gry.
import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};
function secretKey(): string {
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
    if (typeof keys.default === "string") return keys.default;
  } catch (_) { /* brak nowych kluczy, zostaje starszy */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
}
const admin = createClient(Deno.env.get("SUPABASE_URL")!, secretKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});
// Ranking pokazujemy dopiero od kilku graczy, żeby pojedyncze konta nie były wystawione na widok.
const TOP_MIN = 5;
// Wynik trzymamy w pamięci przez minutę, żeby odświeżanie strony nie obciążało bazy.
let cache: { at: number; body: string } | null = null;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "GET") return new Response(JSON.stringify({ ok: false }), { status: 405, headers: { ...cors, "Content-Type": "application/json" } });
  const head = { ...cors, "Content-Type": "application/json", "Cache-Control": "public, max-age=60" };
  try {
    if (cache && Date.now() - cache.at < 60_000) return new Response(cache.body, { headers: head });
    const { data, error } = await admin.rpc("public_stats");
    if (error) throw error;
    const s: any = data ?? {};
    const players = Number(s.players) || 0;
    const body = JSON.stringify({
      ok: true,
      players,
      clubs: Number(s.clubs) || 0,
      matches: Number(s.matches) || 0,
      top: players >= TOP_MIN && Array.isArray(s.top) ? s.top : [],
      now: Date.now(),
    });
    cache = { at: Date.now(), body };
    return new Response(body, { headers: head });
  } catch (e) {
    console.error("public", e);
    return new Response(JSON.stringify({ ok: false }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});
