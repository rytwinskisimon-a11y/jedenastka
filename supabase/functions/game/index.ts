// Jedenastka: serwer gry.
// Przyjmuje akcję zalogowanego gracza, wykonuje ją według zasad z core.js i zapisuje wynik w tabeli players.
// Przeglądarka nigdy nie przysyła stanu gry, tylko nazwę akcji i jej dane. Stan czyta i zapisuje wyłącznie ten kod.
import "./setup.ts";
// Zasady gry: dokładnie ten plik, który ładuje strona gry, w wersji z konkretnego zapisu w repozytorium.
// Po zmianie zasad trzeba tu wpisać nowy identyfikator zapisu i wdrożyć funkcję ponownie.
import "https://cdn.jsdelivr.net/gh/rytwinskisimon-a11y/jedenastka@04acabe5e2fabe312541e0b461950fbe28aea68d/core.js";
import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const G = (globalThis as any).JEDENASTKA_SERVER as {
  serve: (state: unknown, act: unknown, args: unknown[], now: number) => any;
  pvp: (op: string, state: unknown, data: unknown, now: number) => any;
  CORE_V: number;
};
// Serwer rozmawia tylko ze strony gry. Kopia strony pod innym adresem nie dostanie od niego odpowiedzi
const SITE = "https://www.mojajedenastka.pl";
const SITES = new Set([SITE, "https://mojajedenastka.pl", "http://www.mojajedenastka.pl", "http://mojajedenastka.pl"]);
const cors = {
  "Access-Control-Allow-Origin": SITE, "Vary": "Origin",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  // Przeglądarka pamięta zgodę na zapytania przez 2 godziny i nie pyta o nią przed każdą akcją
  "Access-Control-Max-Age": "7200",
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
// przeglądarka podaje tylko publiczny numer gracza, którego wyzywa. Identyfikatory kont nie wychodzą poza serwer.
const DUEL_FIELDS = "user_id,pid,name,um:pub->um,pos:state->>pos,lv:state->tr->lv,dset:state->dset";
async function pvpInfo(uid: string, now: number): Promise<any> {
  const W = G.pvp("weeks", null, null, now);
  const [pl, rk, prev, hs, adm] = await Promise.all([
    admin.from("players").select(DUEL_FIELDS).neq("user_id", uid).order("updated_at", { ascending: false }).limit(200),
    admin.rpc("duel_rank", { p_wk: W.wk }),
    admin.rpc("duel_rank", { p_wk: W.prev }),
    admin.from("duels").select("a,d,a_name,d_name,win,pts_a,pts_d,rounds,at").or(`a.eq.${uid},d.eq.${uid}`).order("at", { ascending: false }).limit(20),
    admin.from("admins").select("user_id"),
  ]);
  for (const x of [pl, rk, prev, hs, adm]) if (x.error) throw x.error;
  // Konta administracji nie są rywalami w pojedynkach i nie ma ich w rankingu
  const hidden = new Set((adm.data ?? []).map((a: any) => a.user_id));
  const mi = (rk.data ?? []).findIndex((r: any) => r.user_id === uid);
  const rank = (rk.data ?? []).map((r: any, i: number) => ({ id: String(r.pid), n: r.name, pts: Number(r.pts), w: Number(r.wins), f: Number(r.fights), r: i + 1 }));
  const pi = (prev.data ?? []).findIndex((r: any) => r.user_id === uid);
  return {
    wk: W.wk, prevWk: W.prev,
    players: (pl.data ?? []).filter((p: any) => !hidden.has(p.user_id) && Number(p.um) >= 50).map((p: any) => ({ id: String(p.pid), n: p.name, pos: p.pos, ...G.pvp("pub", null, p, now) })),
    rank: rank.slice(0, 50), me: mi < 0 ? null : rank[mi],
    prev: pi < 0 ? null : { rank: pi + 1, pts: Number(prev.data![pi].pts) },
    hist: (hs.data ?? []).map((h: any) => ({ mine: h.a === uid, n: h.a === uid ? h.d_name : h.a_name, win: h.win, pa: h.pts_a, pd: h.pts_d, rounds: h.rounds, at: h.at })),
  };
}
// Ranking graczy. Czyta wizytówki (kolumna pub), a nie całe stany gry. Wynik trzyma w pamięci przez pół minuty.
// Starszym kontom, które nie mają jeszcze wizytówki, dopisuje ją przy okazji.
let topCache: { at: number; rows: { u: string; row: any }[] } | null = null;
async function topInfo(uid: string, now: number): Promise<any> {
  if (!topCache || Date.now() - topCache.at > 30_000) {
    const { data: old, error: e0 } = await admin.from("players").select("user_id,state").is("pub", null).limit(20);
    if (e0) throw e0;
    for (const o of old ?? []) {
      const c = G.pvp("card", o.state, null, now);
      if (c && c.ok) await admin.from("players").update({ pub: c.card }).eq("user_id", o.user_id).is("pub", null);
    }
    const { data, error } = await admin.rpc("top_players", { p_limit: 500 });
    if (error) throw error;
    topCache = { at: Date.now(), rows: (data ?? []).map((p: any) => ({ u: p.user_id, row: { n: p.name, ...(p.pub ?? {}) } })) };
  }
  return { rows: topCache.rows.map((x) => (x.u === uid ? { ...x.row, me: 1 } : x.row)), at: topCache.at };
}
// Wspólna liga. Tabelę, terminarz i kluby trzyma baza; mecze rozgrywa funkcja league_tick (co kilka minut i przy każdym odczycie).
// Odczyt jest wspólny dla wszystkich, więc trzymamy go w pamięci przez 20 sekund.
const lgCache = new Map<string, { at: number; data: any }>();
async function lgRead(lg: string): Promise<any> {
  const hit = lgCache.get(lg);
  if (hit && Date.now() - hit.at < 20_000) return hit.data;
  const { data, error } = await admin.rpc("league_info", { p_lg: lg });
  if (error) throw error;
  lgCache.set(lg, { at: Date.now(), data: data ?? {} });
  return data ?? {};
}
// Bez podanej ligi gracz dostaje tę, w której ma klub, a gdy klubu nie ma, polską. Wszystko, co zwraca baza, idzie do strony;
// identyfikatory kont właścicieli zostają na serwerze.
async function lgInfo(uid: string, want?: unknown, fresh = false): Promise<any> {
  if (fresh) lgCache.clear();
  const lg = typeof want === "string" && /^[A-Z]{2}$/.test(want) ? want : "";
  let d = await lgRead(lg || "PL");
  const mine = (Array.isArray(d.own) ? d.own : []).find((o: any) => o.oid === uid) ?? null;
  if (!lg && mine && mine.lg !== d.lg) d = await lgRead(mine.lg);
  const { own: _own, clubs, ...rest } = d;
  return { ...rest, my: mine && mine.lg === d.lg ? mine.id : null, mine: mine ? { id: mine.id, lg: mine.lg, r: mine.r, ...(mine.a ? { a: 1 } : {}) } : null,
    clubs: (Array.isArray(clubs) ? clubs : []).map(({ oid: _oid, ...c }: any) => c) };
}
// Klub gracza, którego nie było w grze 4 dni. Czy można go przejąć, decyduje baza (club_idle_info). Klub przechodzi w całości:
// dorobek bierzemy ze stanu starego właściciela, a zmianę obu stron baza zapisuje w jednym kroku (club_seize).
async function lgSeize(uid: string, id: number, row: any, now: number): Promise<any> {
  const { data: z, error } = await admin.rpc("club_idle_info", { p_uid: uid, p_id: id });
  if (error) throw error;
  if (!z) return { ok: false, err: "Ten klub ma już właściciela.", now };
  const { data: old, error: e1 } = await admin.from("players").select("state, rev").eq("user_id", z.old).maybeSingle();
  if (e1) throw e1;
  if (!old) return { ok: false, err: "Serwer jest zajęty. Spróbuj ponownie.", now };
  const lost = G.pvp("lost", old.state, null, now);
  if (!lost.ok) return { ok: false, err: "Tego klubu nie można teraz przejąć. Wybierz inny.", now };
  const r = G.pvp("take", row.state, { name: z.name, mem: z.mem === true, club: lost.rec.club }, now);
  if (!r.ok) return { ok: false, err: r.err, now };
  const { data: got, error: e2 } = await admin.rpc("club_seize", { p_uid: uid, p_id: id, p_rev: old.rev, p_state: lost.state, p_pub: lost.card });
  if (e2) throw e2;
  if (!got) return { ok: false, err: "Właściciel właśnie wrócił albo ktoś był szybszy.", now };
  if (!(await saveRow(uid, row, r.state, now, r.card))) {
    await admin.rpc("league_leave", { p_uid: uid });
    return { ok: false, err: "Serwer jest zajęty. Spróbuj ponownie.", now };
  }
  return { ok: true, state: r.view, toasts: r.toasts, nav: null, fx: {}, now, v: G.CORE_V, lg: await lgInfo(uid, undefined, true) };
}
// Gracz przejmuje klub bez właściciela i zostaje jego właścicielem.
async function lgJoin(uid: string, args: unknown[]): Promise<any> {
  const id = args[0];
  const now = Date.now();
  if (typeof id !== "number" || !Number.isInteger(id) || id < 1 || id > 9999) return { ok: false, err: "Nie ma takiego klubu.", now };
  const { data: row, error } = await admin.from("players").select("state, rev").eq("user_id", uid).maybeSingle();
  if (error) throw error;
  if (!row) return { ok: false, err: "Najpierw stwórz piłkarza.", now };
  const { data: club, error: e1 } = await admin.from("clubs").select("name, owner").eq("id", id).maybeSingle();
  if (e1) throw e1;
  if (!club) return { ok: false, err: "Nie ma takiego klubu.", now };
  if (club.owner) return await lgSeize(uid, id, row, now);
  // Klub czołówki przechodzi ze stadionem i częścią kibiców
  const { data: gift, error: eg } = await admin.rpc("club_gift", { p_id: id });
  if (eg) throw eg;
  const r = G.pvp("take", row.state, { ...(gift ?? {}), name: club.name }, now);
  if (!r.ok) return { ok: false, err: r.err, now };
  const { data: got, error: e2 } = await admin.rpc("league_join", { p_uid: uid, p_id: id });
  if (e2) throw e2;
  if (!got) return { ok: false, err: "Nie możesz przejąć tego klubu. Ma już właściciela albo nie spełniasz warunków.", now };
  if (!(await saveRow(uid, row, r.state, now, r.card))) {
    await admin.rpc("league_leave", { p_uid: uid });
    return { ok: false, err: "Serwer jest zajęty. Spróbuj ponownie.", now };
  }
  return { ok: true, state: r.view, toasts: r.toasts, nav: null, fx: {}, now, v: G.CORE_V, lg: await lgInfo(uid, undefined, true) };
}
// Pozostałe akcje ligowe (podania do klubów, kadra) obsługuje baza w funkcji player_api. Najpierw pytamy, czy akcja jest możliwa
// i ile kosztuje, potem pobieramy opłatę ze stanu gracza, a na końcu baza wykonuje akcję.
// Akcje, które tylko czytają dane (profil gracza, profil klubu, ranking): wystarcza jedno zapytanie do bazy zamiast dwóch.
const API_READ = new Set(["find", "clubinfo", "clubfind", "clubrank", "sparinfo", "admsus", "mydata", "mkinfo", "live", "livematch", "inv"]);
// Akcje, które niczego nie zmieniają w danych ligi: po nich nie czytamy całej ligi od nowa.
const API_NO_LG = new Set([...API_READ, "mail", "chat", "msg", "block", "report", "del", "chatrep", "chatdel", "chatmute", "delacc"]);
async function api(uid: string, args: unknown[]): Promise<any> {
  const op = args[0], arg = args[1] && typeof args[1] === "object" ? args[1] as any : {};
  const now = Date.now();
  if (typeof op !== "string" || !/^[a-z]{2,20}$/.test(op)) return { ok: false, err: "Nieprawidłowe żądanie.", now };
  const call = async (commit: boolean) => {
    const { data, error } = await admin.rpc("player_api", { p_uid: uid, p_op: op, p_arg: arg, p_commit: commit });
    if (error) throw error;
    return data ?? {};
  };
  const pre = API_READ.has(op) ? { ok: true } : await call(false);
  if (!pre.ok) return { ok: false, err: pre.err ?? "Nie udało się wykonać akcji.", now };
  const { data: row, error } = await admin.from("players").select("state, rev").eq("user_id", uid).maybeSingle();
  if (error) throw error;
  if (!row) return { ok: false, err: "Najpierw stwórz piłkarza.", now };
  let r = G.serve(row.state, "sync", [], now);
  if (!r.ok) return { ok: false, err: r.err, now };
  let changed = !!r.changed;
  if (pre.cost) {
    const q = G.pvp("pay", r.state, pre.cost, now);
    if (!q.ok) return { ok: false, err: q.err, now };
    r = q; changed = true;
  }
  if (changed && !(await saveRow(uid, row, r.state, now, r.card))) return { ok: false, err: "Serwer jest zajęty. Spróbuj ponownie.", now };
  const res = await call(true);
  if (!res.ok) return { ok: false, err: res.err ?? "Nie udało się wykonać akcji.", now };
  // Liga w odpowiedzi: po akcjach, które ją zmieniają, zawsze świeża. Przy podglądzie klubu z innej ligi niż ta, którą ma strona,
  // dokładamy ligę tego klubu, żeby profil otworzył się od razu, bez drugiego zapytania.
  const wantLg = typeof arg.lg === "string" ? arg.lg : undefined;
  const club = res.data && typeof res.data === "object" ? (res.data as any).club : null;
  let lg: any = null;
  if (!API_NO_LG.has(op)) lg = await lgInfo(uid, wantLg, true);
  else if (club && typeof club.lg === "string" && club.lg !== wantLg) lg = await lgInfo(uid, club.lg);
  return { ok: true, state: r.view, toasts: [...(r.toasts ?? []), ...(res.msg ? [String(res.msg)] : [])], nav: null, fx: {}, now, v: G.CORE_V, data: res.data ?? null,
    ...(lg ? { lg } : {}) };
}
// Zapis stanu gracza z kontrolą wersji. Zwraca false, gdy w międzyczasie zapis zmienił się gdzie indziej.
async function saveRow(uid: string, row: { rev: number }, state: unknown, now: number, card?: unknown) {
  const { data, error } = await admin.from("players")
    .update({ state, rev: row.rev + 1, updated_at: new Date(now).toISOString(), ...(card ? { pub: card } : {}) })
    .eq("user_id", uid).eq("rev", row.rev).select("rev");
  if (error) throw error;
  return !!(data && data.length);
}
// Asystent klubu: ustawia skład i taktykę oraz rozbudowuje klub w stanie właściciela. Kto nim jest, mówi baza (asst_owner), a co wolno, pilnuje core (asstAct).
// Nie ruszamy updated_at właściciela: praca asystenta nie może udawać jego obecności w grze.
const ASST = new Set(["get", "tx", "lineup", "stUp", "bld", "sqtUp", "ccamp", "matBuy"]);
async function asst(uid: string, args: unknown[]): Promise<any> {
  const now = Date.now(), a = args[0], p = Array.isArray(args[1]) ? args[1] : [];
  if (typeof a !== "string" || !ASST.has(a)) return { ok: false, err: "Nieprawidłowe żądanie.", now };
  const [{ data: boss, error: e0 }, { data: me, error: e1 }] = await Promise.all([admin.rpc("asst_owner", { p_uid: uid }), admin.from("players").select("name").eq("user_id", uid).maybeSingle()]);
  if (e0 || e1) throw e0 ?? e1;
  if (!boss || !me) return { ok: false, err: "Nie jesteś asystentem w żadnym klubie.", now };
  for (let i = 0; i < 3; i++) {
    const { data: row, error } = await admin.from("players").select("state, rev").eq("user_id", boss).maybeSingle();
    if (error) throw error;
    if (!row) return { ok: false, err: "Ten klub nie ma już właściciela.", now };
    const r = G.pvp("asst", row.state, { a, p, n: me.name }, now);
    if (!r.ok) return { ok: false, err: r.err, now };
    if (a !== "get") {
      const { data: saved, error: e2 } = await admin.from("players").update({ state: r.state, rev: row.rev + 1, pub: r.card }).eq("user_id", boss).eq("rev", row.rev).select("rev");
      if (e2) throw e2;
      if (!saved || !saved.length) continue;
      lgCache.clear();
    }
    return { ok: true, as: r.rec.as, msg: a === "lineup" ? "Skład zapisany." : r.rec.msg ?? null, now, v: G.CORE_V };
  }
  return { ok: false, err: "Serwer jest zajęty. Spróbuj ponownie.", now };
}
// Wpłata gracza do klubu, w którym gra: euro schodzi jemu, a budżet rośnie w stanie właściciela. Oba zapisy robi baza w jednym kroku (club_give).
async function give(uid: string, args: unknown[]): Promise<any> {
  const x = args[0];
  for (let i = 0; i < 3; i++) {
    const now = Date.now();
    if (typeof x !== "number" || !Number.isSafeInteger(x) || x < 1) return { ok: false, err: "Podaj kwotę wpłaty.", now };
    const [{ data: g, error: e0 }, { data: row, error: e1 }] = await Promise.all([admin.rpc("member_boss", { p_uid: uid }), admin.from("players").select("state, rev, name").eq("user_id", uid).maybeSingle()]);
    if (e0 || e1) throw e0 ?? e1;
    if (!row || !g) return { ok: false, err: "Nie grasz teraz w klubie innego gracza.", now };
    const { data: own, error: e2 } = await admin.from("players").select("state, rev").eq("user_id", g.boss).maybeSingle();
    if (e2) throw e2;
    if (!own) return { ok: false, err: "Ten klub nie ma już właściciela.", now };
    const b = G.pvp("donIn", own.state, { x, n: row.name }, now);
    if (!b.ok) return { ok: false, err: b.err, now };
    const r = G.pvp("donOut", row.state, { x, at: Number(g.at) }, now);
    if (!r.ok) return { ok: false, err: r.err, now };
    const { data: done, error: e3 } = await admin.rpc("club_give", { p_uid: uid, p_rev: row.rev, p_state: r.state, p_pub: r.card, p_boss: g.boss, p_brev: own.rev, p_bstate: b.state, p_bpub: b.card });
    if (e3) throw e3;
    if (!done) continue;
    return { ok: true, state: r.view, toasts: r.toasts, nav: null, fx: {}, now, v: G.CORE_V };
  }
  return { ok: false, err: "Serwer jest zajęty. Spróbuj ponownie.", now: Date.now() };
}
async function pvpAction(uid: string, act: string, args: unknown[]): Promise<any> {
  let opp: any = null;
  if (act === "pvp") {
    // Rywala losuje serwer, przeglądarka nie ma na to wpływu
    const { data: mine, error: e0 } = await admin.from("players").select("state").eq("user_id", uid).maybeSingle();
    if (e0) throw e0;
    if (!mine) return { ok: false, err: "Najpierw stwórz piłkarza.", now: Date.now() };
    const t0 = Date.now(), info = await pvpInfo(uid, t0), target = G.pvp("ppick", mine.state, info.players, t0).id;
    if (target == null) return { ok: false, err: "Nie ma teraz wolnego rywala. Spróbuj później.", now: t0 };
    const { data, error } = await admin.from("players").select(DUEL_FIELDS).eq("pid", Number(target)).maybeSingle();
    if (error) throw error;
    if (!data) return { ok: false, err: "Nie ma takiego gracza." };
    opp = { id: String(data.pid), name: data.name, lv: data.lv, dset: data.dset };
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: row, error } = await admin.from("players").select("state, rev, name").eq("user_id", uid).maybeSingle();
    if (error) throw error;
    const now = Date.now();
    if (!row) return { ok: false, err: "Najpierw stwórz piłkarza.", now };
    let r: any;
    if (act === "pvp") r = G.pvp("fight", row.state, opp, now);
    else if (act === "trPlay") r = G.pvp("tplay", row.state, args[0], now);
    else {
      const W = G.pvp("weeks", null, null, now);
      const { data: prev, error: e2 } = await admin.rpc("duel_rank", { p_wk: W.prev });
      if (e2) throw e2;
      const i = (prev ?? []).findIndex((x: any) => x.user_id === uid);
      r = G.pvp("claim", row.state, { wk: W.prev, rank: i + 1, pts: i < 0 ? 0 : Number(prev![i].pts) }, now);
    }
    if (!r.ok) return { ok: false, err: r.err, now };
    if (!(await saveRow(uid, row, r.state, now, r.card))) continue;
    const rec = act === "trPlay" && r.rec ? r.rec.rec : null;
    if (rec) {
      const { data: o } = await admin.from("players").select("user_id,name").eq("pid", Number(rec.id)).maybeSingle();
      if (o) {
        const { error: e3 } = await admin.from("duels").insert({ wk: rec.wk, a: uid, d: o.user_id, a_name: row.name, d_name: o.name, win: rec.win, pts_a: rec.pa, pts_d: rec.pd, rounds: rec.rounds });
        if (e3) console.error("duels insert", e3);
      }
    }
    return { ok: true, state: r.view, toasts: r.toasts, nav: null, fx: {}, now, v: G.CORE_V, ...(rec || act === "pvpClaim" ? { pvp: await pvpInfo(uid, now) } : {}) };
  }
  return { ok: false, err: "Serwer jest zajęty. Spróbuj ponownie.", now: Date.now() };
}

