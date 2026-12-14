// 🛍️ EXTRAPAKET (expansion E4, 2026-12-14) – köp i appen, bara för föräldrar.
// Pixelskolan är en läxapp för barn i åk 2–4. Därför (marknadsföringslagen, Apples 1.3 och grundregel G7):
//   • Butiken finns bara på föräldrasidan (? → För föräldrar → Extrapaket), bakom en föräldraspärr: ett tal som
//     barnen inte kan räkna ut (tvåsiffrigt gånger tvåsiffrigt). Ingen figur i spelet säger «köp», och inga rutor
//     om köp dyker upp av sig själva.
//   • Allt lärande är gratis. Paketen ger kronor till gallerian och kosmetika (kritor, katten Morris).
//   • Bara i iOS-appen 1.3+ (@capgo/native-purchases = StoreKit 2). Priserna kommer från Apple i användarens valuta.
// Varje transaktion bokförs en gång (transactionId). Engångsköpen följer Apple-kontot (Återställ köp, tyst vid start).
import { openModal, closeModal, toast, esc } from './sf/js/core/ui.js';
import { play } from './sf/js/core/sound.js';
import { gePaket } from './utbyggnad.js';

const SKU = 'io.eightbitcat.pixelskolan.';
export const PAKET = [
  { id: 'startpaket', sku: SKU + 'startpaket', typ: 'evig', icon: '🎒', namn: 'Startpaketet', text: '2 000 kr i plånboken och Guldkritan till tavlan.', kr: 2000, kritor: ['guld'] },
  { id: 'fyranpaket', sku: SKU + 'fyranpaket', typ: 'evig', icon: '🐱', namn: 'Fyrans paket', text: 'Katten Morris som husdjur i klassrummet, Neonkritan och 5 000 kr.', kr: 5000, djur: ['katt'], kritor: ['neon'], marke: 'Populärast' },
  { id: 'allt', sku: SKU + 'allt', typ: 'evig', icon: '🌟', namn: 'Allt-paketet', text: 'Allt i Startpaketet och Fyrans paket: 7 000 kr, katten Morris, Guldkritan och Neonkritan.', kr: 7000, djur: ['katt'], kritor: ['guld', 'neon'], marke: 'Bäst värde' },
  { id: 'pengar', sku: SKU + 'pengar3000', typ: 'pengar', icon: '💰', namn: 'Pengapåse', text: '3 000 kr i plånboken att handla för i gallerian.', kr: 3000 },
];
const KEY = 'pixelskolan_kop';
let S = null;
const las = () => { if (S) return S; try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { S = null; } if (!S || typeof S !== 'object') S = {}; S.tx = Array.isArray(S.tx) ? S.tx : []; S.agda = Array.isArray(S.agda) ? S.agda : []; return S; };
const spara = () => { try { localStorage.setItem(KEY, JSON.stringify(las())); } catch { /* ok */ } };
export const kopLage = () => JSON.parse(JSON.stringify(las()));

let X = { ge: () => {} };
export function kopplaKop(x) { X = { ...X, ...x }; }
const P = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.NativePurchases || null : null; } catch { return null; } };
export const butikFinns = () => !!P();
const ager = (p) => las().agda.includes(p.id) || (p.id !== 'allt' && p.typ === 'evig' && las().agda.includes('allt') && (p.id === 'startpaket' || p.id === 'fyranpaket'));

