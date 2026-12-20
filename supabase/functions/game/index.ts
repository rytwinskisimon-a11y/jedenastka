// Jedenastka: serwer gry.
// Przyjmuje akcję zalogowanego gracza, wykonuje ją według zasad z core.js i zapisuje wynik w tabeli players.
// Przeglądarka nigdy nie przysyła stanu gry, tylko nazwę akcji i jej dane. Stan czyta i zapisuje wyłącznie ten kod.
import "./setup.ts";
// Zasady gry: dokładnie ten plik, który ładuje strona gry, w wersji z konkretnego zapisu w repozytorium.
// Po zmianie zasad trzeba tu wpisać nowy identyfikator zapisu i wdrożyć funkcję ponownie.
import "https://cdn.jsdelivr.net/gh/rytwinskisimon-a11y/jedenastka@fcf771fcf1fe05974df28cf659166fe7a4babab6/core.js";
import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const G = (globalThis as any).JEDENASTKA_SERVER as {
  serve: (state: unknown, act: unknown, args: unknown[], now: number) => any;
  pvp: (op: string, state: unknown, data: unknown, now: number) => any;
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

// Pojedynki na triki między graczami. Dane rywala (nazwę, poziomy trików, zestaw) serwer czyta sam z bazy;
// przeglądarka podaje tylko identyfikator gracza, którego wyzywa.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const DUEL_FIELDS = "user_id,name,pos:state->>pos,lv:state->tr->lv,dset:state->dset";
async function pvpInfo(uid: string, now: number): Promise<any> {
  const W = G.pvp("weeks", null, null, now);
  const [pl, rk, prev, hs] = await Promise.all([
    admin.from("players").select(DUEL_FIELDS).neq("user_id", uid).order("updated_at", { ascending: false }).limit(200),
    admin.rpc("duel_rank", { p_wk: W.wk }),
    admin.rpc("duel_rank", { p_wk: W.prev }),
    admin.from("duels").select("a,d,a_name,d_name,win,pts_a,pts_d,rounds,at").or(`a.eq.${uid},d.eq.${uid}`).order("at", { ascending: false }).limit(20),
  ]);
  for (const x of [pl, rk, prev, hs]) if (x.error) throw x.error;
  const rank = (rk.data ?? []).map((r: any, i: number) => ({ id: r.user_id, n: r.name, pts: Number(r.pts), w: Number(r.wins), f: Number(r.fights), r: i + 1 }));
  const pi = (prev.data ?? []).findIndex((r: any) => r.user_id === uid);
  return {
    wk: W.wk, prevWk: W.prev,
    players: (pl.data ?? []).map((p: any) => ({ id: p.user_id, n: p.name, pos: p.pos, ...G.pvp("pub", null, p, now) })),
    rank: rank.slice(0, 50), me: rank.find((r: any) => r.id === uid) ?? null,
    prev: pi < 0 ? null : { rank: pi + 1, pts: Number(prev.data![pi].pts) },
    hist: (hs.data ?? []).map((h: any) => ({ mine: h.a === uid, n: h.a === uid ? h.d_name : h.a_name, win: h.win, pa: h.pts_a, pd: h.pts_d, rounds: h.rounds, at: h.at })),
  };
}
// Zapis stanu gracza z kontrolą wersji. Zwraca false, gdy w międzyczasie zapis zmienił się gdzie indziej.
async function saveRow(uid: string, row: { rev: number }, state: unknown, now: number) {
  const { data, error } = await admin.from("players")
    .update({ state, rev: row.rev + 1, updated_at: new Date(now).toISOString() })
    .eq("user_id", uid).eq("rev", row.rev).select("rev");
  if (error) throw error;
  return !!(data && data.length);
}
async function pvpAction(uid: string, act: string, args: unknown[]): Promise<any> {
  let opp: any = null;
  if (act === "pvp") {
    const target = args[0];
    if (typeof target !== "string" || !UUID.test(target) || target === uid) return { ok: false, err: "Wybierz rywala z listy graczy." };
    const { data, error } = await admin.from("players").select(DUEL_FIELDS).eq("user_id", target).maybeSingle();
    if (error) throw error;
    if (!data) return { ok: false, err: "Nie ma takiego gracza." };
    opp = { id: data.user_id, name: data.name, lv: data.lv, dset: data.dset };
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: row, error } = await admin.from("players").select("state, rev, name").eq("user_id", uid).maybeSingle();
    if (error) throw error;
    const now = Date.now();
    if (!row) return { ok: false, err: "Najpierw stwórz piłkarza.", now };
    let r: any;
    if (act === "pvp") r = G.pvp("fight", row.state, opp, now);
    else {
      const W = G.pvp("weeks", null, null, now);
      const { data: prev, error: e2 } = await admin.rpc("duel_rank", { p_wk: W.prev });
      if (e2) throw e2;
      const i = (prev ?? []).findIndex((x: any) => x.user_id === uid);
      r = G.pvp("claim", row.state, { wk: W.prev, rank: i + 1, pts: i < 0 ? 0 : Number(prev![i].pts) }, now);
    }
    if (!r.ok) return { ok: false, err: r.err, now };
    if (!(await saveRow(uid, row, r.state, now))) continue;
    if (act === "pvp") {
      const { error: e3 } = await admin.from("duels").insert({ wk: r.rec.wk, a: uid, d: opp.id, a_name: row.name, d_name: opp.name, win: r.rec.win, pts_a: r.rec.pa, pts_d: r.rec.pd, rounds: r.rec.rounds });
      if (e3) console.error("duels insert", e3);
    }
    return { ok: true, state: r.view, toasts: r.toasts, nav: null, fx: {}, now, v: G.CORE_V, pvp: await pvpInfo(uid, now) };
  }
  return { ok: false, err: "Serwer jest zajęty. Spróbuj ponownie.", now: Date.now() };
}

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
    let act = body?.a;
    const args = Array.isArray(body?.p) ? body.p : [];
    if (act === "pvp" || act === "pvpClaim") {
      const out = await pvpAction(uid, act, args);
      return json(out, out.ok || out.now ? 200 : 409);
    }
    // Lista graczy, ranking i historia pojedynków: zwykłe odświeżenie stanu plus dane o pojedynkach
    const wantPvp = act === "pvpInfo";
    if (wantPvp) act = "sync";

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
      return json({ ok: true, state: r.view, toasts: r.toasts, nav: r.nav, fx: r.fx, now, v: G.CORE_V, ...(wantPvp && row ? { pvp: await pvpInfo(uid, now) } : {}) });
    }
    return json({ ok: false, err: "Serwer jest zajęty. Spróbuj ponownie.", now: Date.now() }, 409);
  } catch (e) {
    console.error("game", e);
    return json({ ok: false, err: "Błąd serwera gry. Spróbuj ponownie za chwilę." }, 500);
  }
});
