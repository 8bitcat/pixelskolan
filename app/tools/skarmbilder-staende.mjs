// Stående App Store-bilder med rubrik (2026-12-07, steg 2 för fler nedladdningar): de tre första bilderna avgör om
// föräldern öppnar sidan i sökträffen. Varje bild = en stor rubrik (3–6 ord) och två riktiga spelbilder staplade.
//   1. spelbilderna tas i appens läge (liggande 16:10, ×2) – bara spelrutan (#frame)
//   2. bilderna sätts ihop som en HTML-sida i exakt Apples storlek och fotograferas:
//      iPhone 6,3" 1206×2622 och iPad 13" 2064×2752 (stående)
//   node app/tools/skarmbilder-staende.mjs   → app/store/staende/{iphone,ipad}-N.png (+ spel/*.png)
// Kräver en lokal server för repot på 8824 (PORT=…).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json');
const { chromium } = require('playwright');

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(APP, '..');
const PORT = process.env.PORT || 8824;
const OUT = path.join(APP, 'store', 'staende'), SPEL = path.join(OUT, 'spel');
fs.mkdirSync(SPEL, { recursive: true });

// rubrik, underrad och de två spelbilderna (ordningen = ordningen i App Store)
// 17 dec (rapporten p1): rubrikerna säger vad barnet gör, de tre första avgör om föräldern öppnar sidan
const BILDER = [
  { rubrik: 'Gångertabellen som i läxan', under: 'Upprepad addition och tabellerna, precis som läxbladet', spel: ['ganger', 'nivaer'] },
  { rubrik: 'Skriv svaret på tavlan', under: 'Uppställning och klockan med riktiga knappar', spel: ['uppstallning', 'klockan'] },
  { rubrik: 'Stjärnorna blir pengar i gallerian', under: 'Fem uppgifter, sedan rast med riktiga butiker', spel: ['rast', 'galleria'] },
  { rubrik: 'Veckans ord och läxa', under: 'Fröken läser upp stavningsorden, och föräldern ser veckans rapport', spel: ['forhor', 'rapport'] },
  { rubrik: 'Åk 2, 3 och 4: 200 nivåer', under: 'Matte, gånger, klockan, svenska, engelska och NO/SO', spel: ['svenska', 'lasning'] },
  { rubrik: 'Shoppa för stjärnorna', under: 'Smycken, väskor, cheerdräkter och möbler till ditt rum', spel: ['dromland', 'heja'] },
];

