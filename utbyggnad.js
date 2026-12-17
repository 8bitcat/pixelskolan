// 🎒 UTBYGGNADEN 1.5 (Kontrolltornet «Expandera allt», 2026-12-14): allt nytt runt lektionerna, samlat i Ryggsäcken.
//   E2 🐹 Klassens husdjur – sex djur som låses upp med stjärnor (10 … 220) och bor i klassrummet: på golvet vid
//        fönstret eller på fönsterbänken. Draken Glöd är belöningen för hela albumet, katten Morris finns i Fyrans paket.
//        Figurerna är egna pixelkartor med mörk kontur (som stadens figurer), inte bilder.
//   E3 📒 Klistermärkesalbumet – 24 märken på fyra sidor. Tre stjärnor på en lektion ger alltid ett nytt märke, två
//        stjärnor varannan gång, och alla tre dagliga uppdrag ger ett. En hel sida ger 1 000 kr, hela albumet
//        Regnbågskritan, draken Glöd och 3 000 kr.
//      🖍️ Kritlådan – kosmetika: kritans färg på tavlan (rosa, mint, lila, persika köps för kronor; regnbåge, guld och
//        neon är belöningar och paket).
//   E5 📋 Dagliga uppdrag (tre om dagen, samma för alla den dagen) och 🏆 prestationer (gamecenter.js skickar dem till
//        Game Center i appen).
//   E6 NYTT-märken på det nya tills man har öppnat det, och rutan «Nytt i Pixelskolan» en gång för den som spelat förut.
// Läget ligger under en egen nyckel (inte i skolans sparfil), så att inget gammalt sparat går sönder. «Börja om»
// nollar det också (nollstall). Marknadsföringslagen: inget här uppmanar barnet att köpa – paketen finns bara på
// föräldrasidan bakom föräldraspärren (kop.js).
import { openModal, closeModal, toast, esc } from './sf/js/core/ui.js';
import { play } from './sf/js/core/sound.js';
import { gcPrestation, gcStjarnor, gcFinns, gcVisa } from './gamecenter.js';

const KEY = 'pixelskolan_utbyggnad';
const tom = () => ({ v: 1, album: [], kritor: ['vit'], krita: 'vit', djur: null, sett: {}, idag: null, uppdrag: null, uppdragKlara: 0, pres: [], sidor: [], extra: { djur: [], kritor: [] } });
let S = null;
const las = () => {
  if (S) return S;
  try { S = { ...tom(), ...(JSON.parse(localStorage.getItem(KEY) || 'null') || {}) }; } catch { S = tom(); }
  for (const k of ['album', 'kritor', 'pres', 'sidor']) if (!Array.isArray(S[k])) S[k] = [];
  if (!S.kritor.includes('vit')) S.kritor.unshift('vit');
  if (!S.extra || typeof S.extra !== 'object') S.extra = { djur: [], kritor: [] };
  for (const k of ['djur', 'kritor']) if (!Array.isArray(S.extra[k])) S.extra[k] = [];
  if (!S.sett || typeof S.sett !== 'object') S.sett = {};
  return S;
};
const spara = () => { try { localStorage.setItem(KEY, JSON.stringify(las())); } catch { /* lagring avstängd */ } };
export const utLage = () => JSON.parse(JSON.stringify(las()));   // (proven)
// helt nya spelare får inga NYTT-märken (allt är nytt för dem; rapporten 17 dec u5)
const NY_SETT = { nyheter15: 1, nyheter16: 1, ak4: 1, ak1: 1, ryggsack: 1, flik_uppdrag: 1, flik_album: 1, flik_djur: 1, flik_kritor: 1, flik_pres: 1 };
export function nollstall() { S = tom(); S.sett = { ...NY_SETT }; spara(); }
export function nySpelare() { las().sett = { ...las().sett, ...NY_SETT }; spara(); }

// skolan kopplar in plånboken, stjärnorna och sparandet (skola.js)
let X = { inflytt: () => {}, arskurs: () => 2, gorLaxa: () => {}, julUppgift: () => null, pengar: () => 0, ge: () => {}, stjarnor: () => 0, lektioner: () => 0, nivaer: () => ({}), sparat: () => {}, andrat: () => {} };
export function kopplaSkolan(x) { X = { ...X, ...x }; }

// ---------- NYTT-märken (E6) ----------
export const nytt = (k) => !las().sett[k];
export const settNu = (k) => { if (!las().sett[k]) { las().sett[k] = 1; spara(); X.andrat(); } };
export const nyttMarke = (k) => (nytt(k) ? '<span class="sk-nytt">NYTT</span>' : '');

