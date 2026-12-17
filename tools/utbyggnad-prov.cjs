// node tools/utbyggnad-prov.cjs [BASE=http://localhost:8824/] [bildmapp] – kräver en lokal server för repot.
// 1.5 «Årskurs 4» (expansion E1–E6, 2026-12-14):
// A: webben, ny spelare: fyra årskurser, åk 4 med alla ämnen, en lektion per ämne utan fel, rastrutan med
//    klistermärke och uppdrag, Ryggsäcken med alla flikar, kritan köps och används, husdjuret i klassrummet.
// B: appen (påhittade plugin): Game Center loggar in och får prestationer och stjärnor, notisfrågan efter andra
//    lektionen, föräldrasidan med Extrapaket bakom spärren, ett köp ger katten och kronorna, ingen dubbelbokning.
// C: gammal sparfil (åk 3, 120 stjärnor): «Nytt i Pixelskolan» visas en gång, husdjuren redan upplåsta.
const { createRequire } = require('module');
const path = require('path');
const req = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json');
const { chromium } = req('playwright');
const BASE = process.argv[2] || 'http://localhost:8824/';
const BILDER = process.argv[3] || null;
let fel = 0;
const ok = (villkor, text) => { console.log(`${villkor ? '✓' : '✗'} ${text}`); if (!villkor) fel++; };
const APP = `
  window.__gc = { in: 0, pres: [], score: [] }; window.__notis = { schedule: 0, perm: 'prompt' }; window.__kop = { kopt: [] };
  window.Capacitor = { isNativePlatform: () => true, Plugins: {
    InAppReview: { requestReview() { return Promise.resolve(); } },
    CapacitorUpdater: { notifyAppReady() { return Promise.resolve(); } },
    GameCenter: { signIn() { window.__gc.in++; return Promise.resolve({ inloggad: true }); }, show() { return Promise.resolve({ ok: true }); },
      submitScore(o) { window.__gc.score.push(o); return Promise.resolve({ ok: true }); }, reportAchievement(o) { window.__gc.pres.push(o.id); return Promise.resolve({ ok: true }); } },
    LocalNotifications: { checkPermissions() { return Promise.resolve({ display: window.__notis.perm }); }, requestPermissions() { window.__notis.perm = 'granted'; return Promise.resolve({ display: 'granted' }); },
      schedule(o) { window.__notis.schedule++; window.__notis.sist = o; return Promise.resolve(); }, cancel() { return Promise.resolve(); } },
    NativePurchases: { getProducts(o) { return Promise.resolve({ products: o.productIdentifiers.map((id, i) => ({ identifier: id, priceString: ['12 kr', '35 kr', '59 kr', '12 kr'][i] })) }); },
      purchaseProduct(o) { const tx = { productIdentifier: o.productIdentifier, transactionId: 'T' + (window.__kop.kopt.length + 1) }; window.__kop.kopt.push(tx); return Promise.resolve(tx); },
      restorePurchases() { return Promise.resolve(); }, getPurchases() { return Promise.resolve({ purchases: window.__kop.kopt }); }, addListener() {} } } };`;
