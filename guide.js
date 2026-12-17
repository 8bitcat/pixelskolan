// 📖 GUIDEN (regeln för alla appar som släpps, Carl 2026-12-13; grundregel 1c 2026-12-15; rapporten 17 dec u3).
// Spelaren gör för att komma framåt: skärmen tonas ner, den riktiga knappen lyser och guiden går vidare först när
// barnet trycker på just den. Bara steget som enbart förklarar (flikarna) har «Nästa». Kan hoppas över och öppnas
// igen under ? → 📖 Guiden. skola.js berättar vad som händer med guideHandelse('sit' | 'svar' | 'lektion').
// Knapparna i listen (🎒, 🧑, 🏬) märker guiden själv.
const modalUp = () => { const m = document.getElementById('modal'); return !!m && !m.classList.contains('hidden'); };

const NYCKEL = 'pixelskolan_guide';
const BELOW = (b) => `#sk-below [data-b="${b}"]`;
const STEG = [
  { id: 'sit', ik: '🪑', rubrik: 'Sätt dig i bänken', text: 'Tryck på 🪑 Sätt dig. Då går du till den lediga bänken och lektionen börjar.', mal: BELOW('sit'), vanta: 'sit' },
  { id: 'svar', ik: '✏️', rubrik: 'Svara på tavlan', text: 'Skriv svaret med knapparna och tryck på den gröna Klar.', mal: '#skolpanel', ton: false, plats: '#sk-below', vanta: 'svar' },
  { id: 'flikar', ik: '🎯', rubrik: 'Ämnen och nivåer', text: 'Här byter du ämne och nivå. Efter fem uppgifter blir det rast.', mal: '#skolpanel .sp-row', ton: false, plats: '#sk-below', nasta: true },
  // (sedan väntar guiden tills lektionen är slut och rastrutan är stängd)
  { id: 'bag', ik: '🎒', rubrik: 'Ryggsäcken', text: 'Tryck på 🎒 Ryggsäcken. Där finns dagens uppdrag, klistermärkena och klassens husdjur.', mal: BELOW('bag'), vanta: 'bag', efterLektion: true },
  { id: 'class', ik: '🧑', rubrik: 'Figur och klass', text: 'Tryck på 🧑 Figur och klass. Där byter du årskurs och figur och döper kompisarna.', mal: BELOW('class'), vanta: 'class' },
  { id: 'shop', ik: '🏬', rubrik: 'Rast i gallerian', text: 'Stjärnorna har blivit kronor. Tryck på 🏬 Gallerian och handla! Guiden finns kvar under ?.', mal: BELOW('shop'), vanta: 'shop' },
];
const sett = () => { try { return !!localStorage.getItem(NYCKEL); } catch { return true; } };
const markera = () => { try { localStorage.setItem(NYCKEL, '1'); } catch { /* ok */ } };

let G = null;   // { i, lektionKlar, tick, el }
const stegNu = () => (G ? STEG[G.i] : null);

// ---------- händelser ----------
export function guideHandelse(namn) {
  if (!G) return;
  if (namn === 'lektion') G.lektionKlar = true;
  const s = stegNu();
  if (s && s.vanta === namn && !(s.efterLektion && !G.lektionKlar)) nasta();
}
// trycken i listen (fångas före spelets egen hanterare, så att guiden hinner flytta fram)
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('#sk-below [data-b]'); if (!b || !G) return;
  if (b.dataset.b === 'help') return;
  guideHandelse(b.dataset.b);
}, true);

function nasta() {
  if (!G) return;
  G.i++;
  if (G.i >= STEG.length) return stang();
  G.ritad = '';
}