// ================= 🐹 KLASSENS HUSDJUR =================
// Pixelkartor (vänd åt höger): '.' = tomt, bokstäverna = färgerna i pal. Konturen läggs på automatiskt.
const DJUR = [
  { id: 'hamster', namn: 'Hamstern Pelle', emoji: '🐹', krav: 10, var: 'golv', fart: 9, sager: ['PIP!', 'KNAPRA KNAPRA', 'PELLE GILLAR SOLROSFRÖN'],
    pal: { O: '#d89a4c', h: '#a8662c', k: '#1a1010', n: '#f08a9a', W: '#fbf1dc', p: '#f0a0a8' },
    rows: ['....hh.hh...', '...hOOOOOh..', '..OOOOOOOkO.', '.OOOOOOOOOOn', 'OOOOOOOOOWWW', 'OWWWWWWWWWW.', '.WWWWWWWWWW.', '..p......p..'] },
  { id: 'fisk', namn: 'Guldfisken Bubbla', emoji: '🐠', krav: 30, var: 'skal', sager: ['BLUBB!', 'BUBBLA SIMMAR ETT VARV', 'BLUBB BLUBB'] },
  { id: 'kanin', namn: 'Kaninen Stampe', emoji: '🐰', krav: 60, var: 'golv', fart: 16, hopp: true, sager: ['STAMP STAMP!', 'STAMPE VILL HA EN MOROT', 'SKUTT!'],
    pal: { w: '#f4f0ea', g: '#cfc6bc', p: '#f3a6b4', k: '#1a1010', n: '#e87a8a' },
    rows: ['......ww...', '......wpw..', '......wpw..', '.....wwwww.', '....wwwwkw.', '....wwwwwwn', '.wwwwwwwww.', 'wwwwwwwwww.', 'wwwwwwwwgw.', '.gwwwwwwgg.', '..gg...gg..'] },
  { id: 'marsvin', namn: 'Marsvinet Kex', emoji: '🐹', krav: 100, var: 'golv', fart: 7, sager: ['UI UI!', 'KEX VILL HA GURKA', 'PRRR'],
    pal: { O: '#c87a3a', W: '#fbf3e4', B: '#3a2a22', k: '#120c0c', n: '#e8909a', p: '#e8a0a0' },
    rows: ['...BB.........', '..BBOOWWWOO...', '.BOOkOWWWOOBB..', 'nOOOOOWWWOOBBB.', '.OOOOWWWWOOOOO.', '..OOOOOOOOOOO..', '...p.......p...'] },
  { id: 'skoldpadda', namn: 'Sköldpaddan Tusse', emoji: '🐢', krav: 150, var: 'golv', fart: 3, sager: ['TUSSE HAR INGEN BRÅDSKA', 'SAKTA MEN SÄKERT', 'HEJ HEJ'],
    pal: { G: '#3a7a3a', g: '#7ab84e', s: '#b6d46e', k: '#101810', y: '#e8d870' },
    rows: ['....GGGGG.....', '...GgGgGgG....', '..GgGgGgGgG.ss.', '..GGGGGGGGGsksk', '.sGyyyyyyyGGss.', '..ss.....ss....'] },
  { id: 'papegoja', namn: 'Papegojan Kapten', emoji: '🦜', krav: 220, var: 'pinne', sager: ['KAPTEN VILL HA KEX!', 'HEJ {P}!', 'RÄTT SVAR! RÄTT SVAR!', 'KRAAA!'],
    pal: { R: '#d83a3a', Y: '#f0c030', B: '#3a6ad8', b: '#2a2a2a', W: '#f4f4f4', k: '#101010', o: '#8a8a8a' },
    rows: ['...RRR...', '..RRRRR..', '..RRRkWb.', '..RRRRRbb', '...RRRRb.', '..RRYYRR.', '..RBBBRR.', '..RBBBRR.', '...BBBR..', '...BBB...', '....BB...', '...o.o...'] },
  // belöningar och paket (räknas inte till «alla sex»)
  { id: 'drake', namn: 'Draken Glöd', emoji: '🐉', krav: null, extra: 'album', var: 'golv', fart: 8, sager: ['ROAR! FAST SNÄLLT', 'GLÖD GILLAR KLISTERMÄRKEN', 'PUFF!'],
    pal: { D: '#4aa84a', d: '#2a7a2a', Y: '#e8d870', w: '#9ae09a', k: '#101010', n: '#e85a3a' },
    rows: ['..........dd..', '.........dDDd.', '....w....DkDDn', '...ww...DDDDD.', '..www..DDDD...', '.DDDDDDDDD....', 'DDYYYYYDD.....', 'dDDDDDDDD.....', '.DD..DD.......'] },
  { id: 'katt', namn: 'Katten Morris', emoji: '🐱', krav: null, extra: 'paket', var: 'golv', fart: 10, sager: ['MJAU!', 'MORRIS SPINNER', 'PURR PURR'],
    pal: { o: '#f0a040', O: '#c8742a', W: '#fbf1dc', k: '#1a1410', n: '#f08a9a' },
    rows: ['.........o.o', '.........ooo', '.........kok', '.........onO', 'O.......ooo.', 'Oooooooooo..', '.oOoOoOooW..', '.oooooooWW..', '.o.o...o.o..'] },
];
export const DJUREN = DJUR;
const SPRITE = {};
function sprite(d, flip) {
  const key = d.id + (flip ? 'L' : 'R');
  if (SPRITE[key]) return SPRITE[key];
  const w = Math.max(...d.rows.map((r) => r.length)), h = d.rows.length, c = document.createElement('canvas');
  c.width = w + 2; c.height = h + 2;
  const g = c.getContext('2d'), on = (x, y) => y >= 0 && y < h && x >= 0 && x < w && (d.rows[y][x] || '.') !== '.';
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {   // konturen: tomma rutor bredvid en färgad
    if (on(x, y)) continue;
    if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) { g.fillStyle = '#231a16'; g.fillRect((flip ? w - 1 - x : x) + 1, y + 1, 1, 1); }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ch = d.rows[y][x]; if (ch && ch !== '.') { g.fillStyle = d.pal[ch] || '#ff00ff'; g.fillRect((flip ? w - 1 - x : x) + 1, y + 1, 1, 1); } }
  return (SPRITE[key] = c);
}
export const harDjur = (id) => { const d = DJUR.find((x) => x.id === id); if (!d) return false; return d.krav != null ? X.stjarnor() >= d.krav : las().extra.djur.includes(id); };
export const valtDjur = () => { const id = las().djur; return id && harDjur(id) ? DJUR.find((d) => d.id === id) : null; };
// djuret som går runt: golvet vid fönstret (x 14–70, y 104–138), fisken i skålen och papegojan på fönsterbänken
const PET = { x: 40, y: 122, tx: 40, ty: 122, dir: 1, vila: 0, hopp: 0, bubbla: 0, text: '' };
// inflyttningen (a5): djuret hoppar tre gånger och ett hjärta stiger, i 1,8 s från första bilden i klassrummet
let INFLYTT = null;
export const djurHalsa = () => { if (INFLYTT) INFLYTT.vanta = false; };   // (figuren har kommit fram)
const djurHem = (d) => (d.var === 'golv' ? { x: PET.x, y: PET.y } : d.var === 'skal' ? { x: 29, y: 66 } : { x: 44, y: 66 });
function inflytt(c, x, top, t) {
  if (!INFLYTT || INFLYTT.id !== las().djur || INFLYTT.vanta) return 0;
  if (INFLYTT.t == null) INFLYTT.t = t;
  const e = t - INFLYTT.t; if (e > 1.8) { INFLYTT = null; return 0; }
  const hy = Math.round(top - 6 - e * 10), a = e > 1.3 ? 1 - (e - 1.3) / 0.5 : 1;
  c.globalAlpha = Math.max(0, a);
  for (const [dy, xs] of [[0, [1, 2, 4, 5]], [1, [0, 1, 2, 3, 4, 5, 6]], [2, [0, 1, 2, 3, 4, 5, 6]], [3, [1, 2, 3, 4, 5]], [4, [2, 3, 4]], [5, [3]]]) for (const dx of xs) { c.fillStyle = dy === 0 || dx === 0 ? '#ff8a9a' : '#e0304a'; c.fillRect(Math.round(x - 3 + dx), hy + dy, 1, 1); }
  c.globalAlpha = 1;
  return e < 1.2 ? Math.round(Math.abs(Math.sin(e * Math.PI * 2.5)) * 6) : 0;   // tre hopp
}
export function djurTick(dt) {
  const d = valtDjur(); if (!d || d.var !== 'golv') return;
  if (PET.vila > 0) { PET.vila -= dt; return; }
  const dx = PET.tx - PET.x, dy = PET.ty - PET.y, l = Math.hypot(dx, dy);
  if (l < 1) { PET.vila = 1.5 + Math.random() * 3.5; PET.tx = 16 + Math.random() * 54; PET.ty = 106 + Math.random() * 30; return; }
  const v = (d.fart || 8) * dt; PET.x += (dx / l) * Math.min(v, l); PET.y += (dy / l) * Math.min(v, l); PET.dir = dx >= 0 ? 1 : -1;
  if (d.hopp) PET.hopp += dt;
}
// ritas i klassrummets lista (sorteras efter fotlinjen fy) – en post per djur
export function djurIKlassen(t) {
  const d = valtDjur(); if (!d) return [];
  if (d.var === 'skal') return [{ fy: 64, draw: (c) => { fiskskal(c, 22, 63, t); inflytt(c, 29, 50, t); } }];
  if (d.var === 'pinne') return [{ fy: 64, draw: (c) => { pinne(c, 44, 63); const s = sprite(d, false), b = Math.sin(t * 3) > 0.8 ? 1 : 0, h = inflytt(c, 44, 59 - s.height, t); c.drawImage(s, 44 - (s.width >> 1), 59 - s.height + b - h); } }];
  const s = sprite(d, PET.dir < 0), rör = PET.vila <= 0, bob = d.hopp ? (rör ? Math.round(Math.abs(Math.sin(PET.hopp * 7)) * 4) : 0) : (rör && Math.floor(t * 6) % 2 ? 1 : 0);
  return [{ fy: PET.y, draw: (c) => { const h = inflytt(c, PET.x, Math.round(PET.y) - s.height - bob, t); if (h) PET.vila = Math.max(PET.vila, 0.3); c.fillStyle = 'rgba(20,12,28,0.25)'; c.fillRect(Math.round(PET.x - s.width / 2) + 1, Math.round(PET.y) - 1, s.width - 2, 2); c.drawImage(s, Math.round(PET.x - s.width / 2), Math.round(PET.y) - s.height - bob - h); } }];
}
export function djurTraff(x, y) {   // tryck på djuret: det säger något (skola.js visar bubblan)
  const d = valtDjur(); if (!d) return null;
  const [px, py] = d.var === 'golv' ? [PET.x, PET.y - 6] : d.var === 'skal' ? [29, 56] : [44, 52];
  if (Math.hypot(x - px, y - py) > 12) return null;
  if (d.var === 'golv') PET.vila = 2;
  play('click');
  return { d, at: { x: px, y: py - 10 } };
}
function fiskskal(c, x, foot, t) {   // glasskål med vatten, sand, växt och guldfisken som simmar
  const w = 15, h = 12, top = foot - h;
  for (let y = 0; y < h; y++) {
    const half = Math.round(Math.sqrt(1 - Math.pow((y - h * 0.55) / (h * 0.62), 2)) * (w / 2));
    const x0 = x + 7 - half; if (half <= 0) continue;
    c.fillStyle = y < 2 ? 'rgba(220,240,255,0.35)' : y > h - 3 ? '#e8d6a0' : 'rgba(120,190,240,0.85)'; c.fillRect(x0, top + y, half * 2, 1);
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(x0, top + y, 1, 1); c.fillStyle = '#5a7a98'; c.fillRect(x0 + half * 2 - 1, top + y, 1, 1);
  }
  c.fillStyle = '#3a9a4a'; c.fillRect(x + 3, top + 5, 1, 5); c.fillRect(x + 4, top + 7, 1, 3);
  const fx = x + 7 + Math.round(Math.sin(t * 1.4) * 4), fy = top + 5 + Math.round(Math.sin(t * 2.3) * 1), left = Math.cos(t * 1.4) < 0;
  c.fillStyle = '#f08a20'; c.fillRect(fx - 2, fy, 4, 2); c.fillRect(left ? fx + 2 : fx - 3, fy - 1, 1, 4);
  c.fillStyle = '#101010'; c.fillRect(left ? fx - 2 : fx + 1, fy, 1, 1);
  if (Math.floor(t * 1.5) % 3 === 0) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(fx + (left ? -3 : 3), fy - 2 - (Math.floor(t * 6) % 3), 1, 1); }
}
function pinne(c, x, foot) { c.fillStyle = '#7a5234'; c.fillRect(x - 1, foot - 6, 2, 6); c.fillRect(x - 6, foot - 6, 12, 1); c.fillStyle = '#5a3a22'; c.fillRect(x - 4, foot - 1, 8, 1); }

