// node tools/ljud-status0-prov.cjs [BASE=http://localhost:8824/] – kräver en lokal server för repot.
// iPhone: Capacitors filserver (WebViewAssetHandler) svarar ljudfiler utan HTTP-status, så fetch() ger status 0 och
// ok = false fast filen kom (APPLE-FEL.md, Beacon Beat 5c97e93). Provet låter varje .mp3-svar se ut så och kollar att
// musikmotorn ändå laddar och avkodar låten. Motprovet visar att den gamla raden gav tyst. (Ljudfixen 2026-12-16.)
const { createRequire } = require('module');
const req = createRequire('D:/Qisy/QISYFrontend/QISYFrontend-1/package.json');
const { chromium } = req('playwright');
const BASE = process.argv[2] || 'http://localhost:8824/';
let fel = 0;
const ok = (v, t) => { console.log(`${v ? '✓' : '✗'} ${t}`); if (!v) fel++; };
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  page.errs = []; page.on('pageerror', (e) => page.errs.push(String(e)));
  await page.addInitScript(() => {
    const f0 = window.fetch.bind(window);
    window.__status0 = 0;
    window.fetch = async (u, o) => {
      const r = await f0(u, o);
      if (!/\.mp3(\?|$)/.test(String(u)) || r.status !== 200) return r;
      window.__status0++;
      return { ok: false, status: 0, url: r.url, headers: r.headers, arrayBuffer: () => r.arrayBuffer(), blob: () => r.blob() };
    };
  });
  await page.goto(BASE + 'support.html');
  const res = await page.evaluate(async (base) => {
    const m = await import(base + 'sf/js/core/music.js');
    const ctx = new AudioContext();
    const eng = m.createMusicEngine(ctx, ctx.destination);
    const keys = Object.keys(m.TRACKS);
    const ut = {};
    for (const k of keys) { const b = await eng.preload(k); ut[k] = b ? +(b.duration).toFixed(1) : null; }
    return { ut, status0: window.__status0 };
  }, BASE);
  ok(res.status0 > 0, `mp3-svaren såg ut som iPhone (status 0): ${res.status0} st`);
  for (const [k, d] of Object.entries(res.ut)) ok(d > 1, `låten ${k} laddad trots status 0 (${d} s)`);
  // motprov: den gamla raden (if (!res.ok) return null) ska ge tyst – då vet vi att provet fångar felet
  const gammal = await page.evaluate(async (base) => {
    const m = await import(base + 'sf/js/core/music.js');
    const ctx = new AudioContext();
    const eng = m.createMusicEngine(ctx, ctx.destination, { load: async (c, key) => {
      const r = await fetch(base + 'sf/assets/audio/music/' + key + '.mp3'); if (!r.ok) return null; return c.decodeAudioData(await r.arrayBuffer()); } });
    return eng.preload('hemma');
  }, BASE);
  ok(gammal === null, 'motprov: den gamla raden kastar låten (felet syns i provet)');
  ok(!page.errs.length, `inga fel ${page.errs.join(' | ')}`);
  await browser.close();
  console.log(fel ? `${fel} FEL` : 'ALLT GRÖNT');
  process.exit(fel ? 1 : 0);
})();
