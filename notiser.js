// 🔔 NOTISER (grundregel 4, 5 och bonus 15).
// Lokala påminnelser (@capacitor/local-notifications, appen 1.3+):
//   • Frågan ställs en gång, i rastrutan efter den andra lektionen (ett glatt ögonblick, aldrig vid start).
//   • Vid varje start läggs påminnelser om: om 2 dagar kl. 16 («dagens uppdrag väntar») och om 5 dagar kl. 16
//     («ny årskurs»). Spelar man innan dess flyttas de fram, så den som spelar varje dag får inga.
//   • Högst en notis om dagen, aldrig på kvällen. Av/på finns på föräldrasidan.
// Servernotiser (@capacitor/push-notifications, appen 1.5+): när påminnelserna är på skickas telefonens pushkod
// till vår egen server pixelskolan.8bitcat.io (server/). Den skickar en notis från fröken efter 3, 7 och 14 dagar
// utan lektion (kl. 16–18), sedan är det tyst, och en nyhet ibland (ny årskurs). Servern får bara pushkoden,
// tidszonen och när appen senast öppnades – inget namn, inget konto. Påminnelserna av = koden tas bort på servern.
// Med servernotiser läggs bara den första lokala påminnelsen (dag 2), så att det aldrig blir två samma dag.
// Välkommen tillbaka-gåvan: den som kommer tillbaka efter minst 3 dagar får 300 kr av fröken (en gång per gång).
const NYCKEL = 'pixelskolan_notiser';   // 'pa' | 'av' (saknas = inte frågat)
const PUSHKOD = 'pixelskolan_push';      // telefonens pushkod (delas av syskonen, elever.js)
const SENAST = 'pixelskolan_senast';     // ms när eleven senast lämnade appen (per elev) – för gåvan
export const SERVER = 'https://pixelskolan.8bitcat.io';
const BAS = 4100;
const plug = (n) => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.[n] || null : null; } catch { return null; } };
const P = () => plug('LocalNotifications');
const PN = () => plug('PushNotifications');
const las = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const skriv = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ok */ } };
export const notiserFinns = () => !!P();
const lage = () => { try { return localStorage.getItem(NYCKEL); } catch { return null; } };
const satt = (v) => { try { localStorage.setItem(NYCKEL, v); } catch { /* ok */ } };
export const notiserPa = () => lage() === 'pa';
const kl16 = (dagar) => { const d = new Date(); d.setDate(d.getDate() + dagar); d.setHours(16, 0, 0, 0); return d; };
const TEXTER = [
  { id: 1, dagar: 2, title: 'Pixelskolan 📋', body: 'Dagens tre uppdrag väntar – och klassens husdjur undrar var du är!' },
  { id: 2, dagar: 5, title: 'Ny årskurs öppen! 🎉', body: 'Årskurs 1 har öppnat i Pixelskolan: 51 nya nivåer. Nu kan syskon spela med var sin figur.' },
];
// med servernotiser sköter servern dag 3, 7 och 14 – då läggs bara dag 2 lokalt
const lokala = () => (las(PUSHKOD) && PN() ? TEXTER.filter((t) => t.id === 1) : TEXTER);
export async function planera() {
  const p = P(); if (!p || lage() !== 'pa') return 0;
  try {
    const r = await p.checkPermissions(); if (r.display !== 'granted') return 0;
    await p.cancel({ notifications: TEXTER.map((t) => ({ id: BAS + t.id })) }).catch(() => {});
    const lista = lokala();
    await p.schedule({ notifications: lista.map((t) => ({ id: BAS + t.id, title: t.title, body: t.body, schedule: { at: kl16(t.dagar) } })) });
    return lista.length;
  } catch { return 0; }
}
export async function slaPa() {
  const p = P(); if (!p) return false;
  try { let r = await p.checkPermissions(); if (r.display !== 'granted') r = await p.requestPermissions(); if (r.display !== 'granted') { satt('av'); return false; } } catch { satt('av'); return false; }
  satt('pa'); await planera(); registreraPush(); return true;
}
export async function slaAv() { satt('av'); tillServern(); const p = P(); if (p) await p.cancel({ notifications: TEXTER.map((t) => ({ id: BAS + t.id })) }).catch(() => {}); }

// ---------- servernotiser ----------
// pushkoden till servern vid start, när appen kommer fram och när påminnelserna slås av/på
export function tillServern() {
  const token = las(PUSHKOD); if (!token) return false;
  try { fetch(SERVER + '/token', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, tz: new Date().getTimezoneOffset(), on: lage() === 'pa' }) }).catch(() => {}); } catch { return false; }
  return true;
}
// samma lov som de lokala påminnelserna – ingen ny fråga på iOS när de redan är på
async function registreraPush() {
  const pn = PN(); if (!pn || lage() !== 'pa') return;
  try {
    let r = await pn.checkPermissions();
    if (r?.receive === 'prompt') r = await pn.requestPermissions();
    if (r?.receive === 'granted') await pn.register();
  } catch { /* ok */ }
}
function pushStart() {
  const pn = PN(); if (!pn) return;
  try {
    pn.addListener('registration', (t) => { if (t?.value) { const ny = t.value !== las(PUSHKOD); skriv(PUSHKOD, t.value); tillServern(); if (ny) planera(); } });
    pn.addListener('registrationError', () => {});
  } catch { /* ok */ }
  registreraPush();
}

// ---------- välkommen tillbaka-gåvan (bonus 15) ----------
export const GAVA_KR = 300, GAVA_DAGAR = 3;
// kollar och nollställer: ger GAVA_KR om eleven var borta minst 3 dagar sedan förra gången, annars 0
export function tillbakaGava(nu = Date.now()) {
  const forra = +las(SENAST) || 0;
  skriv(SENAST, String(nu));
  return forra && nu - forra >= GAVA_DAGAR * 864e5 ? GAVA_KR : 0;
}
// skola.js: ge(kr) körs vid start och när appen kommer fram efter minst 3 dagar i bakgrunden
export function tillbakaStart(ge, harSparfil) {
  const k = harSparfil ? tillbakaGava() : (tillbakaGava(), 0);
  if (k) ge(k);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { skriv(SENAST, String(Date.now())); return; }
    const kr = tillbakaGava(); if (kr) ge(kr);
    tillServern();
  });
}
// rastrutans knapp efter andra lektionen: true om frågan ska visas
export const fragaNu = (lektioner) => notiserFinns() && !lage() && lektioner >= 2;
export const fragaHtml = () => '<p class="sk-notisfraga">🔔 Vill du att Pixelskolan påminner dig om att träna? <button type="button" class="btn btn-small btn-go" data-notis="ja">Ja tack</button> <button type="button" class="btn btn-small" data-notis="nej">Nej tack</button></p>';
export function kopplaFraga(dlg) {
  dlg.querySelectorAll('[data-notis]').forEach((b) => (b.onclick = async () => {
    const rad = b.closest('.sk-notisfraga');
    if (b.dataset.notis === 'ja') { const ok = await slaPa(); if (rad) rad.textContent = ok ? '🔔 Påminnelserna är på. De går att stänga av på föräldrasidan.' : '🔕 Notiserna är avstängda i enhetens inställningar.'; }
    else { satt('av'); rad?.remove(); }
  }));
}
export function notisStart() { if (notiserFinns()) planera(); pushStart(); tillServern(); }
