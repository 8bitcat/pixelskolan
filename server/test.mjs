// Test mot den driftsatta servern (pixelskolan.8bitcat.io): sparar en påhittad pushkod, kollar larmets plan vid olika
// tider och steg, skickar en notis till den påhittade koden (Apple ska svara BadDeviceToken = nyckeln och JWT:n godtas,
// koden okänd), provar nyheten och städar bort koden. Nyckeln läses ur C:/Users/palss/.secrets/pixelskolan-test.txt.
//   node server/test.mjs
import fs from 'node:fs';
import crypto from 'node:crypto';

const URL = process.env.PS_SERVER || 'https://pixelskolan.8bitcat.io';
const nyckel = fs.readFileSync('C:/Users/palss/.secrets/pixelskolan-test.txt', 'utf8').trim();
const post = async (p, body) => { const r = await fetch(URL + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, ...(await r.json()) }; };
let fel = 0;
const check = (ok, what) => { console.log((ok ? 'OK   ' : 'FEL  ') + what); if (!ok) fel++; };
const har = (r, tok) => (r.plan || []).some((p) => p.token === tok);

const tok = crypto.randomBytes(32).toString('hex');
check((await post('/token', { token: 'xyz', tz: 0 })).status === 400, 'trasig kod nekas');
check((await post('/token', { token: tok, tz: -60 })).ok, 'koden sparas (svensk vintertid, tz -60)');
const g = await (await fetch(URL + '/')).json();
check(g.ok && g.koder >= 1, `GET / svarar (${g.koder} koder)`);
// klockan h:30 svensk tid (UTC+1) om n dagar
const vid = (n, h) => { const d = new Date(); d.setUTCDate(d.getUTCDate() + n); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h - 1, 30); };
check(!har(await post('/test/plan', { nyckel, nu: Date.now() }), tok), 'nyss sedd: ingen notis');
check(!har(await post('/test/plan', { nyckel, nu: vid(2, 16) }), tok), 'tyst i 2 dagar: ingen notis');
const p3 = await post('/test/plan', { nyckel, nu: vid(4, 16) });
check(har(p3, tok) && p3.plan.find((p) => p.token === tok).steg === 0, 'tyst i 3–4 dagar, 16:30 hos telefonen: notis nr 1');
check(har(await post('/test/plan', { nyckel, nu: vid(4, 17) }), tok), 'tyst i 3–4 dagar, 17:30: notis nr 1');
check(!har(await post('/test/plan', { nyckel, nu: vid(4, 19) }), tok), 'tyst i 3–4 dagar, 19:30: ingen (bara 16–18)');
check(!har(await post('/test/plan', { nyckel, nu: vid(4, 10) }), tok), 'tyst i 3–4 dagar, 10:30: ingen (skoltid)');
check((await post('/test/plan', { nyckel: 'fel', nu: vid(4, 16) })).status === 403, 'fel testnyckel nekas');
for (const s of [0, 1, 2]) {
  const a = (await post('/test/skicka', { nyckel, token: tok, steg: s })).apple;
  check(a.status === 400 && a.reason === 'BadDeviceToken', `steg ${s + 1}: Apple godtar JWT:n (svar ${a.status} ${a.reason})`);
}
const prov = await post('/admin/nyhet', { nyckel, id: 'test-nyhet', titel: 'Test', text: 'Prov', prov: true });
check(prov.ok && prov.prov && prov.mottagare >= 1, `nyheten (prov): ${prov.mottagare} mottagare, ${prov.nuDagtid} nu på dagtid`);
check((await post('/admin/nyhet', { nyckel, id: 'X Y', titel: 'a', text: 'b' })).status === 400, 'nyhet med trasigt id nekas');
check((await post('/token', { token: tok, tz: -60, on: false })).av === true, 'on: false tar bort koden');
check((await post('/test/stada', { nyckel, tokens: [tok] })).borttagna === 0, 'koden var redan borta');
console.log(fel ? `SERVERTEST UNDERKÄNT (${fel})` : 'SERVERTEST GODKÄNT');
process.exit(fel ? 1 : 0);
