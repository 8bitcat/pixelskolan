// ⭐ BETYGSFRÅGAN (Carl 2026-12-07, steg 2 för fler nedladdningar: fler betyg i App Store). Apples egen ruta
// «Gillar du Pixelskolan?» (SKStoreReviewController via @capacitor-community/in-app-review, appen 1.2+) visas bara
// efter en avklarad lektion med minst två stjärnor – rastrutan är framme, så barnet är aldrig mitt i en uppgift.
// Aldrig under de första veckorna: minst 14 dagar sedan appen först öppnades och minst 5 avklarade lektioner.
// Högst var 120:e dag, och Apple själv visar rutan högst tre gånger om året. På webben och i appen 1.1 (utan
// tillägget) händer ingenting. Lagras under en egen nyckel (inte 'snabbfilen…', se iso.js).
const NYCKEL = 'pixelskolan_betyg';   // { forst: ms (första start), senast: ms (senaste frågan), n: antal frågor }
const DAGAR = 120, VECKOR_DAGAR = 14, LEKTIONER = 5;
const las = () => { try { const v = JSON.parse(localStorage.getItem(NYCKEL) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const spara = (v) => { try { localStorage.setItem(NYCKEL, JSON.stringify(v)); } catch { /* lagring avstängd */ } };
const plugin = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.InAppReview || null : null; } catch { return null; } };

// första starten räknas från den här versionen (äldre spelare börjar räkna nu)
{ const s = las(); if (!s.forst) { s.forst = Date.now(); spara(s); } }
export const betygLage = () => las();   // (proven)

// En avklarad lektion. Frågar Apple om rutan när villkoren är uppfyllda; svarar true om frågan ställdes.
export function betygEfterLektion({ stjarnor = 0, lektioner = 0 } = {}, { fordrojning = 1800 } = {}) {
  const P = plugin() || (typeof window !== 'undefined' ? window.__betygTest : null);   // (__betygTest: proven)
  if (!P?.requestReview) return false;
  if (stjarnor < 2 || lektioner < LEKTIONER) return false;                          // ett glatt ögonblick, och inte för en ny spelare
  const s = las(), nu = Date.now();
  if (!s.forst || nu - s.forst < VECKOR_DAGAR * 864e5) return false;                  // några veckors användning först
  if (s.senast && nu - s.senast < DAGAR * 864e5) return false;                        // högst var 120:e dag
  s.senast = nu; s.n = (s.n | 0) + 1;
  spara(s);
  setTimeout(() => { try { P.requestReview()?.catch?.(() => {}); } catch { /* ok */ } }, fordrojning);
  return true;
}