// Pojedynki na karty. Rywala (nazwę, karty, talię) serwer czyta z bazy, kolejne rundy liczą zasady gry na zapisanym stanie.
async function cardInfo(uid: string, now: number): Promise<any> {
  const W = G.pvp("weeks", null, null, now);
  const { data, error } = await admin.rpc("card_duel_info", { p_uid: uid, p_wk: W.wk });
  if (error) throw error;
  const d = data ?? {};
  return { ...d, wk: W.wk, players: (d.players ?? []).map((p: any) => ({ id: p.id, n: p.n, ...G.pvp("kpub", null, p, now) })) };
}
async function cardAction(uid: string, act: string, args: unknown[]): Promise<any> {
  let opp: any = null;
  if (act === "kdStart") {
    // Rywala losuje serwer, przeglądarka nie ma na to wpływu
    const { data: mine, error: e0 } = await admin.from("players").select("state").eq("user_id", uid).maybeSingle();
    if (e0) throw e0;
    if (!mine) return { ok: false, err: "Najpierw stwórz piłkarza.", now: Date.now() };
    const t0 = Date.now(), info = await cardInfo(uid, t0), target = G.pvp("kpick", mine.state, info.players, t0).id;
    if (target == null) return { ok: false, err: "Nie ma teraz wolnego rywala. Spróbuj później.", now: t0 };
    const { data, error } = await admin.from("players").select("user_id,pid,name,cards:state->cards,cl:state->cl,deck:state->deck,kdv:state->kdv").eq("pid", Number(target)).maybeSingle();
    if (error) throw error;
    if (!data || data.user_id === uid) return { ok: false, err: "Nie ma takiego gracza.", now: t0 };
    opp = { id: String(data.pid), name: data.name, cards: data.cards, cl: data.cl, deck: data.deck, kdv: data.kdv };
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: row, error } = await admin.from("players").select("state, rev, name").eq("user_id", uid).maybeSingle();
    if (error) throw error;
    const now = Date.now();
    if (!row) return { ok: false, err: "Najpierw stwórz piłkarza.", now };
    const r = act === "kdStart" ? G.pvp("kstart", row.state, opp, now) : G.pvp("kplay", row.state, args[0], now);
    if (!r.ok) return { ok: false, err: r.err, now };
    if (!(await saveRow(uid, row, r.state, now, r.card))) continue;
    const rec = r.rec && r.rec.rec;
    if (rec) {
      const { data: o } = await admin.from("players").select("user_id,name").eq("pid", Number(rec.id)).maybeSingle();
      if (o) {
        const { error: e3 } = await admin.from("card_duels").insert({ wk: rec.wk, a: uid, d: o.user_id, a_name: row.name, d_name: o.name, win: rec.win, pts_a: rec.pa, pts_d: rec.pd, w: rec.w, l: rec.l });
        if (e3) console.error("card_duels insert", e3);
      }
    }
    return { ok: true, state: r.view, toasts: r.toasts, nav: null, fx: {}, now, v: G.CORE_V, ...(rec ? { kd: await cardInfo(uid, now) } : {}) };
  }
  return { ok: false, err: "Serwer jest zajęty. Spróbuj ponownie.", now: Date.now() };
}

