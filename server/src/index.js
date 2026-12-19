// Pixelskolan – servern (Cloudflare Worker + en SQLite-Durable Object + larm varje timme, gratisnivån).
// Grundregel 5 (servernotiser) och bonus 15 («vi saknar dig»), i en barnapp:
//   • Appen (notiser.js) skickar telefonens pushkod hit vid start och varje gång appen kommer fram, men bara när
//     påminnelserna är på (frågan i rasten, av/på på föräldrasidan).
//   • Har ingen lektion startats på 3, 7 och 14 dagar skickas en notis från fröken (med en välkommen tillbaka-gåva i
//     appen), klockan 16–18 i telefonens egen tid. Efter den tredje är det tyst. Spelnotiser, aldrig reklam (4.5.4).
//   • En vuxen kan skicka en nyhet till alla (E6, t.ex. «Ny årskurs öppen»), med tools/push-nyhet.mjs.
// Inget konto, inget namn, ingen kompisfunktion: bara pushkoden, tidszonen och när appen senast öppnades.
// En kod som varit tyst i 5 veckor glöms helt.
//
//   POST /token {token, tz, on}            → sparar koden (tz = getTimezoneOffset i minuter), sedd = nu, steg = 0;
//                                            on: false (påminnelserna avstängda) → koden tas bort
//   POST /av {token}                       → tar bort koden
//   POST /test/plan {nyckel, nu?}          → vilka koder larmet skulle skicka till vid tiden `nu` (skickar inget)
//   POST /test/skicka {nyckel, token, steg?} → skickar en kom-tillbaka-notis till en kod och svarar med Apples svar
//   POST /test/stada {nyckel, tokens:[]}   → tar bort testkoder
//   POST /admin/nyhet {nyckel, id, titel, text, tyst?, prov?}
//                                          → nyheten till alla koder (tyst = bara de som inte öppnat appen på så
//                                            många dagar). Högst 45 per anrop (gratisnivåns gräns för utgående anrop),
//                                            bara 9–19 i telefonens tid; anropa igen tills kvar = 0. prov: räknar bara.
//   GET  /                                 → {ok, tjanst, koder}
// Hemligheter: APNS_KEY (Apples .p8), TEST_NYCKEL. Variabler: TEAM_ID, APNS_KEY_ID, TOPIC.
import { DurableObject } from 'cloudflare:workers';

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type' };
const svar = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS } });
const TOKEN_RE = /^[0-9a-f]{64,200}$/i;
const H = 3600e3, DAG = 24 * H;
export const STEG = [3 * DAG, 7 * DAG, 14 * DAG];   // tyst så länge → notis nr 1, 2, 3
const GLOM = 35 * DAG, PER_ANROP = 45;

// En text per steg, neutral och om skolan: inga köp, rabatter, pengar eller gåvor nämns (barnapp, 4.5.4 och 1.3).
// Gåvan ges ändå i appen (notiser.js) när barnet kommer tillbaka efter minst 3 dagar.
export const TEXT = [
  { title: 'Fröken undrar var du är! 🍎', body: 'Dagens uppdrag väntar i Pixelskolan. Fröken har en ny uppgift åt dig.' },
  { title: 'Klassen saknar dig! 🐹', body: 'Husdjuret i klassrummet undrar var du är. Kom och räkna en lektion med klassen.' },
  { title: 'Det var länge sedan! 📚', body: 'Fröken har en ny uppgift åt dig i Pixelskolan. En lektion tar bara fem minuter.' },
];
// telefonens lokala timme: tz = Date.getTimezoneOffset() (minuter, UTC − lokal)
export const lokalTimme = (nu, tz) => new Date(nu - (tz || 0) * 60000).getUTCHours();

