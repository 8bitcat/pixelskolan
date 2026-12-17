// Prov för syskonen (elever.js, rapporten s7) och årskurs 1 (uppgifter1.js, s8):
//   node tools/syskon-prov.cjs [BASE]
// A: Mira (åk 3, 5 250 kr) och ett nytt syskon Leo (åk 2) har var sin plånbok och årskurs; «Vem spelar?» vid start;
//    byte via Din klass; föräldrasidan tar bort ett syskon; köpen (delade) ligger kvar.
// B: årskurs 1: fyra årskurser att välja, fliken Skutt, alla 51 nivåer ritas utan fel, en lektion ger rast.
const { createRequire } = require('module');
const req = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json');
const { chromium } = req('playwright');
const BASE = process.argv[2] || 'http://localhost:8824/';
let fel = 0;
const ok = (villkor, text) => { console.log(`${villkor ? '✓' : '✗'} ${text}`); if (!villkor) fel++; };
const INIT = `localStorage.setItem('pixelskolan_guide','1'); addEventListener('load',()=>localStorage.setItem('pixelskolan_guide','1'));`;
const modal = (p) => p.evaluate(() => document.querySelector('#modal:not(.hidden)')?.innerText.replace(/\n+/g, ' / ') || '');
const st = (p) => p.evaluate(() => window.__ps.state());
async function skapa(p, g, namn) {
  await p.waitForSelector(`#modal [data-grade="${g}"]`); await p.click(`#modal [data-grade="${g}"]`); await p.waitForTimeout(300);
  await p.fill('#av-name', namn); await p.click('#modal .av-save'); await p.waitForTimeout(300); await p.click('#modal .dlg-foot .btn-go'); await p.waitForTimeout(700);
}
(async () => {
  const browser = await chromium.launch();
  {
    const p = await browser.newPage({ viewport: { width: 844, height: 390 } }); p.errs = []; p.on('pageerror', (e) => p.errs.push(String(e)));
    await p.addInitScript(INIT); await p.goto(BASE + 'index.html'); await p.waitForTimeout(600);
    await skapa(p, 3, 'Mira');
    await p.evaluate(() => { window.__ps.give(5000); window.__ps.stars(7); localStorage.setItem('pixelskolan_kop', JSON.stringify({ tx: ['T1'], agda: ['startpaket'] })); });
    await p.evaluate(() => window.__ps.nyElev()); await p.waitForTimeout(1600);
    await skapa(p, 2, 'Leo');
    let s = await st(p);
    ok(s.me === 'Leo' && s.grade === 2 && s.money === 250 && s.stars === 0, `A: nytt syskon börjar från noll (${s.me} åk ${s.grade} ${s.money} kr)`);
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem('pixelskolan_kop')).agda.includes('startpaket')), 'A: köpen delas av syskonen');
    await p.reload(); await p.waitForTimeout(1800);
    const vem = await modal(p);
    ok(/Vem spelar/.test(vem) && /Mira/.test(vem) && /Leo/.test(vem), 'A: «Vem spelar?» vid start med båda');
    await p.click('#modal [data-elev="0"]'); await p.waitForTimeout(2400);
    s = await st(p);
    ok(s.me === 'Mira' && s.grade === 3 && s.money === 5250 && s.stars === 7, `A: Mira har kvar sin plånbok och årskurs (${s.money} kr, åk ${s.grade})`);
    ok(!/Vem spelar/.test(await modal(p)), 'A: inte «Vem spelar?» igen direkt efter bytet');
    await p.click('#sk-below [data-b="class"]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !!document.querySelector('#modal [data-me="elev"]')), 'A: «Byt elev» i Din klass');
    await p.click('#modal [data-me="elev"]'); await p.waitForTimeout(300); await p.click('#modal [data-elev="1"]'); await p.waitForTimeout(2400);
    s = await st(p); ok(s.me === 'Leo' && s.money === 250, 'A: byte till Leo via Din klass');
    await p.evaluate(() => window.__ps.elevDialog({ vuxen: true })); await p.waitForTimeout(300);
    await p.click('#modal [data-ta="0"]'); await p.waitForTimeout(200); await p.click('#modal .dlg-foot .btn-red'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => window.__ps.elever().length === 1), 'A: föräldrasidan tar bort Mira');
    await p.reload(); await p.waitForTimeout(1800);
    ok(!/Vem spelar/.test(await modal(p)) && (await st(p)).me === 'Leo', 'A: med en elev ingen «Vem spelar?»');
    ok(!p.errs.length, `A: inga fel ${p.errs.join(' | ')}`);
    await p.close();
  }
  {
    const p = await browser.newPage({ viewport: { width: 1180, height: 820 } }); p.errs = []; p.on('pageerror', (e) => p.errs.push(String(e)));
    await p.addInitScript(INIT); await p.goto(BASE + 'index.html'); await p.waitForTimeout(600);
    ok(await p.$$eval('#modal [data-grade]', (b) => b.length) === 4, 'B: fyra årskurser att välja');
    await skapa(p, 1, 'Ella');
    const s = await st(p); ok(s.grade === 1 && s.klass === '1A', `B: årskurs 1, klass ${s.klass}`);
    await p.evaluate(() => window.__ps.sit()); for (let i = 0; i < 40 && !(await st(p)).panel; i++) await p.waitForTimeout(200);
    ok(await p.evaluate(() => [...document.querySelectorAll('#skolpanel [data-tab]')].map((x) => x.innerText).join(',')) === 'Matte,Skutt,Klockan,Svenska,Engelska,NO/SO', 'B: fliken heter Skutt');
    const L = await p.evaluate(() => window.__ps.levels()), antal = Object.values(L).reduce((a, n) => a + n, 0);
    ok(antal === 51, `B: 51 nivåer (${antal})`);
    for (const [tab, n] of Object.entries(L)) for (let i = 1; i <= n; i++) { await p.evaluate(([t, i]) => window.__ps.lvl(t, i), [tab, i]); await p.waitForTimeout(60); }
    ok(!p.errs.length, `B: alla nivåer ritas utan fel ${p.errs.join(' | ')}`);
    await p.evaluate(() => window.__ps.lvl('matte', 1));
    await p.evaluate(() => window.__ps.end()); await p.waitForTimeout(3500);
    ok(/Rast/.test(await modal(p)), 'B: en lektion i åk 1 ger rast');
    ok(!p.errs.length, `B: inga fel ${p.errs.join(' | ')}`);
    await p.close();
  }
  await browser.close();
  console.log(fel ? `${fel} FEL` : 'ALLT OK');
  process.exit(fel ? 1 : 0);
})();
