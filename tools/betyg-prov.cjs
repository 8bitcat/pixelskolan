// node tools/betyg-prov.cjs [BASE=http://localhost:8824/] [bildmapp] – kräver en lokal server för repot.
// ⭐ Betygsfrågan (betyg.js) och 👪 föräldrasidan med «Fler spel från 8bitcat» (flerspel.js), 2026-12-07.
// A: ny spelare (första starten nyss) → ingen fråga. B: 20 dagar och 10 lektioner, fem rätt → en fråga, och inte
// igen direkt efter nästa lektion. C: för få lektioner → ingen. D: en stjärna → ingen. E: appen: föräldrasidan
// har fyra spel med kampanjkod, ingen Pixelskolan, ingen «Hämta»; knappen syns inte i bänken. F: webben: knappen
// «Hämta i App Store» i listen och på föräldrasidan, apple-itunes-app i head. Skärmbilder i bildmappen.
const { createRequire } = require('module');
const req = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json');
const { chromium } = req('playwright');
const BASE = process.argv[2] || 'http://localhost:8824/';
const BILDER = process.argv[3] || null;
const DAG = 864e5;
const MOCK = (app, forst) => `
  localStorage.setItem('pixelskolan_guide', '1');
  ${forst ? `localStorage.setItem('pixelskolan_betyg', JSON.stringify({ forst: Date.now() - ${forst} }));` : ''}
  window.__rev = 0;
  ${app ? `window.Capacitor = { isNativePlatform: () => true, Plugins: {
    InAppReview: { requestReview() { window.__rev++; return Promise.resolve(); } },
    CapacitorUpdater: { notifyAppReady() { return Promise.resolve(); } } } };` : ''}`;
