// 🎮 GAME CENTER (bonusregel 12 / expansion E5, 2026-12-14): topplistan «Flest stjärnor» och prestationerna i
// utbyggnad.js. Pluginet är eget (ios-linux/mall/GameCenterPlugin.swift, som i Imperium) och finns från appen 1.3.
// På webben och i äldre appar gör modulen ingenting. Inloggningen är tyst; spelet väntar aldrig på Game Center.
const ID = 'io.eightbitcat.pixelskolan.';
export const GC_TOPPLISTA = ID + 'stjarnor';
export const gcId = (prestation) => ID + 'pres.' + prestation;
const P = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.GameCenter || null : null; } catch { return null; } };
export const gcFinns = () => !!P();
let inloggad = false, startad = false, senastStj = -1;
const ko = [];   // prestationer som kom före inloggningen
export function gcStart() {
  const p = P(); if (!p || startad) return;
  startad = true;
  p.signIn().then((r) => { inloggad = !!r?.inloggad; if (inloggad) for (const f of ko.splice(0)) f(); }).catch(() => {});
}
const nar = (f) => { if (!P()) return; if (inloggad) f(); else { ko.push(f); gcStart(); } };
export function gcPrestation(id) { nar(() => P().reportAchievement({ id: gcId(id), percent: 100 }).catch(() => {})); }
export function gcStjarnor(n) {
  if (!(n > 0) || n === senastStj) return;
  senastStj = n;
  nar(() => P().submitScore({ leaderboardId: GC_TOPPLISTA, score: Math.round(n) }).catch(() => {}));
}
export function gcVisa() { const p = P(); if (!p) return; p.show().then((r) => { if (r && r.ok === false) import('./sf/js/core/ui.js').then(({ toast }) => toast('Logga in i Game Center under Inställningar på iPaden eller iPhonen.')); }).catch(() => {}); }
