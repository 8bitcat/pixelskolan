// Prov för servernotiserna och välkommen tillbaka-gåvan (notiser.js, grundregel 5 och bonus 15):
//   node tools/push-prov.cjs [BASE]
// A: gåvan – borta 4 dagar ger 300 kr och ett besked, en omstart direkt efter ger inget, borta 1 dag ger inget.
// B: appen (låtsad Capacitor med LocalNotifications + PushNotifications): påminnelserna på → register(), pushkoden
//    skickas till pixelskolan.8bitcat.io/token med on: true och tidszon, och bara dag 2 läggs lokalt.
//    Påminnelserna av → /token med on: false. Inga anrop släpps ut på nätet.
// C: webben (ingen Capacitor): inget anrop till servern.
const { createRequire } = require('module');
const req = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json');
const { chromium } = req('playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:8824/';
let fel = 0;
const ok = (villkor, text) => { console.log(`${villkor ? '✓' : '✗'} ${text}`); if (!villkor) fel++; };
// sidan skriver «senast» när den göms (även vid omladdning), så provets tid läggs in före sidans skript
const INIT = `localStorage.setItem('pixelskolan_guide','1'); addEventListener('load',()=>localStorage.setItem('pixelskolan_guide','1'));
  { const v = sessionStorage.getItem('prov_senast'); if (v) { localStorage.setItem('pixelskolan_senast', v); sessionStorage.removeItem('prov_senast'); } }`;
const NATIV = `(() => {
  const ls = {}; window.__mock = { register: 0, schedule: [], lyss: ls };
  const lyssna = (n, f) => { ls[n] = f; return Promise.resolve({ remove() {} }); };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {
    LocalNotifications: { checkPermissions: async () => ({ display: 'granted' }), requestPermissions: async () => ({ display: 'granted' }),
      cancel: async () => {}, schedule: async (o) => { window.__mock.schedule.push(o.notifications.map((n) => n.id)); }, addListener: lyssna },
    PushNotifications: { checkPermissions: async () => ({ receive: 'granted' }), requestPermissions: async () => ({ receive: 'granted' }),
      register: async () => { window.__mock.register++; setTimeout(() => ls.registration && ls.registration({ value: 'ab'.repeat(32) }), 50); }, addListener: lyssna },
  } };
})();`;
async function skapa(p, g, namn) {
  await p.waitForSelector(`#modal [data-grade="${g}"]`); await p.click(`#modal [data-grade="${g}"]`); await p.waitForTimeout(300);
  await p.fill('#av-name', namn); await p.click('#modal .av-save'); await p.waitForTimeout(300); await p.click('#modal .dlg-foot .btn-go'); await p.waitForTimeout(700);
}
const pengar = (p) => p.evaluate(() => window.__ps.state().money);
(async () => {
  const browser = await chromium.launch();
  // ---------- A: gåvan ----------
  {
    const p = await browser.newPage({ viewport: { width: 844, height: 390 } }); p.errs = []; p.on('pageerror', (e) => p.errs.push(String(e)));
    await p.addInitScript(INIT); await p.goto(BASE + 'index.html'); await p.waitForTimeout(600);
    await skapa(p, 3, 'Mira');
    const fore = await pengar(p);
    ok(await p.evaluate(() => !!localStorage.getItem('pixelskolan_senast')), 'A: ny elev får en starttid (ingen gåva)');
    await p.evaluate(() => sessionStorage.setItem('prov_senast', String(Date.now() - 4 * 864e5)));
    await p.reload(); await p.waitForTimeout(3200);
    const efter = await pengar(p);
    const besked = await p.evaluate(() => document.body.innerText.match(/Välkommen tillbaka![^\n]*/)?.[0] || '');
    ok(efter === fore + 300, `A: borta 4 dagar ger 300 kr (${fore} → ${efter})`);
    ok(/ger dig 300 kr till gallerian/.test(besked), `A: beskedet «${besked}»`);
    await p.screenshot({ path: 'docs/push-1.5/01-gava.png' });
    await p.reload(); await p.waitForTimeout(3200);
    ok(await pengar(p) === efter, 'A: en omstart direkt efter ger ingen gåva');
    await p.evaluate(() => sessionStorage.setItem('prov_senast', String(Date.now() - 1 * 864e5)));
    await p.reload(); await p.waitForTimeout(3200);
    ok(await pengar(p) === efter, 'A: borta 1 dag ger ingen gåva');
    ok(!p.errs.length, `A: inga sidfel ${p.errs.join(' | ')}`);
    await p.close();
  }
  // ---------- B: appen med servernotiser ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
    const anrop = [];
    await ctx.route('https://pixelskolan.8bitcat.io/**', async (r) => { anrop.push({ url: r.request().url(), body: JSON.parse(r.request().postData() || '{}') }); await r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}', headers: { 'access-control-allow-origin': '*' } }); });
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(String(e)));
    await p.addInitScript(INIT); await p.addInitScript(NATIV);
    await p.goto(BASE + 'index.html'); await p.waitForTimeout(600);
    await skapa(p, 3, 'Mira');
    await p.evaluate(() => localStorage.setItem('pixelskolan_notiser', 'pa'));
    await p.reload(); await p.waitForTimeout(2500);
    const m = await p.evaluate(() => window.__mock);
    ok(m.register >= 1, `B: påminnelserna på → register() (${m.register})`);
    const tok = anrop.filter((a) => a.url.endsWith('/token'));
    ok(tok.length >= 1 && tok.at(-1).body.on === true && tok.at(-1).body.token === 'ab'.repeat(32) && typeof tok.at(-1).body.tz === 'number', `B: pushkoden till servern (${tok.length} anrop, on: ${tok.at(-1)?.body.on}, tz: ${tok.at(-1)?.body.tz})`);
    ok(Object.keys(tok.at(-1)?.body || {}).sort().join(',') === 'on,token,tz', `B: bara token, tz och on skickas (${Object.keys(tok.at(-1)?.body || {}).join(',')})`);
    ok(await p.evaluate(() => localStorage.getItem('pixelskolan_push')) === 'ab'.repeat(32), 'B: pushkoden sparas (delad nyckel)');
    ok(m.schedule.length && JSON.stringify(m.schedule.at(-1)) === '[4101]', `B: med servernotiser läggs bara dag 2 lokalt (${JSON.stringify(m.schedule.at(-1))})`);
    anrop.length = 0;
    await p.evaluate(() => localStorage.setItem('pixelskolan_notiser', 'av'));
    await p.reload(); await p.waitForTimeout(2000);
    const av = anrop.filter((a) => a.url.endsWith('/token'));
    ok(av.length >= 1 && av.every((a) => a.body.on === false), `B: påminnelserna av → on: false (${av.length} anrop)`);
    ok(!p.errs.length, `B: inga sidfel ${p.errs.join(' | ')}`);
    await ctx.close();
  }
  // ---------- C: webben ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
    const anrop = [];
    await ctx.route('https://pixelskolan.8bitcat.io/**', (r) => { anrop.push(r.request().url()); r.abort(); });
    const p = await ctx.newPage();
    await p.addInitScript(INIT); await p.goto(BASE + 'index.html'); await p.waitForTimeout(600);
    await skapa(p, 2, 'Leo');
    await p.evaluate(() => localStorage.setItem('pixelskolan_notiser', 'pa'));
    await p.reload(); await p.waitForTimeout(2000);
    ok(anrop.length === 0, `C: webben skickar inget till servern (${anrop.length})`);
    await ctx.close();
  }
  await browser.close();
  console.log(fel ? `UNDERKÄNT (${fel})` : 'ALLT OK');
  process.exit(fel ? 1 : 0);
})();