// leverera innehållet (kronorna bara första gången ett engångsköp kommer in)
function leverera(p, { pengar = true } = {}) {
  if (p.djur || p.kritor) gePaket({ djur: p.djur || [], kritor: p.kritor || [] });
  if (pengar && p.kr) X.ge(p.kr);
}
export function bokfor(tx) {
  const p = PAKET.find((x) => x.sku === tx?.productIdentifier); if (!p) return null;
  const st = las(), id = String(tx.transactionId || '');
  if (tx.revocationDate) { if (p.typ === 'evig') { st.agda = st.agda.filter((x) => x !== p.id); spara(); } return null; }
  if (id && st.tx.includes(id)) return null;
  if (id) { st.tx.push(id); if (st.tx.length > 200) st.tx.splice(0, st.tx.length - 200); }
  const forsta = p.typ !== 'evig' || !st.agda.includes(p.id);
  if (p.typ === 'evig' && !st.agda.includes(p.id)) st.agda.push(p.id);
  spara(); leverera(p, { pengar: forsta });
  return p;
}
let priser = null;
async function hamtaPriser() {
  const p = P(); if (!p) return null; if (priser) return priser;
  const r = await p.getProducts({ productIdentifiers: PAKET.map((x) => x.sku), productType: 'inapp' });
  priser = {}; for (const x of r?.products || []) if (x?.identifier) priser[x.identifier] = String(x.priceString || '');
  return priser;
}
let upptagen = false;
async function kopa(pk) {
  const p = P(); if (!p || upptagen || (pk.typ === 'evig' && ager(pk))) return;
  upptagen = true; rita(pk.id);
  try {
    const tx = await p.purchaseProduct({ productIdentifier: pk.sku, productType: 'inapp', quantity: 1, isConsumable: pk.typ === 'pengar' });
    const v = bokfor(tx); if (v) { play('ok'); toast(`${v.icon} ${v.namn} är klart – tack!`, 'good'); }
  } catch (e) {
    const m = String(e?.message || e || '');
    if (/pending/i.test(m)) toast('Köpet väntar på godkännande (Be om att få köpa). Det kommer in när det är klart.');
    else if (!/cancel/i.test(m)) toast('Köpet gick inte igenom. Försök igen om en stund.', 'bad');
  }
  upptagen = false; rita();
}
export async function aterstall({ tyst = false } = {}) {
  const p = P(); if (!p) return 0;
  try {
    if (!tyst) await p.restorePurchases();
    const r = await p.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    const st = las(); let n = 0;
    for (const tx of r?.purchases || []) {
      const pk = PAKET.find((x) => x.sku === tx?.productIdentifier);
      if (pk?.typ === 'evig' && !tx.revocationDate && !st.agda.includes(pk.id)) { st.agda.push(pk.id); leverera(pk, { pengar: false }); n++; }   // (kronorna kom redan på den gamla enheten)
      else if (pk?.typ === 'evig' && !tx.revocationDate) leverera(pk, { pengar: false });   // kritor och katt tillbaka efter «Börja om»
    }
    spara();
    if (!tyst) { toast(n ? `${n} köp återställda.` : 'Allt som är köpt finns redan här.', n ? 'good' : ''); rita(); }
    return n;
  } catch { if (!tyst) toast('Det gick inte att återställa just nu.', 'bad'); return 0; }
}
export function kopStart() {
  const p = P(); if (!p) return;
  try { p.addListener?.('transactionUpdated', (tx) => { const v = bokfor(tx); if (v) { play('ok'); toast(`${v.icon} ${v.namn} är klart – tack!`, 'good'); } }); } catch { /* ok */ }
  setTimeout(() => aterstall({ tyst: true }).catch(() => {}), 5000);
}

// ---------- föräldraspärren ----------
export function oppnaExtrapaket() {
  if (!butikFinns()) { toast('Extrapaketen finns i iOS-appen.'); return; }
  const a = 13 + Math.floor(Math.random() * 7), b = 13 + Math.floor(Math.random() * 7);
  const dlg = openModal('🔒 För vuxna', `<p>Extrapaketen kostar riktiga pengar. Be en vuxen svara på frågan:</p><p class="sk-big">Hur mycket är ${a} · ${b}?</p>
    <p><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" class="sk-sparr" aria-label="Svaret" autocomplete="off"></p><p class="sp sk-sparr-fel" hidden>Fel svar. Fråga en vuxen.</p>`, [
    { label: 'Avbryt', onClick: closeModal },
    { label: 'Fortsätt', cls: 'btn-go', onClick: () => { const v = +dlg.querySelector('.sk-sparr').value; if (v === a * b) { rita(); hamtaPriser().then(() => rita()).catch(() => rita(null, true)); } else dlg.querySelector('.sk-sparr-fel').hidden = false; } },
  ]);
  setTimeout(() => dlg.querySelector('.sk-sparr')?.focus(), 50);
}
const TITEL = '🛍️ Extrapaket';
function rita(laddar = null, fel = false) {
  const rows = PAKET.map((p) => {
    const din = p.typ === 'evig' && ager(p), pris = priser?.[p.sku] || '';
    const knapp = din ? '<span class="ok">✓ Köpt</span>' : `<button type="button" class="btn btn-small ${pris && !laddar ? 'btn-go' : ''}" data-kop="${p.id}" ${!pris || laddar ? 'disabled' : ''}>${laddar === p.id ? 'Köper …' : pris || (fel ? '–' : '…')}</button>`;
    return `<div class="sk-paket"><span class="sk-pk-ik">${p.icon}</span><span class="sk-pk-txt"><b>${esc(p.namn)}</b>${p.marke ? ` <em class="sk-pk-marke">${esc(p.marke)}</em>` : ''}<small>${esc(p.text)}</small></span>${knapp}</div>`;
  }).join('');
  const dlg = openModal(TITEL, `<p class="sp">Allt lärande i Pixelskolan är gratis. Paketen ger kronor till gallerian och saker att pynta med. De betalas via Apple; med Familjedelning kan du använda «Be om att få köpa».</p>${rows}
    ${fel ? '<p class="bad">Priserna gick inte att hämta just nu. Kontrollera internet och försök igen.</p>' : ''}`, [
    { label: 'Återställ köp', onClick: () => aterstall() },
    { label: 'Stäng', cls: 'btn-go', onClick: closeModal },
  ]);
  dlg.querySelectorAll('[data-kop]').forEach((b) => (b.onclick = () => kopa(PAKET.find((p) => p.id === b.dataset.kop))));
}