const bild = async (p, namn) => { if (BILDER) await p.screenshot({ path: path.join(BILDER, namn + '.png') }); };
async function sida(browser, { app = false, grade = 4, init = '', size = { width: 1280, height: 800 } } = {}) {
  const page = await browser.newPage({ viewport: size });
  page.errs = []; page.on('pageerror', (e) => page.errs.push(String(e)));
  await page.addInitScript((app ? APP : '') + init);
  await page.route('https://8bitcat.github.io/pixelskolan/version.json*', (r) => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ version: '0.0.1', title: 'prov' }) }));
  await page.goto(BASE + 'index.html');
  await page.waitForTimeout(500);
  if (grade) {
    page.antalAk = await page.$$eval('#modal [data-grade]', (b) => b.length);
    await page.click(`#modal [data-grade="${grade}"]`); await page.waitForTimeout(300);
    await page.fill('#av-name', 'Mira'); await page.click('#modal .av-save'); await page.waitForTimeout(300); await page.click('#modal .dlg-foot .btn-go'); await page.waitForTimeout(1400);
    // guiden första gången: steg 1 pekar på 🪑 Sätt dig; hoppa över
    page.guide = await page.evaluate(() => ({ steg: document.querySelector('#sk-coach')?.dataset.steg || '', nasta: !document.querySelector('#sk-coach .sk-c-nasta')?.hidden }));
    if (!page.forstaGuide) { page.forstaGuide = true; }
    await page.evaluate(() => document.querySelector('#sk-coach .sk-c-hoppa')?.click()); await page.waitForTimeout(200);
  }
  return page;
}
const stang = (p) => p.evaluate(() => { for (let i = 0; i < 3; i++) document.querySelector('#modal [data-close]')?.click(); });
const modalText = (p) => p.evaluate(() => document.querySelector('#modal')?.innerText || '');
(async () => {
  const browser = await chromium.launch();
  // ---------- A: webben ----------
  {
    const p = await sida(browser);
    ok(p.guide.steg === 'sit' && !p.guide.nasta, `A: guiden visas första gången, pekar på Sätt dig och har ingen Nästa (${p.guide.steg})`);
    ok(await p.evaluate(() => !document.querySelector('#sk-coach') && localStorage.getItem('pixelskolan_guide') === '1'), 'A: Hoppa över stänger guiden och sparar det');
    // guiden igen under ?: börjar på Sätt dig, och ett tryck på knappen för den vidare (grundregel 1c)
    await p.evaluate(() => document.querySelector('#sk-below [data-b="help"]').click()); await p.waitForTimeout(200);
    await p.evaluate(() => [...document.querySelectorAll('#modal .dlg-foot .btn')].find((b) => /Guiden/.test(b.textContent)).click()); await p.waitForTimeout(300);
    const g1 = await p.evaluate(() => document.querySelector('#sk-coach')?.dataset.steg);
    await p.evaluate(() => document.querySelector('#sk-below [data-b="sit"]').click()); await p.waitForTimeout(300);
    const g2 = await p.evaluate(() => document.querySelector('#sk-coach')?.dataset.steg);
    ok(g1 === 'sit' && g2 === 'svar', `A: guiden öppnas igen under ? och går vidare när man trycker på Sätt dig (${g1} → ${g2})`);
    await bild(p, '00-guiden');
    await p.evaluate(() => document.querySelector('#sk-coach .sk-c-hoppa').click()); await p.waitForTimeout(200);
    await p.evaluate(() => window.__ps.stand()); await p.waitForTimeout(200);
    ok(p.antalAk === 4, `A: fyra årskurser att välja (${p.antalAk})`);
    const st = await p.evaluate(() => window.__ps.state());
    ok(st.grade === 4 && st.klass === '4A', `A: åk 4 vald, klassen heter ${st.klass}`);
    const lv = await p.evaluate(() => window.__ps.levels());
    const summa = Object.values(lv).reduce((a, b) => a + b, 0);
    ok(summa >= 55, `A: åk 4 har ${summa} nivåer ${JSON.stringify(lv)}`);
    // en fråga per nivå i alla ämnen
    const fragor = await p.evaluate(() => { const out = []; const lv = window.__ps.levels(); for (const [tab, n] of Object.entries(lv)) for (let i = 1; i <= n; i++) { window.__ps.lvl(tab, i); const q = window.__ps.q(); if (!q || q.ans === undefined) out.push(`${tab}:${i}`); } return out; });
    ok(!fragor.length, `A: alla nivåer ger en fråga ${fragor.join(' ')}`);
    await p.evaluate(() => window.__ps.lvl('matte', 9));
    await p.evaluate(() => window.__ps.sit()); await p.waitForTimeout(2500);
    await bild(p, '01-ak4-decimaltal');
    await p.evaluate(() => window.__ps.lvl('matte', 17)); await p.waitForTimeout(300); await bild(p, '02-ak4-ekvation');
    await p.evaluate(() => window.__ps.lvl('ganger', 8)); await p.waitForTimeout(300); await bild(p, '03-ak4-division');
    await p.evaluate(() => window.__ps.lvl('klocka', 3)); await p.waitForTimeout(300); await bild(p, '04-ak4-tagresan');
    // lektion med tre stjärnor → klistermärke och uppdrag i rastrutan
    await p.evaluate(() => window.__ps.end()); await p.waitForTimeout(800);
    const rast = await modalText(p);
    ok(/Nytt klistermärke/.test(rast), 'A: tre stjärnor ger ett klistermärke i rastrutan');
    await bild(p, '05-rast-klistermarke');
    await stang(p); await p.waitForTimeout(300);
    const ut = await p.evaluate(() => JSON.parse(localStorage.getItem('pixelskolan_utbyggnad')));
    ok(ut.album.length === 1 && ut.pres.includes('fyran') && ut.pres.includes('forsta'), `A: album ${ut.album.length}, prestationer ${ut.pres.join(',')}`);
    // Ryggsäcken: alla flikar
    await p.evaluate(() => window.__ps.goScene && 0);
    const harKnapp = await p.$('#sk-below [data-b="bag"]');
    ok(!!harKnapp, 'A: knappen 🎒 Ryggsäcken under bilden');
    // ställ upp (knappen syns bara när man står) – stå upp via Gallerian-knappen och gå tillbaka
    await p.evaluate(() => document.querySelector('#sk-below [data-b="bag"]').click()); await p.waitForTimeout(300);
    for (const f of ['uppdrag', 'album', 'djur', 'kritor', 'pres']) {
      await p.evaluate((f) => document.querySelector(`#modal [data-flik="${f}"]`)?.click(), f); await p.waitForTimeout(250);
      const t = await modalText(p); ok(t.length > 80, `A: fliken ${f} visas`);
      await bild(p, `06-ryggsack-${f}`);
    }
    // krita: köp rosa
    await p.evaluate(() => window.__ps.give(2000));
    await p.evaluate(() => document.querySelector('#modal [data-flik="kritor"]').click()); await p.waitForTimeout(200);
    const fore = (await p.evaluate(() => window.__ps.state())).money;
    await p.evaluate(() => document.querySelector('#modal [data-krita="rosa"]').click()); await p.waitForTimeout(200);
    const efter = (await p.evaluate(() => window.__ps.state())).money;
    const ut2 = await p.evaluate(() => JSON.parse(localStorage.getItem('pixelskolan_utbyggnad')));
    ok(fore - efter === 500 && ut2.krita === 'rosa', `A: rosa kritan köpt för 500 kr (${fore} → ${efter}) och vald`);
    // husdjur: 60 stjärnor → kaninen
    await stang(p);
    await p.evaluate(() => window.__ps.stars(65));
    await p.evaluate(() => document.querySelector('#sk-below [data-b="bag"]').click()); await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('#modal [data-flik="djur"]').click()); await p.waitForTimeout(200);
    const lasta = await p.$$eval('#modal .sk-dj.last', (b) => b.length);
    ok(lasta === 5, `A: 65 stjärnor: hamster, fisk och kanin öppna, fem låsta (${lasta})`);
    await bild(p, '07-husdjur');
    await p.evaluate(() => document.querySelector('#modal [data-djur="kanin"]').click()); await p.waitForTimeout(200);
    await stang(p); await p.evaluate(() => window.__ps.stand()); await p.waitForTimeout(3500);
    await bild(p, '08-kaninen-i-klassrummet');
    // tryck på djuret
    const valt = await p.evaluate(() => JSON.parse(localStorage.getItem('pixelskolan_utbyggnad')).djur);
    ok(valt === 'kanin', 'A: kaninen bor i klassrummet');
    ok(!p.errs.length, `A: inga fel ${p.errs.join(' | ')}`);
    await p.close();
  }
  // ---------- B: appen ----------
  {
    const p = await sida(browser, { app: true, grade: 3 });
    await p.waitForTimeout(600);
    let gc = await p.evaluate(() => window.__gc);
    ok(gc.in >= 1, 'B: Game Center loggar in tyst vid start');
    await p.evaluate(() => window.__ps.end()); await p.waitForTimeout(600); await stang(p);
    await p.evaluate(() => window.__ps.end()); await p.waitForTimeout(600);
    const t = await modalText(p);
    ok(/påminner dig/.test(t), 'B: notisfrågan efter andra lektionen');
    await bild(p, '09-notisfraga');
    await p.evaluate(() => document.querySelector('#modal [data-notis="ja"]').click()); await p.waitForTimeout(400);
    const n = await p.evaluate(() => window.__notis);
    ok(n.schedule === 1 && n.sist.notifications.length === 2, `B: två påminnelser planerade (${n.schedule})`);
    await stang(p);
    gc = await p.evaluate(() => window.__gc);
    ok(gc.pres.includes('io.eightbitcat.pixelskolan.pres.forsta') && gc.score.length >= 1, `B: Game Center fick prestationer ${gc.pres.join(',')} och stjärnor ${JSON.stringify(gc.score.at(-1))}`);
    // föräldrasidan → Extrapaket bakom spärren
    await p.evaluate(() => document.querySelector('#sk-below [data-b="help"]').click()); await p.waitForTimeout(200);
    await p.evaluate(() => [...document.querySelectorAll('#modal .dlg-foot .btn')].find((b) => /föräldrar/i.test(b.textContent)).click()); await p.waitForTimeout(300);
    const f = await modalText(p);
    ok(/Extrapaket/.test(f) && /årskurs 1, 2, 3 och 4/.test(f) && /Syskon/.test(f) && /Påminnelser/.test(f), 'B: föräldrasidan: åk 1–4, syskon, påminnelser och Extrapaket');
    await bild(p, '10-foraldrar');
    await p.evaluate(() => [...document.querySelectorAll('#modal .dlg-foot .btn')].find((b) => /Extrapaket/.test(b.textContent)).click()); await p.waitForTimeout(300);
    await bild(p, '11-sparr');
    await p.fill('#modal .sk-sparr', '1'); await p.evaluate(() => [...document.querySelectorAll('#modal .dlg-foot .btn')].find((b) => /Fortsätt/.test(b.textContent)).click()); await p.waitForTimeout(200);
    ok(await p.evaluate(() => !document.querySelector('#modal .sk-sparr-fel').hidden), 'B: fel svar i spärren stoppar');
    const fraga = await modalText(p); const [, a, b] = /(\d+) · (\d+)/.exec(fraga);
    await p.fill('#modal .sk-sparr', String(+a * +b)); await p.evaluate(() => [...document.querySelectorAll('#modal .dlg-foot .btn')].find((b) => /Fortsätt/.test(b.textContent)).click()); await p.waitForTimeout(500);
    const butik = await modalText(p);
    ok(/Fyrans paket/.test(butik) && /35 kr/.test(butik), 'B: paketen med priser från Apple');
    await bild(p, '12-extrapaket');
    const fore = (await p.evaluate(() => window.__ps.state())).money;
    await p.evaluate(() => document.querySelector('#modal [data-kop="fyranpaket"]').click()); await p.waitForTimeout(500);
    const efter = (await p.evaluate(() => window.__ps.state())).money;
    const ut = await p.evaluate(() => JSON.parse(localStorage.getItem('pixelskolan_utbyggnad')));
    ok(efter - fore === 5000 && ut.extra.djur.includes('katt') && ut.extra.kritor.includes('neon'), `B: Fyrans paket gav 5 000 kr, katten och neonkritan (${fore} → ${efter})`);
    // återställ: ingen dubbel kronor
    await p.evaluate(() => [...document.querySelectorAll('#modal .dlg-foot .btn')].find((b) => /Återställ/.test(b.textContent)).click()); await p.waitForTimeout(400);
    const efter2 = (await p.evaluate(() => window.__ps.state())).money;
    ok(efter2 === efter, `B: Återställ köp ger inga kronor till (${efter2})`);
    ok(!p.errs.length, `B: inga fel ${p.errs.join(' | ')}`);
    await p.close();
  }
  // ---------- C: gammal sparfil ----------
  {
    const save = { ME: { name: 'Mira', look: {} }, CLASS: Array.from({ length: 7 }, (_, i) => ({ name: 'K' + i, look: {} })), TEACHER: { name: 'Fröken Maja', look: {} }, STARS: 120, LESSONS: 30, KLASS: '3B', grade: 3, best: { matte3: { 1: 3 } } };
    const p = await sida(browser, { grade: 0, init: `localStorage.setItem('pixelskolan:pixelskolan-v3', ${JSON.stringify(JSON.stringify(save))}); localStorage.setItem('pixelskolan-v3', ${JSON.stringify(JSON.stringify(save))});` });
    await p.waitForTimeout(1800);
    const t = await modalText(p);
    ok(/Årskurs 1 och syskon/.test(t), 'C: «Nytt i Pixelskolan» för den som spelat förut');
    await bild(p, '13-nyheter');
    await stang(p);
    await p.reload(); await p.waitForTimeout(1800);
    ok(!/Årskurs 1 och syskon|Årskurs 4 är öppen/.test(await modalText(p)), 'C: bara en gång');
    const nytt = await p.$$eval('#sk-below .sk-nytt', (b) => b.length);
    ok(nytt >= 1, `C: NYTT-märken under bilden (${nytt})`);
    await bild(p, '14-nytt-marken');
    ok(!p.errs.length, `C: inga fel ${p.errs.join(' | ')}`);
    await p.close();
  }
  // ---------- E: djuplänken pixelskolan://arskurs4 (appen 1.3.1, App Store-händelsen) ----------
  {
    const save = { ME: { name: 'Mira', look: {} }, CLASS: Array.from({ length: 7 }, (_, i) => ({ name: 'K' + i, look: {} })), TEACHER: { name: 'Fröken Maja', look: {} }, STARS: 120, LESSONS: 30, KLASS: '3B', grade: 3, best: { matte3: { 1: 3 } } };
    const lank = `window.Capacitor.Plugins.App = { addListener(n, f) { window.__lyss = f; return Promise.resolve({ remove() {} }); },
      getLaunchUrl() { return Promise.resolve(sessionStorage.getItem('lank') ? { url: sessionStorage.getItem('lank') } : {}); } };`;
    const p = await sida(browser, { app: true, grade: 0, init: `if (!localStorage.getItem('pixelskolan-v3')) { localStorage.setItem('pixelskolan:pixelskolan-v3', ${JSON.stringify(JSON.stringify(save))}); localStorage.setItem('pixelskolan-v3', ${JSON.stringify(JSON.stringify(save))}); }` + lank });
    await p.waitForTimeout(1800); await stang(p);   // nyheterna en gång är förbrukade
    await p.reload(); await p.waitForTimeout(2200);
    ok(!/Årskurs 4 är öppen/.test(await modalText(p)), 'E: utan länk visas inga nyheter igen');
    await p.evaluate(() => sessionStorage.setItem('lank', 'pixelskolan://arskurs4'));
    await p.reload(); await p.waitForTimeout(2200);
    ok(/Årskurs 4 är öppen/.test(await modalText(p)), 'E: appen startad av länken visar «Nytt i Pixelskolan»');
    await bild(p, '16-djuplank');
    await stang(p); await p.waitForTimeout(1200);   // samma adress inom 3 s räknas som en (kallstart)
    await p.evaluate(() => window.__lyss({ url: 'pixelskolan://arskurs4' })); await p.waitForTimeout(2000);
    ok(/Årskurs 4 är öppen/.test(await modalText(p)), 'E: länken när appen redan är öppen (appUrlOpen) visar rutan');
    await stang(p);
    await p.evaluate(() => window.__lyss({ url: 'https://exempel.se/arskurs4' })); await p.waitForTimeout(2000);
    ok(!/Årskurs 4 är öppen/.test(await modalText(p)), 'E: andra adresser tas inte emot');
    ok(!p.errs.length, `E: inga fel ${p.errs.join(' | ')}`);
    await p.close();
  }
  // ---------- D: mobil, stående ----------
  {
    const p = await sida(browser, { size: { width: 390, height: 844 } });
    await p.evaluate(() => document.querySelector('#sk-below [data-b="bag"]').click()); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('#modal [data-flik="album"]').click()); await p.waitForTimeout(300);
    const bred = await p.evaluate(() => document.querySelector('#modal').scrollWidth <= window.innerWidth + 1);
    ok(bred, 'D: albumet ryms på bredden i en telefon');
    await bild(p, '15-mobil-album');
    ok(!p.errs.length, `D: inga fel ${p.errs.join(' | ')}`);
    await p.close();
  }
  await browser.close();
  console.log(fel ? `${fel} FEL` : 'ALLT OK');
  process.exit(fel ? 1 : 0);
})();
