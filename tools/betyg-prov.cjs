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
    // ipad: tjänsten svarar (med Pixelskolan, Imperium 9+ och påhittade 9+ och 12+ som ska sållas bort; Cafe Tycoon 4+ finns inte i ALDER_OK men ska med); iphone: inget nät
    const ik = 'https://is1-ssl.mzstatic.com/image/thumb/x/512x512bb.jpg', u = (id) => `https://apps.apple.com/se/app/id${id}?pt=129555837&ct=pixelskolan-flerspel&mt=8`;
    await p.route('https://*.mzstatic.com/**', (r) => r.fulfill({ path: require('path').join(__dirname, '..', 'assets', 'flerspel', 'pixelcity.png') }));
    await p.route('https://appar.8bitcat.io/**', (r) => namn === 'iphone' ? r.abort() : r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ appar: [
      { id: '6846673422', bundle: 'io.eightbitcat.pixelpizza', alder: '4+', namn: 'Pizzeria Tycoon: Pixel Pizza', genre: 'Casual', ikon: ik, url: u('6846673422') },
      { id: '9990000017', bundle: 'io.eightbitcat.vuxenspel', alder: '12+', namn: 'Vuxenspel', genre: 'Action', ikon: ik, url: u('9990000017') },
      { id: '6840295031', bundle: 'io.eightbitcat.imperium', alder: '9+', namn: 'Imperium', genre: 'Strategi', ikon: ik, url: u('6840295031') },
      { id: '6818844405', bundle: 'io.eightbitcat.pixelcity', alder: '4+', namn: 'Pixelcity', genre: 'Simulering', ikon: ik, url: u('6818844405') },
      { id: '6821125548', bundle: 'io.eightbitcat.pixelskolan', alder: '4+', namn: 'Pixelskolan', genre: 'Utbildning', ikon: ik, url: u('6821125548') },
      { id: '6841989640', bundle: 'io.eightbitcat.momiji', alder: '4+', namn: 'Momiji', genre: 'Utbildning', ikon: ik, url: u('6841989640') },
      { id: '6846571385', bundle: 'io.eightbitcat.cafetycoon', alder: '4+', namn: 'Cafe Tycoon', genre: 'Simulering', ikon: ik, url: u('6846571385') },
      { id: '9990000009', bundle: 'io.eightbitcat.pixelpizza2', alder: '9+', namn: 'Nio plus', genre: 'Casual', ikon: ik, url: u('9990000009') },
    ] }) }));
    await p.click('#sk-below [data-b="help"]'); await p.waitForTimeout(200);
    const knapp = p.locator('#modal .dlg-foot .btn', { hasText: 'För föräldrar' });
    ok(await knapp.count() === 1, `E ${namn}: «För föräldrar» i hjälpen utanför lektionen`);
    await knapp.click(); await p.waitForTimeout(500);
    ok(await p.locator('#modal .sk-fler-app').count() === 0, `E ${namn}: inga App Store-länkar på föräldrasidan före spärren`);
    ok(await p.locator('#modal .sk-hamta').count() === 0, `E ${namn}: ingen «Hämta i App Store» i appen`);
    if (BILDER) await p.screenshot({ path: `${BILDER}/foraldrar-${namn}.png` });
    // 🎮 Fler spel → föräldraspärren (2026-12-15): fel svar stoppar, rätt svar visar listan
    await p.locator('#modal .dlg-foot .btn', { hasText: 'Fler spel' }).click(); await p.waitForTimeout(300);
    const fraga = await p.locator('#modal .sk-big').textContent();
    const [, x, y] = fraga.match(/(\d+) · (\d+)/);
    await p.fill('#modal .sk-sparr', '1'); await p.locator('#modal .dlg-foot .btn', { hasText: 'Fortsätt' }).click(); await p.waitForTimeout(200);
    ok(await p.locator('#modal .sk-sparr-fel').isVisible() && await p.locator('#modal .sk-fler-app').count() === 0, `E ${namn}: fel svar i spärren → ingen lista`);
    if (BILDER) await p.screenshot({ path: `${BILDER}/sparr-${namn}.png` });
    await p.fill('#modal .sk-sparr', String(x * y)); await p.locator('#modal .dlg-foot .btn', { hasText: 'Fortsätt' }).click(); await p.waitForTimeout(800);
    const lankar = await p.$$eval('#modal .sk-fler-app', (as) => as.map((a) => a.href));
    ok(lankar.length > 0 && lankar.every((h) => /^https:\/\/apps\.apple\.com\/.*id\d+/.test(h) && /ct=pixelskolan-flerspel/.test(h)), `E ${namn}: App Store-länkar med kampanjkod (${lankar.length})`);
    ok(!lankar.some((h) => /id6821125548|id6840295031|id999000001?[79]/.test(h)), `E ${namn}: varken Pixelskolan, 9+ eller 12+`);
    if (namn === 'ipad') ok(lankar.some((h) => /id6846673422/.test(h)) && lankar.some((h) => /id6846571385/.test(h)) && lankar.length === 4, `E ${namn}: den hämtade listan sållad på alder (Pixel Pizza och Cafe Tycoon med, 4 st)`);
    else {
      const bilder = await p.$$eval('#modal .sk-fler-app img', (im) => im.map((i) => i.complete && i.naturalWidth));
      ok(lankar.length === 3 && bilder.every((w) => w === 120), `E ${namn}: utan nät den inbyggda listan med egna ikoner ${bilder}`);
    }
    if (BILDER) await p.screenshot({ path: `${BILDER}/flerspel-${namn}.png` });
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
