// 📖 GUIDEN (regeln för alla appar som släpps, Carl 2026-12-13): sex korta steg första gången man börjar skolan.
// Varje steg pekar på den riktiga knappen under bilden (guldkant). Kan hoppas över och öppnas igen under ? → 📖 Guiden.
import { openModal, closeModal } from './sf/js/core/ui.js';

const NYCKEL = 'pixelskolan_guide';
const STEG = [
  { ik: '🪑', rubrik: 'Sätt dig i bänken', text: 'Klicka på den lediga bänken i klassrummet, eller på knappen 🪑 Sätt dig. Då ser du tavlan på nära håll och lektionen börjar.', peka: 'sit' },
  { ik: '✏️', rubrik: 'Svara på tavlan', text: 'Skriv svaret med knapparna i rutan under tavlan – det hamnar på tavlan – och tryck på den gröna Klar. Fem uppgifter, sedan blir det rast.' },
  { ik: '🎯', rubrik: 'Välj ämne och nivå', text: 'Flikarna Matte, Gånger, Klockan, Svenska, Engelska och NO/SO finns i rutan. Knappen 🎯 Nivåer visar alla nivåer och dina stjärnor.' },
  { ik: '🏬', rubrik: 'Rast i gallerian', text: 'Varje stjärna blir kronor i plånboken. Den blå dörren – eller knappen 🏬 Gallerian – leder till butikerna med kläder, leksaker och möbler.', peka: 'shop' },
  { ik: '🎒', rubrik: 'Ryggsäcken', text: 'Här finns dagens uppdrag, klistermärkesalbumet, klassens husdjur, kritlådan och dina prestationer.', peka: 'bag' },
  { ik: '🧑', rubrik: 'Figur och klass', text: 'Byt årskurs (2, 3 eller 4), ändra din figur och döp klasskompisarna. Den här guiden finns kvar under ?-knappen.', peka: 'class' },
];
const sett = () => { try { return !!localStorage.getItem(NYCKEL); } catch { return true; } };
const markera = () => { try { localStorage.setItem(NYCKEL, '1'); } catch { /* ok */ } };
const avPeka = () => document.querySelectorAll('.sk-peka').forEach((el) => el.classList.remove('sk-peka'));
const modal = () => document.getElementById('modal');

export function visaGuide(i = 0) {
  const s = STEG[i]; if (!s) return stang();
  avPeka();
  const dlg = openModal(`📖 Guiden · ${i + 1} av ${STEG.length}`, `<div class="sk-guide"><span class="sk-guide-ik">${s.ik}</span><div><p class="sk-big">${s.rubrik}</p><p>${s.text}</p></div></div>
    <p class="sk-guide-prickar">${STEG.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</p>`, [
    { label: 'Hoppa över', onClick: stang, hidden: i === STEG.length - 1 },
    ...(i ? [{ label: '← Tillbaka', onClick: () => visaGuide(i - 1) }] : []),
    { label: i === STEG.length - 1 ? 'Nu kör vi!' : 'Nästa →', cls: 'btn-go', onClick: () => visaGuide(i + 1) },
  ], { closable: false });
  dlg.classList.add('sk-guide-dlg'); modal()?.classList.add('sk-guide-pa');
  if (s.peka) document.querySelector(`#sk-below [data-b="${s.peka}"]`)?.classList.add('sk-peka');
  return dlg;
}
function stang() { markera(); avPeka(); modal()?.classList.remove('sk-guide-pa'); closeModal(); }
// första gången skolan börjar (nya spelare); svarar true om guiden visades
export function guideForstaGangen() { if (sett()) return false; visaGuide(0); return true; }
export const guideSett = sett;