// ================= 📒 KLISTERMÄRKESALBUMET =================
const SIDOR = [
  { id: 'djur', namn: 'Djur', marken: [['hund', '🐶', 'Hunden'], ['katt', '🐱', 'Katten'], ['rav', '🦊', 'Räven'], ['uggla', '🦉', 'Ugglan'], ['igelkott', '🦔', 'Igelkotten'], ['panda', '🐼', 'Pandan']] },
  { id: 'rymd', namn: 'Rymden', marken: [['raket', '🚀', 'Raketen'], ['planet', '🪐', 'Saturnus'], ['mane', '🌙', 'Månen'], ['komet', '☄️', 'Kometen'], ['ufo', '🛸', 'Ufot'], ['stjarna', '⭐', 'Stjärnan']] },
  { id: 'sport', namn: 'Sport', marken: [['fotboll', '⚽', 'Fotbollen'], ['basket', '🏀', 'Basketbollen'], ['skridsko', '⛸️', 'Skridskon'], ['medalj', '🏅', 'Medaljen'], ['pokal', '🏆', 'Pokalen'], ['cykel', '🚲', 'Cykeln']] },
  { id: 'godis', namn: 'Fika', marken: [['glass', '🍦', 'Glassen'], ['munk', '🍩', 'Munken'], ['jordgubbe', '🍓', 'Jordgubben'], ['muffin', '🧁', 'Muffinsen'], ['klubba', '🍭', 'Klubban'], ['pizza', '🍕', 'Pizzan']] },
];
const MARKEN = SIDOR.flatMap((s) => s.marken.map(([id, e, n]) => ({ id, e, n, sida: s.id })));
export const ANTAL_MARKEN = MARKEN.length;
const BILD = {};
// klistermärket som pixelbild: emojin ritas litet (24 px) med vit kant och skalas upp skarpt (image-rendering: pixelated)
export function markeBild(id) {
  if (BILD[id]) return BILD[id];
  const m = MARKEN.find((x) => x.id === id); if (!m) return '';
  try {
    const n = 26, a = document.createElement('canvas'); a.width = a.height = n;
    const g = a.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '19px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText(m.e, n / 2, n / 2 + 1);
    const b = document.createElement('canvas'); b.width = b.height = n; const h = b.getContext('2d');
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) h.drawImage(a, dx, dy);
    h.globalCompositeOperation = 'source-in'; h.fillStyle = '#ffffff'; h.fillRect(0, 0, n, n); h.globalCompositeOperation = 'source-over'; h.drawImage(a, 0, 0);
    return (BILD[id] = b.toDataURL());
  } catch { return ''; }
}
const nyttMarkeTill = () => { const st = las(), kvar = MARKEN.filter((m) => !st.album.includes(m.id)); return kvar.length ? kvar[Math.floor(Math.random() * kvar.length)] : null; };
// ge ett nytt märke; svarar med raderna till rastrutan
function geMarke(varfor) {
  const st = las(), m = nyttMarkeTill(); if (!m) return [];
  st.album.push(m.id); const ut = [`<span class="sk-ny-marke"><img src="${markeBild(m.id)}" alt="" width="40" height="40"> <b>Nytt klistermärke: ${esc(m.n)}!</b> ${esc(varfor)} (${st.album.length} av ${MARKEN.length} i albumet)</span>`];
  const sida = SIDOR.find((s) => s.id === m.sida);
  if (sida.marken.every(([id]) => st.album.includes(id)) && !st.sidor.includes(sida.id)) { st.sidor.push(sida.id); X.ge(1000); ut.push(`📒 <b>Sidan ${esc(sida.namn)} är full!</b> Du får 1 000 kr.`); prestation('sida'); }
  if (st.album.length === MARKEN.length) {
    if (!st.kritor.includes('regnbage')) st.kritor.push('regnbage');
    if (!st.extra.djur.includes('drake')) st.extra.djur.push('drake');
    X.ge(3000); ut.push('🌈 <b>HELA ALBUMET!</b> Du får Regnbågskritan, draken Glöd och 3 000 kr.'); prestation('album');
  }
  spara(); return ut;
}

