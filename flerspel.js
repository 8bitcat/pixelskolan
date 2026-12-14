// 👪 FÖR FÖRÄLDRAR + «Fler spel från 8bitcat» (Carl 2026-12-07, steg 2 för fler nedladdningar). Rutan ligger i
// föräldrasidan (?-knappen → För föräldrar), aldrig mitt i lektionerna. Ikonerna ligger i assets/flerspel/
// (hämtade från itunes.apple.com/lookup, artworkUrl512, 120 px), så rutan fungerar utan nät. Namnen är butikens
// svenska namn. Länkarna bär kampanjkoden ct=pixelskolan-flerspel; i appen öppnar Capacitor dem i App Store.
export const PIXELSKOLAN_ID = '6821125548';
export const butik = (id, ct) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=${encodeURIComponent(ct)}&mt=8`;

export const FLER_SPEL = [
  { id: '6818844405', ikon: 'pixelcity', namn: 'Pixelcity', text: 'Livet i pixelstaden: jobb, hem, kläder och vänner.' },
  { id: '6839119728', ikon: 'mobilfabriken', namn: 'Mobilfabriken', text: 'Bygg mobiltelefoner och ett företag från 2007.' },
  { id: '6840295031', ikon: 'imperium', namn: 'Imperium: Lagar & Nationer', text: 'Bygg en nation med lagar, forskning och erövringar.' },
  { id: '6841989640', ikon: 'momiji', namn: 'Momiji: Lär dig japanska', text: 'Tecken, ord och skrivlektioner, steg för steg.' },
];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function flerSpelHtml(ct = 'pixelskolan-flerspel') {
  return `<div class="sk-fler"><h3>Fler spel från 8bitcat</h3><div class="sk-fler-lista">${FLER_SPEL.map((a) =>
    `<a class="sk-fler-app" href="${butik(a.id, ct)}" target="_blank" rel="noopener" data-app="${a.id}"><img src="assets/flerspel/${a.ikon}.png" alt="" width="60" height="60"><span><b>${esc(a.namn)}</b><small>${esc(a.text)}</small></span></a>`).join('')}</div></div>`;
}

// föräldrasidan: vad appen tränar, att inget samlas in, och rutan med de andra spelen
export function foraldrarHtml({ inApp = false, butik: harButik = false } = {}) {
  return `<p>Pixelskolan tränar det barnen får i läxa i årskurs 2, 3 och 4: plus och minus, uppställning, gångertabellerna, division, decimaltal och bråk, klockan, stavning, läsförståelse, engelska och NO/SO. Fem uppgifter per lektion, sedan rast i gallerian.</p>
    <p class="sp">Inga konton, ingen reklam och ingen insamling av data. ${inApp ? 'Allt sparas i appen på den här enheten.' : 'Allt sparas i den här webbläsaren.'}${harButik ? ' Allt lärande är gratis. Under Extrapaket finns frivilliga köp (kronor till gallerian och saker att pynta med) bakom en spärr som bara vuxna klarar. Inget i spelet ber barnen att köpa.' : ''}</p>
    ${inApp ? '' : `<p><a class="btn btn-go sk-hamta" href="${butik(PIXELSKOLAN_ID, 'pixelskolan-webb')}" target="_blank" rel="noopener">Hämta i App Store</a></p>`}
    ${flerSpelHtml()}`;
}