const browser = await chromium.launch();
if (!process.argv.includes('--bara-satt')) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true }; localStorage.setItem('pixelskolan_guide', '1'); });   // appens läge, utan guiden
  page.on('pageerror', (e) => console.log('sidfel:', e.message));
  const wait = (ms) => page.waitForTimeout(ms);
  const st = () => page.evaluate(() => window.__ps.state());
  // bara spelbilden (canvasens ruta, 16:9) – dialogerna och lektionsrutan ligger ovanpå den
  const shot = async (namn) => { await wait(400); const r = await page.locator('#room').boundingBox(); await page.screenshot({ path: path.join(SPEL, namn + '.png'), clip: r }); console.log('spel', namn); };
  const typeAns = async (s) => { for (const c of s) await page.evaluate((k) => window.__ps.type(k), c); };
  const pickQ = async (tab, lvl, ok) => { for (let i = 0; i < 60; i++) { await page.evaluate(([t, l]) => window.__ps.lvl(t, l), [tab, lvl]); if (await page.evaluate(ok)) return; } };

  await page.goto(`http://localhost:${PORT}/index.html`); await wait(1500);
  await page.click('#modal [data-grade="3"]'); await wait(400);
  await page.fill('#av-name', 'Mira'); await page.click('#modal .av-save'); await wait(500);
  await page.click('#modal .dlg-foot .btn-go'); await wait(900);
  await page.evaluate(() => window.__ps.give(2350));
  await page.click('#sk-below [data-b="sit"]'); await wait(4800);

  await pickQ('ganger', 5, () => { const q = window.__ps.q(); return !!q.visual?.groups && q.visual.groups >= 3 && q.visual.groups <= 6; });
  await typeAns(String(await page.evaluate(() => window.__ps.q().ans)));
  await shot('ganger');
  await pickQ('matte', 7, () => true);
  await typeAns([...String(await page.evaluate(() => window.__ps.q().ans))].reverse().join('').slice(0, 2));
  await shot('uppstallning');
  await pickQ('klocka', 7, () => window.__ps.state().input === 'clock');   // Ställ klockan
  await shot('klockan');
  await pickQ('svenska', 3, () => window.__ps.q().ans.length <= 6);
  await typeAns((await page.evaluate(() => window.__ps.q().ans)).toUpperCase());
  await shot('svenska');
  // nivåkartan (Gånger åk 3) med några stjärnor
  await page.evaluate(() => window.__ps.lvl('matte', 1));
  await page.locator('#skolpanel button', { hasText: 'Nivåer' }).first().click().catch(() => {});
  await wait(500);
  await shot('nivaer');
  await page.evaluate(() => document.querySelector('#modal [data-close]')?.click()); await wait(300);
  // läsförståelsen: sista nivån i svenska öppnar boken
  const nSv = await page.evaluate(() => window.__ps.levels().svenska);
  await page.evaluate((n) => window.__ps.lvl('svenska', n - 2), nSv); await wait(1200);
  await shot('lasning');
  await page.evaluate(() => document.querySelector('#modal [data-close]')?.click()); await wait(300);
  // rasten: fem rätt på matte nivå 1
  await page.evaluate(() => window.__ps.lvl('matte', 1));
  for (let i = 0; i < 5; i++) { const want = (await st()).want; if (i === 1) { await typeAns('9'); await page.evaluate(() => window.__ps.type('ok')); await wait(300); await page.evaluate(() => window.__ps.type('del')); } await typeAns(want); await page.evaluate(() => window.__ps.type('ok')); await wait(2000); }
  await wait(800);
  await shot('rast');
  await page.click('#modal .dlg-foot .btn-go'); await wait(600);
  await page.evaluate(() => window.__ps.goScene('galleria', 'klass'));
  for (let i = 0; i < 40 && !(await page.evaluate(() => window.__ps.lib())); i++) await wait(250);
  await page.evaluate(() => { window.__ps.floor(2); window.__ps.cam(232); }); await wait(3500);
  await shot('galleria');
  await page.evaluate(() => { window.__ps.floor(1); window.__ps.cam(null); window.__ps.enterShop('bling'); }); await wait(3000);
  await shot('dromland');
  await page.evaluate(() => { window.__ps.goScene('galleria', 'klass'); }); await wait(800);
  await page.evaluate(() => { window.__ps.floor(2); window.__ps.cam(null); window.__ps.enterShop('cheer'); }); await wait(6000);
  await shot('heja');
  // föräldrasidan: veckans ord (bakom spärren) och veckans rapport, sedan förhöret
  await page.evaluate(() => window.__ps.goScene('klass', 'galleria')); await wait(1500);
  const foraldrar = async () => { await page.click('#sk-below [data-b="help"]'); await wait(300); await page.locator('#modal .dlg-foot .btn', { hasText: 'För föräldrar' }).click(); await wait(400); };
  await foraldrar();
  await page.locator('#modal .dlg-foot .btn', { hasText: 'Veckans ord' }).click(); await wait(300);
  const fr = await page.evaluate(() => document.querySelector('#modal .sk-big').innerText.match(/(\d+) · (\d+)/));
  await page.fill('#modal .sk-sparr', String(fr[1] * fr[2])); await page.locator('#modal .dlg-foot .btn', { hasText: 'Fortsätt' }).click(); await wait(300);
  await page.fill('#modal .sk-ord-text', 'skola\nsnö\nvinter\npenna\nkompis\njul'); await page.locator('#modal .dlg-foot .btn', { hasText: 'Spara orden' }).click(); await wait(500);
  await foraldrar();
  await page.locator('#modal .dlg-foot .btn', { hasText: 'Veckans rapport' }).click(); await wait(600);
  await shot('rapport');
  await page.evaluate(() => document.querySelector('#modal .dlg-foot .btn-go')?.click()); await wait(400);
  await page.click('#sk-below [data-b="sit"]'); for (let i = 0; i < 40 && !(await st()).panel; i++) await wait(200);
  await wait(1500); await page.evaluate(() => { const m = document.getElementById('modal'); if (!m.classList.contains('hidden')) [...m.querySelectorAll('.dlg-foot .btn')].find((b) => /Nej tack/.test(b.innerText))?.click(); });
  await page.evaluate(() => window.__ps.lvl('svenska', 1)); await wait(300);
  await page.locator('#skolpanel [data-mode="ord"]').click(); await wait(1200);
  const ord = await page.evaluate(() => window.__ps.q().ans); await typeAns(ord.toUpperCase().slice(0, Math.max(2, ord.length - 2)));
  await shot('forhor');
  await ctx.close();
}

