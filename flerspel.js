// 👪 FÖR FÖRÄLDRAR + «Fler spel från 8bitcat» (Carl 2026-12-07, steg 2 för fler nedladdningar). Föräldrasidan
// nås via ?-knappen, aldrig mitt i lektionerna.
// 2026-12-15 (tornet «🔗 Dela + Fler spel»): rutan med de andra spelen leder ut ur appen till App Store, så den ligger
// nu bakom föräldraspärren (sparr.js, som Extrapaketen). Listan hämtas med flerspel8.hamta (appar.8bitcat.io, bara
// spel som är ute just nu) och visar bara appar med åldersgränsen 4+ (fältet alder från tjänsten; ALDER_OK när det
// saknas). Utan nät: den inbyggda listan med ikonerna i assets/flerspel/. Pixelskolan delar inget (ingen dela-knapp finns).
import './flerspel8.js';
import { openModal, closeModal, esc } from './sf/js/core/ui.js';
import { vuxenSparr } from './sparr.js';

export const PIXELSKOLAN_ID = '6821125548';
const BUNDLE = 'io.eightbitcat.pixelskolan';
const CT = 'pixelskolan-flerspel';
export const butik = (id, ct) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=${encodeURIComponent(ct)}&mt=8`;

// inbyggd lista (reserv utan nät) – ikonerna ligger i appen
export const FLER_SPEL = [
  { id: '6818844405', bundle: 'io.eightbitcat.pixelcity', ikon: 'assets/flerspel/pixelcity.png', namn: 'Pixelcity', text: 'Livet i pixelstaden: jobb, hem, kläder och vänner.' },
  { id: '6839119728', bundle: 'io.eightbitcat.mobilfabriken', ikon: 'assets/flerspel/mobilfabriken.png', namn: 'Mobilfabriken', text: 'Bygg mobiltelefoner och ett företag från 2007.' },
  { id: '6841989640', bundle: 'io.eightbitcat.momiji', ikon: 'assets/flerspel/momiji.png', namn: 'Momiji: Lär dig japanska', text: 'Tecken, ord och skrivlektioner, steg för steg.' },
].map((a) => ({ ...a, url: butik(a.id, CT) }));
const TEXT = Object.fromEntries(FLER_SPEL.map((a) => [a.id, a.text]));

// 4+ i App Store (trackContentRating, 15 dec). Imperium (9+) och spel med högre gräns visas inte i en barnapp.
export const ALDER_OK = new Set(['io.eightbitcat.pixelcity', 'io.eightbitcat.mobilfabriken', 'io.eightbitcat.momiji',
  'io.eightbitcat.pixelpizza', 'io.eightbitcat.schooltycoon', 'io.eightbitcat.kitebelltower', 'io.eightbitcat.raingutter']);

const rad = (a) => `<a class="sk-fler-app" href="${esc(a.url)}" target="_blank" rel="noopener" data-app="${esc(a.id)}"><img src="${esc(a.ikon)}" alt="" width="60" height="60" onerror="this.style.visibility='hidden'"><span><b>${esc(a.namn)}</b><small>${esc(TEXT[a.id] || a.genre || '')}</small></span></a>`;
// 15 dec: tjänsten skickar åldersgränsen (alder: «4+», «9+», «12+»). Bara 4+ visas. flerspel8.js får inte ändras och
// skickar inte maxalder, så samma sållning görs här. Saknas fältet (reservlistan, en sparad lista från före 15 dec): ALDER_OK.
const fyraPlus = (a) => (a.alder ? a.alder === '4+' : ALDER_OK.has(a.bundle));
const lista = (appar) => appar.filter((a) => fyraPlus(a) && a.bundle !== BUNDLE && /apps\.apple\.com\//.test(a.url || '')).map(rad).join('');

// efter spärren: den inbyggda listan direkt, sedan den hämtade när den kommer
function visaFlerSpel() {
  const dlg = openModal('🎮 Fler spel från 8bitcat', `<p class="sp">Våra andra appar för barn, i App Store.</p><div class="sk-fler"><div class="sk-fler-lista">${lista(FLER_SPEL)}</div></div>`, [
    { label: 'Stäng', cls: 'btn-go', onClick: closeModal },
  ]);
  window.flerspel8.hamta({ app: 'pixelskolan', bundle: BUNDLE, reserv: FLER_SPEL }).then((appar) => {
    const html = lista(appar || []), el = dlg.querySelector('.sk-fler-lista');
    if (html && el && dlg.isConnected) el.innerHTML = html;
  }).catch(() => { /* den inbyggda listan står kvar */ });
}
export function oppnaFlerSpel() {
  vuxenSparr('Här finns länkar till App Store.', visaFlerSpel);
}

// 💛 Betygsätt och tipsa (rapporten 17 dec p4): bakom spärren på föräldrasidan. Betyget skrivs i App Store, och tipset
// delas med telefonens delningsruta (eller ett mejl där den saknas). Länken har ct=tipsa så att vi ser hämtningarna.
export function oppnaTipsa(tillbaka) {
  vuxenSparr('Här finns länkar till App Store.', () => {
    const recension = butik(PIXELSKOLAN_ID, 'betyg').replace('?', '?action=write-review&'), lank = butik(PIXELSKOLAN_ID, 'tipsa'), text = 'Pixelskolan tränar läxorna i åk 1–4: matte, gångertabellerna, klockan, stavning, engelska och NO/SO. Utan reklam och utan konton.';
    const dela = typeof navigator.share === 'function';
    const dlg = openModal('💛 Tycker ni om Pixelskolan?', `<p>Ett betyg i App Store hjälper andra föräldrar att hitta appen. Det tar en halv minut.</p>
      <p><a class="btn btn-go" href="${recension}" target="_blank" rel="noopener">⭐ Betygsätt i App Store</a></p>
      <p class="sp">Känner ni någon vars barn har läxor i matte eller stavning?</p>
      <p>${dela ? '<button type="button" class="btn" data-dela>✉️ Tipsa en annan förälder</button>' : `<a class="btn" href="mailto:?subject=${encodeURIComponent('Tips: Pixelskolan')}&body=${encodeURIComponent(`${text}\n\n${lank}`)}">✉️ Tipsa en annan förälder</a>`}</p>`, [
      ...(tillbaka ? [{ label: '← Föräldrar', onClick: tillbaka }] : []),
      { label: 'Stäng', cls: 'btn-go', onClick: closeModal },
    ]);
    dlg.querySelector('[data-dela]')?.addEventListener('click', () => { navigator.share({ title: 'Pixelskolan', text, url: lank }).catch(() => { /* avbrutet */ }); });
  });
}

// föräldrasidan: vad appen tränar och att inget samlas in. «Fler spel» är en knapp (skola.js) bakom spärren.
export function foraldrarHtml({ inApp = false, butik: harButik = false } = {}) {
  return `<p>Pixelskolan tränar det barnen får i läxa i årskurs 1, 2, 3 och 4: talen till 20, bokstäverna, plus och minus, uppställning, gångertabellerna, division, decimaltal och bråk, klockan, stavning, läsförståelse, engelska och NO/SO. Fem uppgifter per lektion, sedan rast i gallerian.</p>
    <p class="sp">Inga konton, ingen reklam och ingen insamling av data. ${inApp ? 'Allt sparas i appen på den här enheten.' : 'Allt sparas i den här webbläsaren.'}${harButik ? ' Allt lärande är gratis. Under Extrapaket finns frivilliga köp (kronor till gallerian och saker att pynta med) bakom en spärr som bara vuxna klarar. Inget i spelet ber barnen att köpa.' : ''} Under Fler spel finns våra andra appar, bakom samma sorts spärr.</p>
    ${inApp ? '' : `<p><a class="btn btn-go sk-hamta" href="${butik(PIXELSKOLAN_ID, 'pixelskolan-webb')}" target="_blank" rel="noopener">Hämta i App Store</a></p>`}`;
}
