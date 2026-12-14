// 🔔 NOTISER (grundregel 4 och expansion E6, 2026-12-14). Lokala påminnelser – ingen server, inget lämnar enheten.
// Pluginet @capacitor/local-notifications finns från appen 1.3; på webben och i äldre appar gör modulen ingenting.
//   • Frågan ställs en gång, i rastrutan efter den andra lektionen (ett glatt ögonblick, aldrig vid start).
//   • Vid varje start läggs två påminnelser om: om 2 dagar kl. 16 («dagens uppdrag väntar») och om 5 dagar kl. 16
//     («Ny värld öppen: årskurs 4»). Spelar man innan dess flyttas de fram, så den som spelar varje dag får inga.
//   • Högst en notis om dagen, aldrig på kvällen. Av/på finns på föräldrasidan.
const NYCKEL = 'pixelskolan_notiser';   // 'pa' | 'av' (saknas = inte frågat)
const BAS = 4100;
const P = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.LocalNotifications || null : null; } catch { return null; } };
export const notiserFinns = () => !!P();
const lage = () => { try { return localStorage.getItem(NYCKEL); } catch { return null; } };
const satt = (v) => { try { localStorage.setItem(NYCKEL, v); } catch { /* ok */ } };
export const notiserPa = () => lage() === 'pa';
const kl16 = (dagar) => { const d = new Date(); d.setDate(d.getDate() + dagar); d.setHours(16, 0, 0, 0); return d; };
const TEXTER = [
  { id: 1, dagar: 2, title: 'Pixelskolan 📋', body: 'Dagens tre uppdrag väntar – och klassens husdjur undrar var du är!' },
  { id: 2, dagar: 5, title: 'Ny värld öppen! 🎉', body: 'Årskurs 4 är öppen i Pixelskolan: 59 nya nivåer, klistermärken och husdjur.' },
];
export async function planera() {
  const p = P(); if (!p || lage() !== 'pa') return 0;
  try {
    const r = await p.checkPermissions(); if (r.display !== 'granted') return 0;
    await p.cancel({ notifications: TEXTER.map((t) => ({ id: BAS + t.id })) }).catch(() => {});
    await p.schedule({ notifications: TEXTER.map((t) => ({ id: BAS + t.id, title: t.title, body: t.body, schedule: { at: kl16(t.dagar) } })) });
    return TEXTER.length;
  } catch { return 0; }
}
export async function slaPa() {
  const p = P(); if (!p) return false;
  try { let r = await p.checkPermissions(); if (r.display !== 'granted') r = await p.requestPermissions(); if (r.display !== 'granted') { satt('av'); return false; } } catch { satt('av'); return false; }
  satt('pa'); await planera(); return true;
}
export async function slaAv() { satt('av'); const p = P(); if (p) await p.cancel({ notifications: TEXTER.map((t) => ({ id: BAS + t.id })) }).catch(() => {}); }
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
export function notisStart() { if (notiserFinns()) planera(); }
