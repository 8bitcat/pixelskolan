// Skickar en nyhet som servernotis till alla som har påminnelserna på (E6, t.ex. «Ny årskurs öppen»).
// Servern skickar bara till telefoner där klockan är 9–19 och högst 45 per anrop, så skriptet anropar igen
// (en gång i minuten) tills alla har fått den eller resten väntar på dagtid. Samma id skickas aldrig två gånger.
//   node tools/push-nyhet.mjs <id> "<titel>" "<text>" [--tyst <dagar>] [--prov]
//   t.ex. node tools/push-nyhet.mjs ak5-oppen "Ny årskurs öppen! 🎉" "Årskurs 5 har öppnat i Pixelskolan." --prov
// --tyst 7 = bara de som inte öppnat appen på 7 dagar. --prov räknar mottagarna utan att skicka.
// Nyckeln läses ur C:/Users/palss/.secrets/pixelskolan-test.txt och skrivs aldrig ut. Spelnyheter, aldrig reklam (4.5.4).
import fs from 'node:fs';

const [id, titel, text] = process.argv.slice(2).filter((a, i, l) => !a.startsWith('--') && !(l[i - 1] === '--tyst'));
if (!id || !titel || !text) { console.log('användning: node tools/push-nyhet.mjs <id> "<titel>" "<text>" [--tyst <dagar>] [--prov]'); process.exit(2); }
const ti = process.argv.indexOf('--tyst'), tyst = ti > 0 ? +process.argv[ti + 1] || 0 : 0, prov = process.argv.includes('--prov');
const URL = process.env.PS_SERVER || 'https://pixelskolan.8bitcat.io';
const nyckel = fs.readFileSync('C:/Users/palss/.secrets/pixelskolan-test.txt', 'utf8').trim();
const post = async (body) => (await fetch(URL + '/admin/nyhet', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nyckel, id, titel, text, tyst, ...body }) })).json();

const p = await post({ prov: true });
if (!p.ok) { console.log('fel:', p.fel); process.exit(1); }
console.log(`${p.mottagare} mottagare, ${p.nuDagtid} har dagtid nu`);
if (prov) process.exit(0);
let totalt = 0;
for (let varv = 0; varv < 120; varv++) {
  const r = await post({});
  if (!r.ok) { console.log('fel:', r.fel); process.exit(1); }
  totalt += r.skickade;
  console.log(`varv ${varv + 1}: ${r.skickade} skickade, ${r.borttagna} borttagna, ${r.fel} fel, ${r.kvar} kvar`);
  if (!r.kvar || (!r.skickade && !r.borttagna)) break;
  await new Promise((ok) => setTimeout(ok, 60000));
}
console.log(`klart: ${totalt} skickade (resten får nyheten när skriptet körs igen på deras dagtid)`);