let fel = 0;
const ok = (villkor, text) => { console.log(`${villkor ? '✓' : '✗'} ${text}`); if (!villkor) fel++; };
async function sida(browser, { app = true, forst = 0, size = { width: 1280, height: 800 } } = {}) {
  const page = await browser.newPage({ viewport: size });
  page.errs = []; page.on('pageerror', (e) => page.errs.push(String(e)));
  await page.addInitScript(MOCK(app, forst));
  await page.route('https://8bitcat.github.io/pixelskolan/version.json*', (r) => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ version: '0.0.1', title: 'prov' }) }));
  await page.goto(BASE + 'index.html');
  await page.waitForTimeout(400);
  await page.click('#modal [data-grade="3"]'); await page.waitForTimeout(300);
  await page.fill('#av-name', 'Mira'); await page.click('#modal .av-save'); await page.waitForTimeout(300); await page.click('#modal .dlg-foot .btn-go'); await page.waitForTimeout(300);
  return page;
}
const lektion = async (p, results) => { await p.evaluate((r) => window.__ps.end(r), results || null); await p.waitForTimeout(2200); const n = await p.evaluate(() => window.__rev); await p.evaluate(() => document.querySelector('#modal [data-close]')?.click()); return n; };
(async () => {
  const browser = await chromium.launch();
  { const p = await sida(browser, { forst: 0 }); await p.evaluate(() => window.__ps.lessons(10)); ok(await lektion(p) === 0, 'A: ny spelare får ingen fråga'); ok(!p.errs.length, `A: inga fel ${p.errs.join(' ')}`); await p.close(); }
  { const p = await sida(browser, { forst: 20 * DAG }); await p.evaluate(() => window.__ps.lessons(10));
    ok(await lektion(p) === 1, 'B: efter 20 dagar och 10 lektioner, fem rätt → frågan ställs');
    ok(await lektion(p) === 1, 'B: inte igen efter nästa lektion (120 dagar)');
    const s = await p.evaluate(() => JSON.parse(localStorage.getItem('pixelskolan_betyg'))); ok(s.n === 1 && s.senast > 0, `B: sparat ${JSON.stringify(s)}`); await p.close(); }
  { const p = await sida(browser, { forst: 20 * DAG }); await p.evaluate(() => window.__ps.lessons(2)); ok(await lektion(p) === 0, 'C: för få lektioner → ingen fråga'); await p.close(); }
  { const p = await sida(browser, { forst: 20 * DAG }); await p.evaluate(() => window.__ps.lessons(10)); ok(await lektion(p, ['ok', 'ok', 'ok', 'ok', 'ok']) === 0, 'D: en stjärna → ingen fråga'); await p.close(); }
  // E: föräldrasidan i appen
  for (const [namn, size] of [['ipad', { width: 1180, height: 820 }], ['iphone', { width: 844, height: 390 }]]) {
    const p = await sida(browser, { size });
    await p.click('#sk-below [data-b="help"]'); await p.waitForTimeout(200);
    const knapp = p.locator('#modal .dlg-foot .btn', { hasText: 'För föräldrar' });
    ok(await knapp.count() === 1, `E ${namn}: «För föräldrar» i hjälpen utanför lektionen`);
    await knapp.click(); await p.waitForTimeout(500);
    const lankar = await p.$$eval('#modal .sk-fler-app', (as) => as.map((a) => a.href));
    ok(lankar.length === 4 && lankar.every((h) => /ct=pixelskolan-flerspel/.test(h) && /pt=129555837/.test(h)), `E ${namn}: fyra spel med kampanjkod`);
    ok(!lankar.some((h) => /id6821125548/.test(h)), `E ${namn}: Pixelskolan visas inte`);
    ok(await p.locator('#modal .sk-hamta').count() === 0, `E ${namn}: ingen «Hämta i App Store» i appen`);
    const bilder = await p.$$eval('#modal .sk-fler-app img', (im) => im.map((i) => i.complete && i.naturalWidth));
    ok(bilder.length === 4 && bilder.every((w) => w === 120), `E ${namn}: ikonerna laddade lokalt ${bilder}`);
    if (BILDER) await p.screenshot({ path: `${BILDER}/foraldrar-${namn}.png` });
    await p.evaluate(() => document.querySelector('#modal [data-close]')?.click());
    ok(await p.locator('#sk-below .sk-as').count() === 0, `E ${namn}: ingen App Store-knapp i listen i appen`);
    await p.click('#sk-below [data-b="sit"]');
    for (let i = 0; i < 40 && !(await p.evaluate(() => window.__ps.state().seated)); i++) await p.waitForTimeout(250);
    await p.click('#sk-below [data-b="help"]'); await p.waitForTimeout(200);
    ok(await p.locator('#modal .dlg-foot .btn', { hasText: 'För föräldrar' }).count() === 0, `E ${namn}: inte i hjälpen mitt i lektionen`);
    ok(!p.errs.length, `E ${namn}: inga fel ${p.errs.join(' ')}`);
    await p.close();
  }
  // F: webben
  for (const [namn, size] of [['dator', { width: 1280, height: 800 }], ['mobil', { width: 844, height: 390 }]]) {
    const p = await sida(browser, { app: false, size });
    ok(await p.$eval('meta[name="apple-itunes-app"]', (m) => m.content) === 'app-id=6821125548', `F ${namn}: apple-itunes-app i head`);
    const a = p.locator('#sk-below a.sk-as');
    ok(await a.count() === 1 && /ct=pixelskolan-webb/.test(await a.getAttribute('href')) && await a.isVisible(), `F ${namn}: synlig App Store-knapp i listen`);
    const bx = await a.boundingBox(); ok(bx && bx.x >= 0 && bx.x + bx.width <= size.width && bx.y + bx.height <= size.height, `F ${namn}: knappen ryms ${JSON.stringify(bx)}`);
    if (BILDER) await p.screenshot({ path: `${BILDER}/webb-${namn}.png` });
    await p.click('#sk-below [data-b="help"]'); await p.waitForTimeout(200);
    await p.locator('#modal .dlg-foot .btn', { hasText: 'För föräldrar' }).click(); await p.waitForTimeout(300);
    ok(/ct=pixelskolan-webb/.test(await p.locator('#modal .sk-hamta').getAttribute('href')), `F ${namn}: «Hämta i App Store» på föräldrasidan`);
    ok(!p.errs.length, `F ${namn}: inga fel ${p.errs.join(' ')}`);
    await p.close();
  }
  await browser.close();
  console.log(fel ? `${fel} FEL` : 'ALLT GRÖNT');
  process.exit(fel ? 1 : 0);
})();