// ================= 🖍️ KRITLÅDAN =================
export const KRITOR = [
  { id: 'vit', namn: 'Vit krita', farg: '#e8ece4', pris: 0 },
  { id: 'rosa', namn: 'Rosa krita', farg: '#f7b6d8', pris: 500 },
  { id: 'mint', namn: 'Mintkrita', farg: '#9ff0c4', pris: 500 },
  { id: 'lila', namn: 'Lila krita', farg: '#cdb6ff', pris: 800 },
  { id: 'persika', namn: 'Persikokrita', farg: '#ffcfa8', pris: 800 },
  { id: 'regnbage', namn: 'Regnbågskrita', farg: null, extra: 'Hela albumet' },
  { id: 'guld', namn: 'Guldkrita', farg: '#f2c14e', extra: 'Startpaketet (föräldrasidan)' },
  { id: 'neon', namn: 'Neonkrita', farg: '#c6ff4d', extra: 'Fyrans paket (föräldrasidan)' },
];
export const REGNBAGE = ['#ff8a8a', '#ffc46b', '#fff07a', '#8ff0a0', '#8fd0ff', '#c9a2ff'];
const harKrita = (id) => las().kritor.includes(id) || las().extra.kritor.includes(id);
export const kritFarg = () => { const k = KRITOR.find((x) => x.id === las().krita && harKrita(x.id)); return k ? k.farg || 'regnbage' : '#e8ece4'; };

// ---------- köpen (kop.js lägger till det som paketen ger) ----------
export function gePaket({ djur = [], kritor = [] }) {
  const st = las();
  for (const d of djur) if (!st.extra.djur.includes(d)) st.extra.djur.push(d);
  for (const k of kritor) if (!st.extra.kritor.includes(k)) st.extra.kritor.push(k);
  spara(); X.andrat();
}