// ---------- APNs (samma upplägg som Toy Tycoon, Santa Surfer och Earn Your Time) ----------
let jwt = null, jwtT = 0;
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function apnsJwt(env) {
  const s = Math.floor(Date.now() / 1000);
  if (jwt && s - jwtT < 50 * 60) return jwt;
  const pem = String(env.APNS_KEY || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const h = enc({ alg: 'ES256', kid: env.APNS_KEY_ID }), k = enc({ iss: env.TEAM_ID, iat: s });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${h}.${k}`));
  jwt = `${h}.${k}.${b64u(sig)}`; jwtT = s;
  return jwt;
}
async function skickaPush(env, token, { title, body, typ, collapse }) {
  if (!env.APNS_KEY) return { status: 0, reason: 'ingen APNS_KEY' };
  const r = await fetch(`https://api.push.apple.com/3/device/${token}`, {
    method: 'POST',
    headers: {
      authorization: `bearer ${await apnsJwt(env)}`, 'apns-topic': env.TOPIC, 'apns-push-type': 'alert', 'apns-priority': '5',
      'apns-expiration': String(Math.floor(Date.now() / 1000) + 6 * 3600), 'apns-collapse-id': collapse || typ, 'content-type': 'application/json',
    },
    body: JSON.stringify({ aps: { alert: { title, body }, sound: 'default' }, typ }),
  });
  if (r.status === 200) return { status: 200 };
  const f = await r.json().catch(() => ({}));
  return { status: r.status, reason: f.reason || '' };
}
const borta = (r) => r.status === 410 || /BadDeviceToken|DeviceTokenNotForTopic|Unregistered/.test(r.reason || '');
const tillbakaText = (steg) => ({ ...TEXT[Math.max(0, Math.min(TEXT.length - 1, steg))], typ: 'tillbaka', collapse: 'tillbaka' });

const hubOf = (env) => env.HUB.get(env.HUB.idFromName('hub'));
async function tillbaka(env, nu = Date.now(), hub = hubOf(env)) {
  const lista = await hub.plan(nu);
  const res = await Promise.all(lista.map((p) => skickaPush(env, p.token, tillbakaText(p.steg)).catch((e) => ({ status: 0, reason: String(e) }))));
  await hub.skickat(lista.filter((p, i) => res[i].status === 200).map((p) => p.token), nu);
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hub.glom(bort);
  return { skickade: res.filter((r) => r.status === 200).length, borttagna: bort.length, fel: res.filter((r) => r.status !== 200 && !borta(r)).length };
}
async function nyhet(env, hub, d, nu = Date.now()) {
  const id = String(d.id || '').slice(0, 40), titel = String(d.titel || '').slice(0, 60), text = String(d.text || '').slice(0, 180);
  if (!/^[a-z0-9-]{3,40}$/.test(id) || !titel || !text) return { ok: false, fel: 'id (a-z0-9-), titel och text behövs' };
  const tyst = Math.max(0, Math.min(60, +d.tyst || 0));
  const alla = await hub.nyhetLista(id, nu - tyst * DAG);
  const nuDag = alla.filter((p) => { const h = lokalTimme(nu, p.tz); return h >= 9 && h < 19; });
  if (d.prov) return { ok: true, prov: true, mottagare: alla.length, nuDagtid: nuDag.length };
  const lista = nuDag.slice(0, PER_ANROP);
  const res = await Promise.all(lista.map((p) => skickaPush(env, p.token, { title: titel, body: text, typ: 'nyhet', collapse: id }).catch((e) => ({ status: 0, reason: String(e) }))));
  await hub.nyhetSkickad(lista.filter((p, i) => res[i].status === 200 || borta(res[i])).map((p) => p.token), id);
  const bort = lista.filter((p, i) => borta(res[i])).map((p) => p.token);
  if (bort.length) await hub.glom(bort);
  return { ok: true, skickade: res.filter((r) => r.status === 200).length, borttagna: bort.length, fel: res.filter((r) => r.status !== 200 && !borta(r)).length, kvar: alla.length - lista.length };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method === 'GET' && url.pathname === '/') return svar({ ok: true, tjanst: 'Pixelskolan', koder: await hubOf(env).antal() });
    if (req.method !== 'POST') return svar({ ok: false, fel: 'bara POST' }, 405);
    let d;
    try { d = await req.json(); } catch { return svar({ ok: false, fel: 'trasig JSON' }, 400); }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return svar({ ok: false, fel: 'trasig JSON' }, 400);
    const hub = hubOf(env);
    if (url.pathname.startsWith('/test/') || url.pathname.startsWith('/admin/')) {
      if (!env.TEST_NYCKEL || String(d.nyckel || '') !== env.TEST_NYCKEL) return svar({ ok: false, fel: 'fel nyckel' }, 403);
      if (url.pathname === '/test/plan') return svar({ ok: true, plan: (await hub.plan(+d.nu || Date.now())).map((p) => ({ token: p.token, steg: p.steg })) });
      if (url.pathname === '/test/skicka') {
        const tok = String(d.token || '');
        if (!TOKEN_RE.test(tok)) return svar({ ok: false, fel: 'token' }, 400);
        return svar({ ok: true, apple: await skickaPush(env, tok, tillbakaText(d.steg | 0)) });
      }
      if (url.pathname === '/test/stada') return svar({ ok: true, borttagna: await hub.glom((Array.isArray(d.tokens) ? d.tokens : []).map(String).filter((t) => TOKEN_RE.test(t))) });
      if (url.pathname === '/admin/nyhet') { const r = await nyhet(env, hub, d); return svar(r, r.ok ? 200 : 400); }
      return svar({ ok: false, fel: 'okänd adress' }, 404);
    }
    const token = String(d.token || '');
    if (!TOKEN_RE.test(token)) return svar({ ok: false, fel: 'token' }, 400);
    if (url.pathname === '/token') {
      if (d.on === false) { await hub.glom([token]); return svar({ ok: true, av: true }); }
      const tz = Math.max(-840, Math.min(720, Math.round(+d.tz || 0)));
      await hub.spara(token, tz, Date.now());
      return svar({ ok: true });
    }
    if (url.pathname === '/av') { await hub.glom([token]); return svar({ ok: true }); }
    return svar({ ok: false, fel: 'okänd adress' }, 404);
  },
};

