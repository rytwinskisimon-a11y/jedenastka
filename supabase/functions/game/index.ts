// Jedenastka: serwer gry.
// Przyjmuje akcję zalogowanego gracza, wykonuje ją według zasad z core.js i zapisuje wynik w tabeli players.
// Przeglądarka nigdy nie przysyła stanu gry, tylko nazwę akcji i jej dane. Stan czyta i zapisuje wyłącznie ten kod.
import "./setup.ts";
// Zasady gry: dokładnie ten plik, który ładuje strona gry, w wersji z konkretnego zapisu w repozytorium.
// Po zmianie zasad trzeba tu wpisać nowy identyfikator zapisu i wdrożyć funkcję ponownie.
import "https://cdn.jsdelivr.net/gh/rytwinskisimon-a11y/jedenastka@c36e04f1f77fadca9c4d8fd40e5460bdf816e5c2/core.js";
import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const G = (globalThis as any).JEDENASTKA_SERVER as {
  serve: (state: unknown, act: unknown, args: unknown[], now: number) => any;
  CORE_V: number;
};
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Klucz serwera z pełnym dostępem do bazy. Jest dostępny tylko tutaj, nigdy w przeglądarce.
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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, err: "Nieprawidłowe żądanie.", v: G.CORE_V }, 405);
  try {
    // Kto pyta: sprawdzam podpis tokenu logowania i biorę z niego identyfikator konta
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: auth, error: authError } = await admin.auth.getClaims(token);
    const claims = auth?.claims;
    if (authError || !claims || claims.role !== "authenticated" || typeof claims.sub !== "string") {
      return json({ ok: false, auth: true, err: "Zaloguj się ponownie.", v: G.CORE_V }, 401);
    }
    const uid = claims.sub;
    if (Number(req.headers.get("content-length") ?? 0) > 100_000) return json({ ok: false, err: "Za duże żądanie." }, 413);
    let body: any;
    try { body = await req.json(); } catch (_) { return json({ ok: false, err: "Nieprawidłowe żądanie." }, 400); }
    const act = body?.a, args = Array.isArray(body?.p) ? body.p : [];

    // Zapis ma numer wersji (rev). Jeśli w trakcie akcji ktoś inny zmienił zapis (druga karta, drugie urządzenie),
    // zapis się nie uda i akcja liczy się od nowa na świeżym stanie. Dzięki temu dwie akcje naraz nie wydadzą tych samych euro.
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: row, error } = await admin.from("players").select("state, rev").eq("user_id", uid).maybeSingle();
      if (error) throw error;
      const now = Date.now();
      const r = G.serve(row ? row.state : null, act, args, now);
      if (!r.ok) return json({ ok: false, err: r.err, now });
      if (r.changed && r.state) {
        if (!row) {
          const { error: insertError } = await admin.from("players").insert({ user_id: uid, name: r.state.name, state: r.state, rev: 1 });
          if (insertError) {
            if (insertError.code === "23505" && /players_name_key/.test(insertError.message ?? "")) {
              return json({ ok: false, err: "Ta nazwa piłkarza jest już zajęta. Wybierz inną.", now });
            }
            if (insertError.code === "23505") continue;
            throw insertError;
          }
        } else {
          const { data: saved, error: saveError } = await admin.from("players")
            .update({ state: r.state, rev: row.rev + 1, updated_at: new Date(now).toISOString() })
            .eq("user_id", uid).eq("rev", row.rev).select("rev");
          if (saveError) throw saveError;
          if (!saved || !saved.length) continue;
        }
      }
      return json({ ok: true, state: r.view, toasts: r.toasts, nav: r.nav, fx: r.fx, now, v: G.CORE_V });
    }
    return json({ ok: false, err: "Serwer jest zajęty. Spróbuj ponownie.", now: Date.now() }, 409);
  } catch (e) {
    console.error("game", e);
    return json({ ok: false, err: "Błąd serwera gry. Spróbuj ponownie za chwilę." }, 500);
  }
});