// ================= 📋 DAGLIGA UPPDRAG =================
const AMNEN = { matte: 'Matte', ganger: 'Gånger', klocka: 'Klockan', svenska: 'Svenska', engelska: 'Engelska', no: 'NO/SO' };
const MALLAR = [
  { id: 'lek2', text: 'Gör 2 lektioner', mal: 2, kr: 300, rakna: (e) => e.typ === 'lektion' },
  { id: 'lek3', text: 'Gör 3 lektioner', mal: 3, kr: 400, rakna: (e) => e.typ === 'lektion' },
  { id: 'tre', text: 'Få 3 stjärnor på en lektion', mal: 1, kr: 300, rakna: (e) => e.typ === 'lektion' && e.stj >= 3 },
  ...Object.entries(AMNEN).filter(([k]) => k !== 'ganger').map(([k, n]) => ({ id: 'amne_' + k, text: `Gör en lektion i ${n}`, mal: 1, kr: 300, rakna: (e) => e.typ === 'lektion' && e.tab === k })),
  { id: 'ganger', text: 'Gör en lektion i Gånger', mal: 1, kr: 300, rakna: (e) => (e.typ === 'lektion' && e.tab === 'ganger') || e.typ === 'drill' || e.typ === 'secret' },
  { id: 'ny', text: 'Prova en nivå du aldrig har gjort', mal: 1, kr: 400, rakna: (e) => e.typ === 'lektion' && e.ny },
  { id: 'fem', text: 'Svara rätt på första försöket 10 gånger', mal: 10, kr: 400, rakna: (e) => (e.typ === 'lektion' ? e.forsta : 0) },
  { id: 'drill', text: 'Träna huvudräkning (Gånger)', mal: 1, kr: 300, rakna: (e) => e.typ === 'drill' },
];
const dagNu = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function dagensUppdrag() {
  const st = las(), dag = dagNu();
  if (st.uppdrag?.dag === dag) return st.uppdrag;
  let s = [...dag].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);   // samma tre uppdrag hela dagen
  const rnd = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; };
  const valda = []; const pool = MALLAR.slice();
  while (valda.length < 3 && pool.length) { const i = Math.floor(rnd() * pool.length), m = pool.splice(i, 1)[0]; if (valda.some((v) => (v.startsWith('lek') && m.id.startsWith('lek')) || (v.startsWith('amne_') && m.id.startsWith('amne_')))) continue; valda.push(m.id); }
  st.uppdrag = { dag, lista: valda.map((id) => ({ id, n: 0, klar: false })), bonus: false }; spara();
  return st.uppdrag;
}
function uppdragHandelse(e) {
  const U = dagensUppdrag(), ut = [];
  for (const u of U.lista) {
    if (u.klar) continue;
    const m = MALLAR.find((x) => x.id === u.id); if (!m) continue;
    const add = +m.rakna(e) || 0; if (!add) continue;
    u.n = Math.min(m.mal, u.n + add);
    if (u.n >= m.mal) { u.klar = true; X.ge(m.kr); las().uppdragKlara++; ut.push(`📋 <b>Uppdrag klart: ${esc(m.text)}!</b> +${m.kr} kr`); }
  }
  if (!U.bonus && U.lista.every((u) => u.klar)) { U.bonus = true; X.ge(500); ut.push('🎉 <b>Alla dagens uppdrag klara!</b> +500 kr och ett klistermärke.'); ut.push(...geMarke('För dagens uppdrag.')); }
  if (las().uppdragKlara >= 10) prestation('uppdrag10');
  spara(); return ut;
}
// 🧭 Nivåtestet (rapporten 17 dec s6): erbjuds en gång (andra gången man sätter sig) och finns alltid under 🎯 Nivåer
export const nivatestErbjud = () => { const st = las(); if (st.nivatest || st.nivatestErbjuden) return false; st.nivatestErbjuden = dagNu(); spara(); return true; };
export const nivatestKlart = () => { las().nivatest = dagNu(); spara(); };
// ✏️ Veckans ord (rapporten 17 dec s4): en vuxen skriver in orden, fröken läser upp dem och barnet skriver
export const veckansOrd = () => { const o = las().ord; return o?.lista?.length ? o : null; };
export function sattOrd(lista) { las().ord = lista?.length ? { lista, satt: dagNu(), ny: true, bast: null } : null; spara(); X.andrat(); }
export function ordKlart(ratt, n) { const o = las().ord; if (!o) return; o.ny = false; o.bast = Math.max(o.bast ?? 0, ratt); o.gjort = dagNu(); o.n = n; spara(); }
// 📝 Veckans läxa (rapporten 17 dec s2): föräldern väljer ämne och nivå bakom spärren. Läxan är dagens första uppdrag
// varje dag tills föräldern byter den, och ger dubbla kronor (600 kr). Den räknas bara i den årskurs den gäller.
export const LAXA_KR = 600;
export const laxan = () => { const l = las().laxa; return l && l.grade === X.arskurs() ? l : null; };
export function sattLaxa(l) { las().laxa = l ? { ...l, satt: dagNu() } : null; spara(); X.andrat(); }
const laxaKlarIdag = () => !!dagensUppdrag().laxaKlar;
function laxaHandelse(e) {
  const l = laxan(), U = dagensUppdrag();
  if (!l || U.laxaKlar || e.typ !== 'lektion' || e.tab !== l.tab || e.grade !== l.grade || e.niva !== l.niva) return [];
  U.laxaKlar = true; X.ge(LAXA_KR); spara();
  return [`📝 <b>Läxan klar: ${esc(l.text)}!</b> +${LAXA_KR} kr, dubbla kronor.`];
}
export const uppdragKvar = () => dagensUppdrag().lista.filter((u) => !u.klar).length + (laxan() && !laxaKlarIdag() ? 1 : 0);
// välkommen tillbaka (rapporten 17 dec m2): fröken säger dagens första uppdrag, och 🎒 lyser tills ryggsäcken öppnats i dag
export const forstaUppdrag = () => { const l = laxan(); if (l && !laxaKlarIdag()) return `läxan: ${l.text}`; const u = dagensUppdrag().lista.find((x) => !x.klar); return u ? MALLAR.find((m) => m.id === u.id)?.text || '' : ''; };
export const ryggsackLyser = () => uppdragKvar() > 0 && las().oppnadDag !== dagNu();

