// 🔗 DJUPLÄNKAR (appen 1.3.1, 2026-12-15). App Store-händelsen «Årskurs 4 öppnar» länkar till pixelskolan://arskurs4.
// Pluginet @capacitor/app finns från appen 1.3.1. På webben och i äldre appar gör modulen ingenting.
//   • Startas appen av länken: getLaunchUrl() ger adressen.
//   • Är appen redan igång: händelsen appUrlOpen.
// Bara adresser som börjar med pixelskolan:// tas emot. Det som står efter är målet ('arskurs4').
const P = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.App || null : null; } catch { return null; } };
export const djuplankFinns = () => !!P();

export function mal(url) {
  const m = /^pixelskolan:\/\/\/?([a-z0-9-]+)/i.exec(String(url || ''));
  return m ? m[1].toLowerCase() : null;
}

export async function djuplankStart(oppna) {
  const p = P(); if (!p) return;
  // vid kallstart kan samma adress komma både som getLaunchUrl och appUrlOpen: samma adress inom 3 s räknas en gång
  let sist = null, nar = 0;
  const ta = (url) => { const m = mal(url); if (!m || (url === sist && Date.now() - nar < 3000)) return; sist = url; nar = Date.now(); oppna(m); };
  try { p.addListener('appUrlOpen', (e) => ta(e?.url)); } catch { /* ok */ }
  try { const r = await p.getLaunchUrl(); if (r?.url) ta(r.url); } catch { /* ok */ }
}
