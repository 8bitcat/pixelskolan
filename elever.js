// Syskon på samma iPad (rapporten 17 dec s7): upp till fyra elever, var och en med egen figur, årskurs,
// plånbok, album, läxa och logg. Den aktiva elevens data ligger som vanligt i localStorage (alla nycklar
// som börjar med «pixelskolan» utom de delade nedan). De andra elevernas nycklar ligger sparade i
// 'pixelskolan_elever'. Bytet görs vid start: bytElev() skriver vem som ska spela och laddar om sidan,
// och den här modulen (som importeras allra först i skola.js, före iso.js) byter nycklarna innan någon
// annan modul hunnit läsa dem. Då kan inget gammalt minne skriva över den nya elevens data.
const KEY = 'pixelskolan_elever';
export const MAX_ELEVER = 4;
// delas av alla elever: köpen (gäller hela familjen), betygsfrågan, påminnelserna, pushkoden och engångsstädningen
const DELADE = new Set([KEY, 'pixelskolan_kop', 'pixelskolan_betyg', 'pixelskolan_notiser', 'pixelskolan_push', 'pixelskolan:repair1', 'pixelskolan_testdag']);
const SP = Storage.prototype, get0 = SP.getItem, set0 = SP.setItem, del0 = SP.removeItem, key0 = SP.key;
let ls = null; try { ls = window.localStorage; } catch { /* lagring avstängd */ }
const egen = (k) => typeof k === 'string' && k.startsWith('pixelskolan') && !DELADE.has(k);
const levande = () => { const o = {}; if (!ls) return o; for (let i = 0; i < ls.length; i++) { const k = key0.call(ls, i); if (egen(k)) o[k] = get0.call(ls, k); } return o; };
const rensa = () => { for (const k of Object.keys(levande())) del0.call(ls, k); };
const skriv = (data) => { for (const [k, v] of Object.entries(data || {})) if (egen(k) && typeof v === 'string') set0.call(ls, k, v); };

// namn, figur och årskurs ur en elevs sparfil (skola.js: 'pixelskolan-v3')
function info(data) {
  try {
    const s = JSON.parse(data?.['pixelskolan-v3'] || 'null');
    if (s?.ME?.name) return { namn: String(s.ME.name).slice(0, 20), look: s.ME.look || null, grade: s.grade | 0 || 0, klass: String(s.KLASS || '').slice(0, 4) };
  } catch { /* trasig sparfil */ }
  return { namn: '', look: null, grade: 0, klass: '' };
}
const nyId = () => 'e' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
function las() {
  let st = null; try { st = JSON.parse(ls ? get0.call(ls, KEY) || 'null' : 'null'); } catch { st = null; }
  if (!st || typeof st !== 'object' || !Array.isArray(st.lista) || !st.lista.length) st = { aktiv: 0, lista: [{ id: nyId(), data: null }] };
  st.lista = st.lista.filter((e) => e && typeof e === 'object').slice(0, MAX_ELEVER);
  if (!st.lista.length) st.lista = [{ id: nyId(), data: null }];
  st.aktiv = Math.max(0, Math.min(st.lista.length - 1, st.aktiv | 0));
  st.lista.forEach((e, i) => { if (i === st.aktiv) e.data = null; else if (!e.data || typeof e.data !== 'object') e.data = {}; });
  return st;
}
const spara = (st) => { if (!ls) return false; try { set0.call(ls, KEY, JSON.stringify(st)); return true; } catch { return false; } };

// ---------- bytet vid start ----------
let NYSS = false;
(function bytVidStart() {
  if (!ls) return;
  const st = las();
  if (st.byt == null) return;
  const mal = st.byt; st.byt = null; NYSS = true;
  const fran = st.aktiv, snap = levande();
  if (mal === fran || (mal !== 'ny' && !st.lista[mal]) || (mal === 'ny' && st.lista.length >= MAX_ELEVER)) { spara(st); return; }
  // 1) den som slutar spela sparas först – går det inte (fullt) blir det inget byte
  st.lista[fran].data = snap; Object.assign(st.lista[fran], info(snap));
  if (!spara(st)) { st.lista[fran].data = null; spara(st); NYSS = false; return; }
  // 2) den nya elevens nycklar in
  rensa();
  const ny = mal === 'ny' ? { id: nyId(), data: {} } : st.lista[mal];
  try { skriv(ny.data); } catch { rensa(); skriv(snap); st.lista[fran].data = null; spara(st); NYSS = false; return; }
  if (mal === 'ny') st.lista.push(ny);
  ny.data = null; st.aktiv = st.lista.indexOf(ny);
  spara(st);
})();

/** true när sidan nyss laddats om för ett elevbyte (då visas inte «Vem spelar?» igen) */
export const nyssBytt = () => NYSS;
export const antalElever = () => las().lista.length;
/** eleverna i ordning, den aktiva med sina levande uppgifter */
export function elever() {
  const st = las();
  return st.lista.map((e, i) => {
    const d = i === st.aktiv ? info(levande()) : { namn: e.namn || '', look: e.look || null, grade: e.grade || 0, klass: e.klass || '', ...(e.data ? info(e.data) : {}) };
    return { i, id: e.id, aktiv: i === st.aktiv, ...d, namn: d.namn || 'Ny elev' };
  });
}
/** byt till elev i (eller 'ny' = en ny elev). Anroparen sparar sitt minne först. Sidan laddas om. */
export function bytElev(i) {
  const st = las();
  if (i === st.aktiv) return false;
  if (i === 'ny' ? st.lista.length >= MAX_ELEVER : !st.lista[i]) return false;
  st.byt = i;
  if (!spara(st)) return false;
  setTimeout(() => location.reload(), 60);
  return true;
}
/** ta bort en elev som inte spelar just nu (figur, plånbok och allt annat för den eleven) */
export function taBortElev(i) {
  const st = las();
  if (i === st.aktiv || !st.lista[i]) return false;
  const aktivId = st.lista[st.aktiv].id;
  st.lista.splice(i, 1);
  st.aktiv = st.lista.findIndex((e) => e.id === aktivId);
  return spara(st);
}