// ================= 🎄 JULLOVSKALENDERN (rapporten 17 dec s5) =================
// 18 luckor, 20 dec–6 jan. Lucka 1 och 2 går att öppna direkt, sedan en ny varje dag (missade luckor går att ta igen).
// En lucka öppnas med en uppgift (svarsknappar) och ger ett klistermärke ur albumet, eller 200 kr när albumet är fullt.
const JUL_N = 18;
const testDag = () => { try { return localStorage.getItem('pixelskolan_testdag'); } catch { return null; } };   // (proven: YYYY-MM-DD)
const idag = () => { const t = testDag(); return t ? new Date(t + 'T12:00') : new Date(); };
export function julLage() {
  const d = idag(), y = d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear();
  const start = new Date(y, 11, 20, 12), nr = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12) - start) / 864e5) + 1;
  return { ar: y, nr, aktiv: nr >= 1 && nr <= JUL_N, upp: Math.max(Math.min(nr, JUL_N), 2) };
}
const julOppna = (ar) => { const st = las(); if (!st.jul || st.jul.ar !== ar) st.jul = { ar, oppna: {} }; return st.jul.oppna; };
export const julLyser = () => { const J = julLage(); if (!J.aktiv) return 0; const o = julOppna(J.ar); for (let k = 1; k <= J.upp; k++) if (!o[k]) return k; return 0; };
const julDatum = (ar, k) => { const d = new Date(ar, 11, 19 + k); return `${d.getDate()} ${['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'][d.getMonth()]}`; };
export function oppnaJulkalender(ny = 0) {
  const J = julLage(), o = julOppna(J.ar);
  const luckor = Array.from({ length: JUL_N }, (_, i) => {
    const k = i + 1, v = o[k], kan = k <= J.upp, dagnr = julDatum(J.ar, k).split(' ')[0];
    if (v) return `<div class="sk-lucka oppen${k === ny ? ' pop' : ''}" aria-label="Lucka ${k}, öppnad">${v === 'kr' ? '<span class="sk-l-kr">200 kr</span>' : `<img src="${markeBild(v)}" alt="" width="40" height="40">`}<small>${dagnr}</small></div>`;
    return kan ? `<button type="button" class="btn sk-lucka" data-lucka="${k}" aria-label="Öppna lucka ${k}"><b>${dagnr}</b><small>🎁</small></button>`
      : `<div class="sk-lucka last" aria-label="Lucka ${k}, öppnas ${julDatum(J.ar, k)}"><b>${dagnr}</b><small>🔒</small></div>`;
  }).join('');
  const kvar = JUL_N - Object.keys(o).length;
  const dlg = openModal('🎄 Jullovskalendern', `<p class="sp">En ny lucka varje dag till och med 6 januari. Svara rätt på luckans uppgift så får du ett klistermärke till albumet. ${kvar ? `${kvar} luckor kvar.` : 'Alla luckor är öppna. God jul och gott nytt år!'}</p><div class="sk-jul">${luckor}</div>`, [{ label: 'Stäng', cls: 'btn-go', onClick: closeModal }]);
  dlg.classList.add('sk-julruta');
  dlg.querySelectorAll('[data-lucka]').forEach((b) => (b.onclick = () => julLucka(+b.dataset.lucka)));
}
function julLucka(k) {
  const J = julLage(), u = X.julUppgift(); if (!u) return;
  const { q, amne, text, stor } = u;
  const dlg = openModal(`🎄 Lucka ${k} · ${julDatum(J.ar, k)}`, `<p class="sp">${esc(amne)}</p><p class="sk-jul-q">${esc(text)}</p>${stor ? `<p class="sk-big sk-jul-stor">${esc(stor)}</p>` : ''}<div class="sp-row sp-answers sk-jul-svar">${q.opts.map((op, i) => `<button type="button" class="btn" data-jsvar="${i}">${esc(op.label)}</button>`).join('')}</div><p class="sp sk-jul-fb" aria-live="polite"></p>`, [{ label: '← Kalendern', onClick: () => oppnaJulkalender() }]);
  dlg.querySelectorAll('[data-jsvar]').forEach((b) => (b.onclick = () => {
    const op = q.opts[+b.dataset.jsvar];
    if (op.value !== q.ans) { b.classList.add('btn-red'); b.disabled = true; play('fel'); dlg.querySelector('.sk-jul-fb').textContent = q.hint ? `Nästan! ${q.hint}` : 'Nästan! Försök igen.'; return; }
    b.classList.add('btn-go'); play('box');
    const o = julOppna(J.ar), rad = geMarke(`Från lucka ${k} i julkalendern.`);
    if (rad.length) o[k] = las().album[las().album.length - 1]; else { o[k] = 'kr'; X.ge(200); }
    spara(); X.andrat();
    toast(rad.length ? `🎄 Lucka ${k}: nytt klistermärke!` : `🎄 Lucka ${k}: 200 kr!`, 'good');
    setTimeout(() => oppnaJulkalender(k), 700);
  }));
}

// ================= 🏆 PRESTATIONER (Game Center i appen) =================
export const PRESTATIONER = [
  { id: 'forsta', namn: 'Första lektionen', text: 'Gör din första lektion.', ikon: '🎒' },
  { id: 'stj100', namn: '100 stjärnor', text: 'Samla 100 stjärnor.', ikon: '⭐' },
  { id: 'stj500', namn: '500 stjärnor', text: 'Samla 500 stjärnor.', ikon: '🌟' },
  { id: 'fyran', namn: 'Välkommen till fyran', text: 'Gör en lektion i årskurs 4.', ikon: '4️⃣' },
  { id: 'fyran10', namn: 'Fyrans stjärnelev', text: 'Få tre stjärnor på tio nivåer i årskurs 4.', ikon: '🏅' },
  { id: 'huvud25', namn: 'Blixtsnabb', text: 'Alla 25 rätt i Träna huvudräkning.', ikon: '⚡' },
  { id: 'sida', namn: 'En hel sida', text: 'Fyll en sida i klistermärkesalbumet.', ikon: '📒' },
  { id: 'album', namn: 'Hela albumet', text: 'Samla alla 24 klistermärken.', ikon: '🌈' },
  { id: 'djur3', namn: 'Djurvännen', text: 'Lås upp tre av klassens husdjur.', ikon: '🐹' },
  { id: 'djur6', namn: 'Hela djurhörnan', text: 'Lås upp alla sex husdjur.', ikon: '🦜' },
  { id: 'uppdrag10', namn: 'Uppdragsmästaren', text: 'Klara tio dagliga uppdrag.', ikon: '📋' },
  { id: 'krita', namn: 'Ny färg på tavlan', text: 'Byt till en ny krita.', ikon: '🖍️' },
];
function prestation(id) {
  const st = las(); if (st.pres.includes(id)) return false;
  st.pres.push(id); spara(); gcPrestation(id);
  const p = PRESTATIONER.find((x) => x.id === id); if (p) setTimeout(() => toast(`🏆 ${p.namn}!`, 'good'), 900);
  return true;
}
// stjärnorna och husdjuren kan ha räckt redan innan (gamla spelare): kollas vid start och efter varje lektion
function kollaPrestationer() {
  const s = X.stjarnor(), djur = DJUR.filter((d) => d.krav != null && s >= d.krav).length;
  if (X.lektioner() >= 1) prestation('forsta');
  if (s >= 100) prestation('stj100');
  if (s >= 500) prestation('stj500');
  if (djur >= 3) prestation('djur3');
  if (djur >= 6) prestation('djur6');
  const b4 = X.nivaer(4); if (Object.values(b4).flat().filter((n) => n >= 3).length >= 10) prestation('fyran10');
  gcStjarnor(s);
}