// Hamulec na zalew zapytań z jednego konta. Każde konto ma zapas 60 zapytań, który odnawia się o 1,5 na sekundę.
// Zwykła gra zużywa ułamek tego, skrypt wysyłający zapytania bez przerwy dostaje odmowę, zanim dotknie bazy.
// Kto mimo odmów wysyła dalej (40 odmów z rzędu), jest odcięty na 10 minut, a administrator dostaje wiadomość.
const buckets = new Map<string, { t: number; at: number; no?: number; till?: number }>();
function allow(uid: string, now: number): boolean {
  let b = buckets.get(uid);
  if (!b) {
    if (buckets.size > 5000) buckets.clear();
    b = { t: 60, at: now };
    buckets.set(uid, b);
  }
  if (b.till && now < b.till) return false;
  b.t = Math.min(60, b.t + (now - b.at) * 0.0015);
  b.at = now;
  if (b.t < 1) {
    b.no = (b.no ?? 0) + 1;
    if (b.no >= 40) {
      b.no = 0;
      b.till = now + 600_000;
      admin.rpc("guard_flood", { p_uid: uid }).then(({ error }: any) => { if (error) console.error("guard", error); }, () => {});
    }
    return false;
  }
  if (b.t > 20) b.no = 0;
  b.t -= 1;
  return true;
}