// ---------- sätt ihop: rubrik + två spelbilder, Pixelskolans färger och typsnitt ----------
// allt som data-URI: en sida från setContent (about:blank) får inte läsa file://
const dataUri = (fil, typ) => `data:${typ};base64,${fs.readFileSync(fil).toString('base64')}`;
const FONT = dataUri(path.join(ROOT, 'sf', 'assets', 'fonts', 'pixelstad.otf'), 'font/otf');
const FONTFET = dataUri(path.join(ROOT, 'sf', 'assets', 'fonts', 'pixelstad-fet.otf'), 'font/otf');
const ENHET = { iphone: { w: 1206, h: 2622, pad: 56, rub: 176, under: 58, bild: 100 }, ipad: { w: 2064, h: 2752, pad: 100, rub: 184, under: 66, bild: 74 } };
for (const [enh, E] of Object.entries(ENHET)) {
  const ctx = await browser.newContext({ viewport: { width: E.w, height: E.h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  for (const [i, B] of BILDER.entries()) {
    const img = (n) => dataUri(path.join(SPEL, n + '.png'), 'image/png');
    await page.setContent(`<!doctype html><html><head><style>
      @font-face { font-family: P; src: url("${FONT}"); } @font-face { font-family: P; font-weight: 700; src: url("${FONTFET}"); }
      * { box-sizing: border-box; margin: 0; }
      body { width: ${E.w}px; height: ${E.h}px; overflow: hidden; font-family: P, monospace; -webkit-font-smoothing: none;
        background: repeating-conic-gradient(#100e15 0 25%, #171326 0 50%) 0 0 / 24px 24px; color: #f4f1ea;
        display: flex; flex-direction: column; align-items: center; padding: ${E.pad * 1.6}px ${E.pad}px ${E.pad}px; gap: ${E.pad * 0.7}px; }
      .rub { max-width: 100%; overflow-wrap: normal; font-weight: 700; font-size: ${E.rub}px; line-height: 1.02; text-align: center; color: #ffd23f; letter-spacing: 2px;
        text-shadow: 6px 6px 0 #c0392b, 12px 12px 0 #000; text-wrap: balance; }
      .under { font-size: ${E.under}px; line-height: 1.2; text-align: center; color: #f4f1ea; max-width: 92%; text-wrap: balance; }
      .bilder { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: ${E.pad * 0.8}px; width: 100%; }
      .bilder img { width: ${E.bild}%; display: block; border: 10px solid #f4f1ea; outline: 8px solid #000; box-shadow: 18px 18px 0 #c0392b; image-rendering: pixelated; }
      .namn { font-size: ${E.under * 0.9}px; color: #c0392b; letter-spacing: 6px; font-weight: 700; }
    </style></head><body>
      <div class="namn">PIXELSKOLAN</div><div class="rub">${B.rubrik}</div><div class="under">${B.under}</div>
      <div class="bilder"><img src="${img(B.spel[0])}"><img src="${img(B.spel[1])}"></div></body></html>`);
    await page.evaluate(() => document.fonts.ready);
    // ett långt ord (Gångertabellen) får inte gå utanför: rubriken krymper tills den ryms
    await page.evaluate(() => { const r = document.querySelector('.rub'); let f = parseFloat(getComputedStyle(r).fontSize); for (let i = 0; i < 40 && (r.scrollWidth > r.clientWidth + 1 || r.getBoundingClientRect().right > innerWidth); i++) { f *= 0.95; r.style.fontSize = f + 'px'; } });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
    // texten och bilderna får aldrig gå utanför: kolla att allt ryms
    const fel = await page.evaluate(() => { const H = innerHeight, W = innerWidth; return [...document.body.children].concat([...document.images]).filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > H + 1 || r.right > W + 1 || r.left < -1 || r.top < -1; }).map((e) => e.className || e.tagName); });
    if (fel.length) console.log(`✗ ${enh}-${i + 1}: går utanför: ${fel.join(', ')}`);
    await page.screenshot({ path: path.join(OUT, `${enh}-${i + 1}.png`) });
    console.log('klar', `${enh}-${i + 1}.png`);
  }
  await ctx.close();
}
await browser.close();