// ================= händelserna från skolan =================
// en avklarad lektion: { tab, grade, stj (1–3), forsta (rätt på första försöket), ny (nivån aldrig gjord förut) }.
// Svarar med HTML-rader till rastrutan (märken, uppdrag, husdjur).
export function efterLektion(e) {
  const fore = DJUR.filter((d) => d.krav != null && X.stjarnor() - e.stj < d.krav && X.stjarnor() >= d.krav);
  const ut = [];
  if (e.stj >= 3 || (e.stj === 2 && Math.random() < 0.5)) ut.push(...geMarke(e.stj >= 3 ? 'För tre stjärnor.' : 'För en bra lektion.'));
  ut.push(...laxaHandelse({ typ: 'lektion', ...e }), ...uppdragHandelse({ typ: 'lektion', ...e }));
  for (const d of fore) { ut.push(`${d.emoji} <b>${esc(d.namn)} vill bo i klassrummet!</b> Välj det i 🎒 Ryggsäcken.`); las().sett['djur_' + d.id] = 0; }
  if (e.grade === 4) prestation('fyran');
  kollaPrestationer(); spara();
  return ut;
}
export function efterOvning(typ, { allaRatt = false } = {}) {   // 'drill' (huvudräkningen) eller 'secret' (meddelandet)
  const ut = uppdragHandelse({ typ });
  if (typ === 'drill' && allaRatt) prestation('huvud25');
  kollaPrestationer(); return ut;
}
export function vidStart() { dagensUppdrag(); kollaPrestationer(); }
export const raderHtml = (rader) => (rader.length ? `<div class="sk-rast-nytt">${rader.map((r) => `<p>${r}</p>`).join('')}</div>` : '');