// ---------- ritningen ----------
function bygg() {
  const el = document.createElement('div');
  el.id = 'sk-coach';
  el.innerHTML = `<div class="sk-c-ton" data-d="t"></div><div class="sk-c-ton" data-d="b"></div><div class="sk-c-ton" data-d="l"></div><div class="sk-c-ton" data-d="r"></div>
    <div class="sk-c-ring"></div>
    <div class="sk-c-bubbla" role="dialog" aria-live="polite"><div class="sk-c-rad"><span class="sk-c-ik"></span><div><b class="sk-c-rubrik"></b><p class="sk-c-text"></p></div></div>
      <div class="sk-c-fot"><span class="sk-c-prickar"></span><button type="button" class="btn btn-small sk-c-hoppa">Hoppa över</button><button type="button" class="btn btn-small btn-go sk-c-nasta">Nästa →</button></div></div>`;
  (document.getElementById('sf') || document.body).append(el);
  el.querySelector('.sk-c-hoppa').onclick = () => stang();
  el.querySelector('.sk-c-nasta').onclick = () => nasta();
  return el;
}
function rektangel(sel) {
  const e = document.querySelector(sel); if (!e || e.hidden) return null;
  const r = e.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? r : null;
}
function rita() {
  if (!G) return;
  const s = stegNu(), el = G.el;
  // vila medan en ruta är öppen (Ryggsäcken, Din klass, rasten) och innan lektionen är slut när steget kräver det
  const r = s && rektangel(s.mal);
  el.dataset.steg = s ? s.id : '';
  G.vilar = !s || modalUp() || (s.efterLektion && !G.lektionKlar) || !r;
  el.classList.toggle('vilar', G.vilar);
  if (G.vilar) return;
  const W = innerWidth, H = innerHeight, m = 5;
  const x0 = Math.max(0, r.left - m), y0 = Math.max(0, r.top - m), x1 = Math.min(W, r.right + m), y1 = Math.min(H, r.bottom + m);
  const ton = s.ton !== false;
  el.classList.toggle('uton', !ton);
  const sats = (d, css) => Object.assign(el.querySelector(`[data-d="${d}"]`).style, css);
  sats('t', { left: '0px', top: '0px', width: W + 'px', height: y0 + 'px' });
  sats('b', { left: '0px', top: y1 + 'px', width: W + 'px', height: Math.max(0, H - y1) + 'px' });
  sats('l', { left: '0px', top: y0 + 'px', width: x0 + 'px', height: (y1 - y0) + 'px' });
  sats('r', { left: x1 + 'px', top: y0 + 'px', width: Math.max(0, W - x1) + 'px', height: (y1 - y0) + 'px' });
  Object.assign(el.querySelector('.sk-c-ring').style, { left: x0 + 'px', top: y0 + 'px', width: (x1 - x0) + 'px', height: (y1 - y0) + 'px' });
  const bub = el.querySelector('.sk-c-bubbla');
  if (G.ritad !== s.id) {
    G.ritad = s.id;
    el.querySelector('.sk-c-ik').textContent = s.ik;
    el.querySelector('.sk-c-rubrik').textContent = s.rubrik;
    el.querySelector('.sk-c-text').textContent = s.text;
    el.querySelector('.sk-c-nasta').hidden = !s.nasta;
    el.querySelector('.sk-c-prickar').innerHTML = STEG.map((_, k) => `<i class="${k === G.i ? 'on' : ''}"></i>`).join('');
  }
  // bubblan där den får plats utan att täcka knappen: under, över, till vänster eller till höger
  // under lektionen ligger bubblan på listen bredvid, så att den aldrig täcker tavlan
  const pr = s.plats && rektangel(s.plats);
  if (pr && pr.width >= 100) {
    const bw = Math.min(360, pr.width - 8); bub.style.width = bw + 'px'; bub.classList.toggle('smal', bw < 200);
    bub.style.left = Math.max(4, Math.min(W - bw - 4, pr.left + 4)) + 'px';
    bub.style.top = Math.max(4, Math.min(H - bub.offsetHeight - 4, pr.top + 4)) + 'px';
    return;
  }
  const bw = Math.min(360, W - 16); bub.style.width = bw + 'px'; bub.classList.remove('smal');
  const bh = bub.offsetHeight, gap = 10, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const klamX = (x) => Math.max(8, Math.min(W - bw - 8, x)), klamY = (y) => Math.max(8, Math.min(H - bh - 8, y));
  const lagen = [
    [y1 + gap + bh <= H - 4, klamX(cx - bw / 2), y1 + gap],
    [y0 - gap - bh >= 4, klamX(cx - bw / 2), y0 - gap - bh],
    [x0 - gap - bw >= 4, x0 - gap - bw, klamY(cy - bh / 2)],
    [x1 + gap + bw <= W - 4, x1 + gap, klamY(cy - bh / 2)],
  ];
  const [, bx, by] = lagen.find((l) => l[0]) || [0, klamX(cx - bw / 2), 8];
  bub.style.left = bx + 'px'; bub.style.top = by + 'px';
}

export function visaGuide() {
  stang(true);
  G = { i: 0, lektionKlar: false, ritad: '', vilar: false, el: bygg() };
  // sitter man redan börjar guiden vid tavlan
  if (!rektangel(STEG[0].mal) && rektangel('#skolpanel')) G.i = 1;
  rita();
  G.tick = setInterval(rita, 150);
  return G.el;
}
function stang(tyst = false) {
  if (!tyst || G) markera();
  if (G) { clearInterval(G.tick); G.el.remove(); }
  G = null;
}
// första gången skolan börjar (nya spelare); svarar true om guiden visades
export function guideForstaGangen() { if (sett()) return false; visaGuide(); return true; }
export const guideSett = sett;
export const guideSteg = () => (G ? { id: stegNu()?.id, i: G.i, vilar: G.vilar } : null);
