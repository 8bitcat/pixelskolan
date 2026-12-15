// 🔒 Föräldraspärren (Kids-reglerna, Apples 1.3): ett tal som barnen inte kan räkna ut (tvåsiffrigt gånger
// tvåsiffrigt). Står framför allt som kostar pengar (Extrapaket, kop.js) och allt som leder ut ur appen
// («Fler spel från 8bitcat», flerspel.js).
import { openModal, closeModal } from './sf/js/core/ui.js';

export function vuxenSparr(varfor, ok) {
  const a = 13 + Math.floor(Math.random() * 7), b = 13 + Math.floor(Math.random() * 7);
  const dlg = openModal('🔒 För vuxna', `<p>${varfor} Be en vuxen svara på frågan:</p><p class="sk-big">Hur mycket är ${a} · ${b}?</p>
    <p><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" class="sk-sparr" aria-label="Svaret" autocomplete="off"></p><p class="sp sk-sparr-fel" hidden>Fel svar. Fråga en vuxen.</p>`, [
    { label: 'Avbryt', onClick: closeModal },
    { label: 'Fortsätt', cls: 'btn-go', onClick: () => { const v = +dlg.querySelector('.sk-sparr').value; if (v === a * b) ok(); else dlg.querySelector('.sk-sparr-fel').hidden = false; } },
  ]);
  setTimeout(() => dlg.querySelector('.sk-sparr')?.focus(), 50);
  return dlg;
}