// ================= 🎒 RYGGSÄCKEN (en ruta med flikar) =================
const FLIKAR = [['uppdrag', '📋 Uppdrag'], ['album', '📒 Album'], ['djur', '🐹 Husdjur'], ['kritor', '🖍️ Kritor'], ['pres', '🏆 Prestationer']];
export function oppnaRyggsack(flik = 'uppdrag') {
  settNu('ryggsack'); settNu('flik_' + flik);
  if (las().oppnadDag !== dagNu()) { las().oppnadDag = dagNu(); spara(); X.andrat(); }
  const st = las(), kr = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} kr`;
  let body = '';
  if (flik === 'uppdrag') {
    const U = dagensUppdrag(), l = laxan();
    const laxa = l ? `<div class="sk-upp laxa${U.laxaKlar ? ' klar' : ''}"><b>${U.laxaKlar ? '✅' : '📝'}</b><span>Läxan: ${esc(l.text)}<small>${U.laxaKlar ? 'Klart för i dag!' : 'Från en vuxen'} · ${kr(LAXA_KR)}, dubbla kronor</small></span>${U.laxaKlar ? '' : '<button type="button" class="btn btn-small btn-go" data-gorlaxa>Gör läxan</button>'}</div>` : '';
    body = `<p class="sp">Tre nya uppdrag varje dag. Klarar du alla tre får du 500 kr extra och ett klistermärke.</p><div class="sk-uppdrag">${laxa}${U.lista.map((u) => { const m = MALLAR.find((x) => x.id === u.id); return `<div class="sk-upp${u.klar ? ' klar' : ''}"><b>${u.klar ? '✅' : '⬜'}</b><span>${esc(m.text)}<small>${u.klar ? 'Klart!' : `${u.n} av ${m.mal}`} · ${kr(m.kr)}</small></span></div>`; }).join('')}</div>
      <p class="sp">${U.bonus ? '🎉 Alla dagens uppdrag är klara. Nya i morgon!' : `${U.lista.filter((u) => u.klar).length} av 3 klara i dag.`} Uppdrag klara totalt: ${st.uppdragKlara}.</p>`;
  } else if (flik === 'album') {
    body = `<p class="sp">Tre stjärnor på en lektion ger alltid ett nytt klistermärke, två stjärnor ibland. En hel sida ger 1 000 kr, och hela albumet ger Regnbågskritan och draken Glöd. Du har ${st.album.length} av ${MARKEN.length}.</p>
      ${SIDOR.map((s) => `<div class="sk-sida"><h3>${esc(s.namn)}${st.sidor.includes(s.id) ? ' ✅' : ''}</h3><div class="sk-marken">${s.marken.map(([id, , n]) => st.album.includes(id) ? `<figure class="sk-marke"><img src="${markeBild(id)}" alt="${esc(n)}" width="52" height="52"><figcaption>${esc(n)}</figcaption></figure>` : '<figure class="sk-marke tom"><span>?</span><figcaption>&nbsp;</figcaption></figure>').join('')}</div></div>`).join('')}`;
  } else if (flik === 'djur') {
    const s = X.stjarnor();
    body = `<p class="sp">Stjärnorna du samlar låser upp klassens husdjur. Välj vilket som ska bo i klassrummet – tryck på djuret där så säger det något. Du har ${s} stjärnor.</p><div class="sk-djur">${DJUR.map((d) => {
      const har = harDjur(d.id), val = st.djur === d.id && har, krav = d.krav != null ? `${d.krav} ⭐` : d.extra === 'album' ? 'Hela albumet' : 'Fyrans paket';
      return `<button type="button" class="btn sk-dj${val ? ' on' : ''}${har ? '' : ' last'}" data-djur="${d.id}" ${har ? '' : 'disabled'}><span class="sk-dj-bild" data-pet="${d.id}"></span><b>${esc(d.namn)}</b><small>${val ? 'Bor i klassrummet' : har ? 'Tryck för att välja' : `🔒 ${krav}`}</small>${nyttMarke('djur_' + d.id) && har ? '<span class="sk-nytt">NYTT</span>' : ''}</button>`;
    }).join('')}</div>${st.djur ? '<p><button type="button" class="btn btn-small" data-djur="">Inget djur i klassrummet</button></p>' : ''}`;
  } else if (flik === 'kritor') {
    body = `<p class="sp">Kritan du skriver med på tavlan. Köp nya färger för kronorna i plånboken – du har ${kr(X.pengar())}.</p><div class="sk-kritor">${KRITOR.map((k) => {
      const har = harKrita(k.id), val = st.krita === k.id && har, kan = !har && k.pris && X.pengar() >= k.pris;
      const prov = k.farg ? `<i class="sk-kr-prov" style="color:${k.farg}">ABC 123</i>` : `<i class="sk-kr-prov">${[...'ABC 123'].map((c, i) => `<span style="color:${REGNBAGE[i % REGNBAGE.length]}">${c}</span>`).join('')}</i>`;
      return `<button type="button" class="btn sk-kr${val ? ' on' : ''}" data-krita="${k.id}" ${har || kan ? '' : 'disabled'}>${prov}<b>${esc(k.namn)}</b><small>${val ? 'Används nu' : har ? 'Tryck för att använda' : k.pris ? `Köp för ${kr(k.pris)}` : `🔒 ${esc(k.extra)}`}</small></button>`;
    }).join('')}</div>`;
  } else {
    body = `<p class="sp">${st.pres.length} av ${PRESTATIONER.length} prestationer.${gcFinns() ? ' De syns också i Game Center.' : ''}</p><div class="sk-pres">${PRESTATIONER.map((p) => `<div class="sk-pr${st.pres.includes(p.id) ? ' klar' : ''}"><b>${st.pres.includes(p.id) ? p.ikon : '🔒'}</b><span>${esc(p.namn)}<small>${esc(p.text)}</small></span></div>`).join('')}</div>`;
  }
  const tabs = `<div class="sp-row sk-flikar">${FLIKAR.map(([k, l]) => `<button type="button" class="btn btn-small${k === flik ? ' btn-gold' : ''}" data-flik="${k}">${l}${k !== flik && nytt('flik_' + k) ? ' <span class="sk-nytt">NYTT</span>' : ''}</button>`).join('')}</div>`;
  const dlg = openModal('🎒 Ryggsäcken', tabs + body, [...(flik === 'pres' && gcFinns() ? [{ label: '🎮 Game Center', onClick: () => gcVisa() }] : []), { label: 'Stäng', cls: 'btn-go', onClick: closeModal }]);
  dlg.classList.add('sk-rygg');
  dlg.querySelectorAll('[data-flik]').forEach((b) => (b.onclick = () => oppnaRyggsack(b.dataset.flik)));
  dlg.querySelector('[data-gorlaxa]')?.addEventListener('click', () => { const l = laxan(); if (l) X.gorLaxa(l); });
  dlg.querySelectorAll('[data-pet]').forEach((el) => { const d = DJUR.find((x) => x.id === el.dataset.pet); if (d.rows) { const c = sprite(d, false), big = document.createElement('canvas'); big.width = c.width * 3; big.height = c.height * 3; const g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, big.width, big.height); el.append(big); } else el.textContent = d.emoji; });
  dlg.querySelectorAll('[data-djur]').forEach((b) => (b.onclick = () => {
    const id = b.dataset.djur || null; if (id && !harDjur(id)) return; st.djur = id; if (id) st.sett['djur_' + id] = 1; spara(); play('click'); X.andrat();
    if (!id) { oppnaRyggsack('djur'); return; }
    // husdjuret flyttar in (rapporten 17 dec a5): rutan stängs, figuren går dit och djuret hoppar med ett hjärta
    const d = DJUR.find((x) => x.id === id); closeModal(); INFLYTT = { id, t: null, vanta: false }; INFLYTT.vanta = !!X.inflytt(djurHem(d));
    toast(`${d.emoji} ${d.namn} bor nu i klassrummet!`, 'good');
  }));
  dlg.querySelectorAll('[data-krita]').forEach((b) => (b.onclick = () => {
    const k = KRITOR.find((x) => x.id === b.dataset.krita); if (!k) return;
    if (!harKrita(k.id)) { if (!k.pris || X.pengar() < k.pris) return; X.ge(-k.pris); st.kritor.push(k.id); play('ok'); toast(`🖍️ ${k.namn} ligger i kritlådan!`, 'good'); }
    if (st.krita !== k.id && k.id !== 'vit') prestation('krita');
    st.krita = k.id; spara(); X.sparat(); oppnaRyggsack('kritor');
  }));
}

// ================= «Nytt i Pixelskolan» (E6) – en gång för den som spelat förut =================
export function nyheterEnGang(harSpelat) {
  const st = las(); if (st.sett.nyheter16) return false;
  st.sett.nyheter15 = 1; st.sett.nyheter16 = 1; spara();   // (1.6: den nya rutan ersätter 1.5-rutan för den som inte sett någon)
  if (!harSpelat) return false;
  visaNyheter16();
  return true;
}
// 1.6 (rapporten s7, s8): årskurs 1, syskonen, julkalendern, veckans ord och läxan – en gång för den som spelat förut
function visaNyheter16() {
  openModal('🎉 Nytt i Pixelskolan', `<p class="sk-big">Årskurs 1 och syskon!</p>
    <ul class="sk-nyheter"><li><b>Årskurs 1</b> – 51 nya nivåer: talen till 20, bokstäverna och ljuden, klockan hel och halv. Välj den under 🧑 Figur och klass.</li>
    <li><b>👥 Syskon</b> – upp till fyra elever på samma enhet, var och en med egen figur, årskurs och plånbok. En vuxen lägger till dem under 👪 För föräldrar.</li>
    ${julLage().aktiv ? '<li><b>🎄 Jullovskalendern</b> – en ny lucka varje dag hela jullovet.</li>' : ''}
    <li><b>✏️ Veckans ord</b> och <b>📝 veckans läxa</b> – en vuxen skriver in dem under 👪 För föräldrar.</li></ul>`, [
    { label: 'Stäng', cls: 'btn-go', onClick: closeModal },
  ]);
}
// rutan när som helst (djuplänken pixelskolan://arskurs4 från App Store-händelsen)
export function visaNyheter() {
  const st = las(); if (!st.sett.nyheter15) { st.sett.nyheter15 = 1; spara(); }
  openModal('🎉 Nytt i Pixelskolan', `<p class="sk-big">Årskurs 4 är öppen!</p>
    <ul class="sk-nyheter"><li><b>Årskurs 4</b> – 59 nya nivåer: tal till 10 000, decimaltal, procent, area, ekvationer, verbens tempus, ordspråk, Norden, planeterna och mycket mer. Välj den under 🧑 Figur och klass.</li>
    <li><b>🐹 Klassens husdjur</b> – stjärnorna låser upp sex djur som bor i klassrummet.</li>
    <li><b>📒 Klistermärkesalbumet</b> – 24 märken att samla, med belöningar för hela sidor.</li>
    <li><b>🖍️ Kritlådan</b> – skriv på tavlan i nya färger.</li>
    <li><b>📋 Dagliga uppdrag</b> och <b>🏆 prestationer</b>.</li></ul>
    <p class="sp">Allt finns i 🎒 Ryggsäcken, knappen under bilden i klassrummet.</p>`, [
    { label: 'Senare', onClick: closeModal },
    { label: '🎒 Öppna Ryggsäcken', cls: 'btn-go', onClick: () => { closeModal(); oppnaRyggsack('djur'); } },
  ]);
}