// ---------- Hubben: pushkoderna i SQLite ----------
// koder  token, tz (minuter), sedd (ms, senast appen öppnades), steg (antal kom-tillbaka-notiser sedan dess),
//        skickat (ms, senaste kom-tillbaka-notis), nyhet (id på senaste nyheten koden fått)
export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS koder (token TEXT PRIMARY KEY, tz INTEGER NOT NULL, sedd INTEGER NOT NULL,
        steg INTEGER NOT NULL DEFAULT 0, skickat INTEGER, nyhet TEXT);
      CREATE INDEX IF NOT EXISTS koder_sedd ON koder (sedd);`);
  }
  // Kontots fem gratis cron-triggers är slut (Cloudflare 10072), så hubben väcker sig själv varje timme.
  async alarm() {
    try { await tillbaka(this.env, Date.now(), this); }
    finally { if (this.antal() > 0) await this.ctx.storage.setAlarm(Date.now() + H); }
  }
  antal() { return this.sql.exec('SELECT COUNT(*) AS n FROM koder').one().n; }
  async spara(token, tz, nu) {
    if ((await this.ctx.storage.getAlarm()) == null) await this.ctx.storage.setAlarm(Date.now() + H);
    this.sql.exec(`INSERT INTO koder (token, tz, sedd, steg) VALUES (?, ?, ?, 0)
      ON CONFLICT(token) DO UPDATE SET tz = excluded.tz, sedd = excluded.sedd, steg = 0`, token, tz, nu);
  }
  glom(tokens) { let n = 0; for (const t of tokens) n += this.sql.exec('DELETE FROM koder WHERE token = ?', t).rowsWritten; return n; }
  skickat(tokens, nu) { for (const t of tokens) this.sql.exec('UPDATE koder SET steg = steg + 1, skickat = ? WHERE token = ?', nu, t); }
  // vilka som ska få en kom-tillbaka-notis nu: tyst i 3/7/14 dagar för steg 0/1/2, högst en om dygnet,
  // klockan 16–18 hos dem. Högst 45 per varv (gratisnivån); resten tas nästa timme.
  plan(nu) {
    this.sql.exec('DELETE FROM koder WHERE sedd < ?', nu - GLOM);
    return this.sql.exec(`SELECT token, tz, steg FROM koder
        WHERE ((steg = 0 AND sedd < ?) OR (steg = 1 AND sedd < ?) OR (steg = 2 AND sedd < ?))
          AND (skickat IS NULL OR skickat < ?)
        ORDER BY sedd LIMIT 500`, nu - STEG[0], nu - STEG[1], nu - STEG[2], nu - 20 * H).toArray()
      .filter((r) => { const h = lokalTimme(nu, r.tz); return h >= 16 && h < 18; })
      .slice(0, PER_ANROP);
  }
  nyhetLista(id, seddFore) {
    return this.sql.exec('SELECT token, tz FROM koder WHERE (nyhet IS NULL OR nyhet != ?) AND sedd <= ? ORDER BY sedd', id, seddFore).toArray();
  }
  nyhetSkickad(tokens, id) { for (const t of tokens) this.sql.exec('UPDATE koder SET nyhet = ? WHERE token = ?', id, t); }
}