// Treść zapytania czytana kawałkami: po przekroczeniu limitu przerywamy, zanim zajmie pamięć
async function readBody(req: Request, max: number): Promise<string | null> {
  const rd = req.body?.getReader();
  if (!rd) return "";
  const parts: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    n += value.length;
    if (n > max) { rd.cancel().catch(() => {}); return null; }
    parts.push(value);
  }
  const all = new Uint8Array(n);
  let o = 0;
  for (const p of parts) { all.set(p, o); o += p.length; }
  return new TextDecoder().decode(all);
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  if (origin && !SITES.has(origin)) return new Response(JSON.stringify({ ok: false, err: "Graj na stronie www.mojajedenastka.pl." }), { status: 403, headers: { "Content-Type": "application/json" } });
  const res = await handle(req);
  if (origin && origin !== SITE) res.headers.set("Access-Control-Allow-Origin", origin);
  return res;
});

async function handle(req: Request): Promise<Response> {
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
    if (!allow(uid, Date.now())) return json({ ok: false, err: "Za dużo zapytań naraz. Odczekaj kilka sekund.", now: Date.now() }, 429);
    if (Number(req.headers.get("content-length") ?? 0) > 100_000) return json({ ok: false, err: "Za duże żądanie." }, 413);
    const raw = await readBody(req, 100_000);
    if (raw === null) return json({ ok: false, err: "Za duże żądanie." }, 413);
    let body: any;
    try { body = JSON.parse(raw); } catch (_) { return json({ ok: false, err: "Nieprawidłowe żądanie." }, 400); }
    let act = body?.a;
    const args = Array.isArray(body?.p) ? body.p : [];
    if (act === "pvp" || act === "trPlay" || act === "pvpClaim") {
      const out = await pvpAction(uid, act, args);
      return json(out, out.ok || out.now ? 200 : 409);
    }
    if (act === "kdStart" || act === "kdPlay") return json(await cardAction(uid, act, args));
    if (act === "lgJoin") return json(await lgJoin(uid, args));
    if (act === "api") return json(await api(uid, args));
    if (act === "asst") return json(await asst(uid, args));
    if (act === "give") return json(await give(uid, args));
    // Nazwa nowego klubu nie może powtarzać nazwy klubu z ligi
    if (act === "found" && typeof args[0] === "string") {
      const { data: taken, error: e } = await admin.rpc("league_name_taken", { p_name: args[0] });
      if (e) throw e;
      if (taken) return json({ ok: false, err: "Ta nazwa klubu jest już zajęta. Wybierz inną.", now: Date.now() });
    }
    // Zmiana nazwy klubu: nowa nazwa nie może należeć do innego klubu, także z innej ligi
    if (act === "ren" && typeof args[0] === "string") {
      const { data: taken, error: e } = await admin.rpc("club_name_taken", { p_name: args[0], p_uid: uid });
      if (e) throw e;
      if (taken) return json({ ok: false, err: "Ta nazwa klubu jest już zajęta. Wybierz inną.", now: Date.now() });
    }
    // Lista graczy, ranking i historia pojedynków: zwykłe odświeżenie stanu plus dane o pojedynkach
    const wantPvp = act === "pvpInfo", wantTop = act === "topInfo", wantLg = act === "lgInfo", wantKd = act === "kdInfo";
    if (wantPvp || wantTop || wantLg || wantKd) act = "sync";
    const clubMove = act === "found" || act === "leave" || act === "ren";

    // Zapis ma numer wersji (rev). Jeśli w trakcie akcji ktoś inny zmienił zapis (druga karta, drugie urządzenie),
    // zapis się nie uda i akcja liczy się od nowa na świeżym stanie. Dzięki temu dwie akcje naraz nie wydadzą tych samych euro.
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: row, error } = await admin.from("players").select("state, rev").eq("user_id", uid).maybeSingle();
      if (error) throw error;
      const now = Date.now();
      const r = G.serve(row ? row.state : null, wantLg ? "sync" : act, wantLg ? [] : args, now);
      if (!r.ok) return json({ ok: false, err: r.err, now });
      if (r.changed && r.state) {
        if (!row) {
          const { error: insertError } = await admin.from("players").insert({ user_id: uid, name: r.state.name, state: r.state, rev: 1, pub: r.card ?? null });
          if (insertError) {
            if (insertError.code === "23505" && /players_name_key/.test(insertError.message ?? "")) {
              return json({ ok: false, err: "Ta nazwa piłkarza jest już zajęta. Wybierz inną.", now });
            }
            if (insertError.code === "23505") continue;
            throw insertError;
          }
        } else {
          const { data: saved, error: saveError } = await admin.from("players")
            .update({ state: r.state, rev: row.rev + 1, updated_at: new Date(now).toISOString(), ...(r.card ? { pub: r.card } : {}) })
            .eq("user_id", uid).eq("rev", row.rev).select("rev");
          if (saveError) throw saveError;
          if (!saved || !saved.length) continue;
        }
      }
      // Przy odczycie ligi serwer dopisuje graczowi nagrody, które baza naliczyła za rozegrane mecze
      let out = r;
      if (wantLg && row && r.state) {
        const { data: inbox, error: e4 } = await admin.rpc("player_inbox", { p_uid: uid, p_after: Number(r.state.rwId) || 0 });
        if (e4) console.error("inbox", e4);
        if (Array.isArray(inbox) && inbox.length) {
          const q = G.pvp("inbox", r.state, inbox, now);
          if (q.ok && (await saveRow(uid, { rev: row.rev + (r.changed ? 1 : 0) }, q.state, now, q.card))) out = { ...q, nav: null, fx: r.fx };
        }
      }
      // Starsze konto bez wizytówki dostaje ją przy pierwszym wejściu do ligi, żeby jego klub mógł zająć miejsce w tabeli
      let lgFresh = clubMove;
      if (wantLg && row && r.card) {
        const { data: up } = await admin.from("players").update({ pub: r.card }).eq("user_id", uid).is("pub", null).select("user_id");
        if (up && up.length) lgFresh = true;
      }
      return json({ ok: true, state: out.view, toasts: out.toasts, nav: out.nav, fx: out.fx, now, v: G.CORE_V, ...(wantPvp && row ? { pvp: await pvpInfo(uid, now) } : {}), ...(wantTop && row ? { top: await topInfo(uid, now) } : {}), ...(wantKd && row ? { kd: await cardInfo(uid, now) } : {}), ...(row && (wantLg || (clubMove && r.changed)) ? { lg: await lgInfo(uid, wantLg ? args[0] : undefined, lgFresh) } : {}) });
    }
    return json({ ok: false, err: "Serwer jest zajęty. Spróbuj ponownie.", now: Date.now() }, 409);
  } catch (e) {
    console.error("game", e);
    return json({ ok: false, err: "Błąd serwera gry. Spróbuj ponownie za chwilę." }, 500);
  }
}
