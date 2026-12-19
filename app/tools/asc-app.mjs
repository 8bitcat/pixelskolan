// Pixelskolan i App Store Connect via App Store Connect API (nyckeln "Codemagic", App Manager) – kopierad från
// Mobilfabrikens app/tools/asc-app.mjs (D:\GamesProjects\mobilfabriken) och nedbantad: bara svenska (sv, appens
// enda språk). Från 1.3 med köpen (asc-iap.mjs) och In-App Event (asc-event.mjs) i samma inskick. Texterna läses ur app/appstore.md (kodblocken), så den filen är källan.
//   node app/tools/asc-app.mjs koll        versioner, namn, nyckelord, bygge, bilder, länder
//   node app/tools/asc-app.mjs nyversion --version 1.2   ny version (PREPARE_FOR_SUBMISSION)
//   node app/tools/asc-app.mjs info        namn + undertitel (sv). Kategori, åldersgräns och rättigheter rörs inte.
//   node app/tools/asc-app.mjs version     beskrivning, nyckelord, promo, Nyheter, URL:er (sv)
//   node app/tools/asc-app.mjs bilder [--om]   app/store/staende/iphone-N.png → APP_IPHONE_61, ipad-N.png → APP_IPAD_PRO_3GEN_129
//   node app/tools/asc-app.mjs granskning  App Review-noterna (kontakten står kvar)
//   node app/tools/asc-app.mjs forhand app/store/film/forhand-1.4.mp4 [--om]   förhandsfilm IPHONE_65 (1920×886 liggande, 15–30 s)
//   node app/tools/asc-app.mjs forhandkoll   läget för förhandsfilmerna
//   node app/tools/asc-app.mjs bygge [--bygge N]   koppla bygget (senaste VALID med appens version, eller nummer N)
//   node app/tools/asc-app.mjs lander      tillgänglig överallt utom Kina (CHN blockerar inskick), nya länder automatiskt
//   node app/tools/asc-app.mjs lander --bara SWE,FIN   bara de länderna (rapporten 17 dec p2: appen är bara på svenska)
//   node app/tools/asc-app.mjs skicka      Add for Review med köpen och eventet i samma inskick, AFTER_APPROVAL
//                                          (Carl 2026-12-13: inskick utan att fråga). Priset ändras aldrig här.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53';
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const APP_ID = '6821125548', LOC = 'sv';
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const MED_VARDE = new Set(['--version', '--bygge', '--bara']);
const cmd = args.find((a, i) => !a.startsWith('--') && !MED_VARDE.has(args[i - 1])) || 'koll';

const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now, exp: now + 1200, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body, forsok = 0) {
  try { return await call0(method, p, body); } catch (e) { if (e.status !== 429 || forsok >= 120) throw e; console.log(`  (429 från Apple – väntar en minut, försök ${forsok + 1})`); await new Promise((r) => setTimeout(r, 60000)); return call(method, p, body, forsok + 1); }
}
async function call0(method, p, body) {
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
async function alla(p) { const out = []; let next = p; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (pr) => pr.catch((e) => { if (e.status === 404) return null; throw e; });
const rel = (type, id) => ({ data: { type, id } });

// ---------- texterna (app/appstore.md) ----------
const MD = fs.readFileSync(path.join(APP, 'appstore.md'), 'utf8').replace(/\r\n/g, '\n');   // git på Windows kan ge CRLF
const block = (rubrik) => { const m = MD.match(new RegExp(`\\*\\*${rubrik}\\*\\*[^\\n]*\\n\`\`\`\\n([\\s\\S]*?)\\n\`\`\``)); if (!m) throw new Error(`hittar inte kodblocket efter **${rubrik}** i appstore.md`); return m[1].trim(); };
const T = { namn: block('Name'), undertitel: block('Subtitle'), nyckelord: block('Keywords'), promo: block('Promotional Text'), beskrivning: block('Description'), nytt: block("What's New"), support: block('Support URL'), marknad: block('Marketing URL'), noter: block('Notes') };
for (const [k, max] of [['namn', 30], ['undertitel', 30], ['promo', 170], ['beskrivning', 4000], ['nyckelord', 100], ['noter', 4000], ['nytt', 4000]]) if (T[k].length > max) throw new Error(`${k} är ${T[k].length} tecken (högst ${max})`);
// sökorden: inga ord som redan står i namn eller undertitel, inga mellanslag efter kommatecken, inga dubbletter
{
  const ord = new Set(`${T.namn} ${T.undertitel}`.toLowerCase().split(/[^a-zåäöé0-9]+/).filter(Boolean));
  const kw = T.nyckelord.split(',');
  if (/,\s/.test(T.nyckelord)) throw new Error('sökorden: mellanslag efter kommatecken');
  const dubbel = kw.filter((k) => ord.has(k.toLowerCase())); if (dubbel.length) throw new Error(`sökorden upprepar namn/undertitel: ${dubbel}`);
  if (new Set(kw).size !== kw.length) throw new Error('sökorden har dubbletter');
}
const appVersion = JSON.parse(fs.readFileSync(path.join(APP, 'package.json'), 'utf8')).appVersion;

async function infoAv() {
  const infos = await alla(`/v1/apps/${APP_ID}/appInfos?limit=10`);
  return infos.find((i) => /PREPARE_FOR_SUBMISSION|DEVELOPER_REJECTED|REJECTED|WAITING|READY_FOR_REVIEW/.test(i.attributes.state || i.attributes.appStoreState || '')) || null;
}
async function versionAv() {
  const vs = await alla(`/v1/apps/${APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10`);
  const v = vs.find((x) => /PREPARE_FOR_SUBMISSION|DEVELOPER_REJECTED|REJECTED|WAITING_FOR_REVIEW|READY_FOR_REVIEW|IN_REVIEW/.test(x.attributes.appStoreState || x.attributes.appVersionState || ''));
  if (!v) throw new Error(`ingen version att fylla i – kör nyversion --version ${appVersion}`);
  return v;
}
const svAv = (lista) => lista.find((l) => l.attributes.locale === LOC);

async function koll() {
  const app = (await call('GET', `/v1/apps/${APP_ID}`)).data;
  console.log(`App: ${app.attributes.name} (${app.id}) ${app.attributes.bundleId} språk=${app.attributes.primaryLocale}`);
  for (const i of await alla(`/v1/apps/${APP_ID}/appInfos?limit=10`)) {
    console.log(`  appInfo ${i.attributes.state || i.attributes.appStoreState}`);
    for (const l of await alla(`/v1/appInfos/${i.id}/appInfoLocalizations`)) console.log(`    ${l.attributes.locale}: "${l.attributes.name}" / "${l.attributes.subtitle || ''}"`);
  }
  for (const v of await alla(`/v1/apps/${APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10`)) {
    console.log(`  version ${v.attributes.versionString} ${v.attributes.appStoreState || v.attributes.appVersionState} release=${v.attributes.releaseType} id=${v.id}`);
    const b = await tyst404(call('GET', `/v1/appStoreVersions/${v.id}/build`));
    console.log(`    bygge: ${b?.data ? b.data.attributes.version + ' ' + b.data.attributes.processingState : 'inget'}`);
    for (const l of await alla(`/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`)) {
      const sets = await alla(`/v1/appStoreVersionLocalizations/${l.id}/appScreenshotSets`);
      const bilder = [];
      for (const s of sets) { const sh = await alla(`/v1/appScreenshotSets/${s.id}/appScreenshots`); bilder.push(`${s.attributes.screenshotDisplayType}=${sh.length}${sh.some((x) => x.attributes.assetDeliveryState?.state !== 'COMPLETE') ? '(ej klara)' : ''}`); }
      console.log(`    ${l.attributes.locale}: beskrivning ${(l.attributes.description || '').length}, nyckelord "${l.attributes.keywords || ''}", promo ${(l.attributes.promotionalText || '').length}, nytt ${(l.attributes.whatsNew || '').length}, bilder ${bilder.join(' ') || 'inga'}`);
    }
    if (/PREPARE|REJECTED/.test(v.attributes.appStoreState || '')) {
      const rd = await tyst404(call('GET', `/v1/appStoreVersions/${v.id}/appStoreReviewDetail`));
      console.log(`    granskning: ${rd?.data ? `${rd.data.attributes.contactEmail} tel ${rd.data.attributes.contactPhone ? 'ja' : 'saknas'} noter ${(rd.data.attributes.notes || '').length} tecken` : 'inget'}`);
    }
  }
  const av = await tyst404(call('GET', `/v2/appAvailabilities/${APP_ID}/territoryAvailabilities?include=territory&limit=200`));
  console.log(`  länder: ${av?.data ? av.data.filter((t) => t.attributes.available).length : '?'}`);
  const builds = await alla(`/v1/builds?filter[app]=${APP_ID}&sort=-uploadedDate&limit=5&include=preReleaseVersion`);
  console.log(`  byggen i ASC: ${builds.map((b) => `${b.attributes.version} ${b.attributes.processingState} ${b.attributes.uploadedDate?.slice(0, 16)}`).join(' | ') || 'inga'}`);
}

async function nyversion() {
  const vs = opt('version', appVersion);
  const f = (await alla(`/v1/apps/${APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10`)).find((x) => x.attributes.versionString === vs);
  if (f) { console.log(`- ${vs} finns redan (${f.attributes.appStoreState}) id=${f.id}`); return; }
  // samma utgivning som förra versionen (AFTER_APPROVAL) – ändras inte här
  const r = await call('POST', '/v1/appStoreVersions', { data: { type: 'appStoreVersions', attributes: { platform: 'IOS', versionString: vs, copyright: '2026 8bitcat Productions', releaseType: 'AFTER_APPROVAL' }, relationships: { app: rel('apps', APP_ID) } } });
  console.log(`✓ Pixelskolan ${vs} skapad (${r.data.attributes.appStoreState}) id=${r.data.id} release=${r.data.attributes.releaseType}`);
}

async function info() {
  const i = await infoAv();
  if (!i) throw new Error('ingen redigerbar appInfo – namnet kan bara ändras när en ny version finns (nyversion först)');
  const l = svAv(await alla(`/v1/appInfos/${i.id}/appInfoLocalizations`));
  console.log(`före: "${l.attributes.name}" / "${l.attributes.subtitle}"`);
  await call('PATCH', `/v1/appInfoLocalizations/${l.id}`, { data: { type: 'appInfoLocalizations', id: l.id, attributes: { name: T.namn, subtitle: T.undertitel } } });
  console.log(`✓ sv: "${T.namn}" / "${T.undertitel}"`);
}

async function version() {
  const v = await versionAv();
  const l = svAv(await alla(`/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`));
  console.log(`före: nyckelord "${l.attributes.keywords}"`);
  const attr = { description: T.beskrivning, keywords: T.nyckelord, promotionalText: T.promo, supportUrl: T.support, marketingUrl: T.marknad, whatsNew: T.nytt };
  await call('PATCH', `/v1/appStoreVersionLocalizations/${l.id}`, { data: { type: 'appStoreVersionLocalizations', id: l.id, attributes: attr } });
  await call('PATCH', `/v1/appStoreVersions/${v.id}`, { data: { type: 'appStoreVersions', id: v.id, attributes: { releaseType: 'AFTER_APPROVAL' } } });
  console.log(`✓ ${v.attributes.versionString} sv: beskrivning (${T.beskrivning.length}), nyckelord (${T.nyckelord.length}), promo (${T.promo.length}), nytt (${T.nytt.length})`);
}

// ---------- skärmbilder (stående med rubrik, app/tools/skarmbilder-staende.mjs) ----------
const BILDSET = [{ typ: 'APP_IPHONE_61', prefix: 'iphone-', matt: [1206, 2622] }, { typ: 'APP_IPAD_PRO_3GEN_129', prefix: 'ipad-', matt: [2064, 2752] }];
async function laddaUppBild(setId, fil) {
  const buf = fs.readFileSync(fil), fileName = path.basename(fil);
  const r = await call('POST', '/v1/appScreenshots', { data: { type: 'appScreenshots', attributes: { fileName, fileSize: buf.length }, relationships: { appScreenshotSet: rel('appScreenshotSets', setId) } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen av ${fileName}: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/appScreenshots/${r.data.id}`, { data: { type: 'appScreenshots', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  for (let i = 0; i < 40; i++) {
    await new Promise((res) => setTimeout(res, 3000));
    const st = (await call('GET', `/v1/appScreenshots/${r.data.id}`)).data.attributes.assetDeliveryState;
    if (st?.state === 'COMPLETE') return 'COMPLETE';
    if (st?.state === 'FAILED') return `FAILED ${JSON.stringify(st.errors)}`;
  }
  return 'väntar fortfarande';
}
const pngMatt = (fil) => { const b = fs.readFileSync(fil); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
async function bilder() {
  const v = await versionAv();
  const l = svAv(await alla(`/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`));
  const mapp = path.join(APP, 'store', 'staende');
  const sets = await alla(`/v1/appStoreVersionLocalizations/${l.id}/appScreenshotSets`);
  for (const B of BILDSET) {
    const filer = fs.readdirSync(mapp).filter((f) => f.startsWith(B.prefix) && f.endsWith('.png')).sort((a, b) => parseInt(a.slice(B.prefix.length)) - parseInt(b.slice(B.prefix.length))).slice(0, 10);
    if (!filer.length) { console.log(`✗ inga ${B.prefix}*.png i ${mapp}`); continue; }
    for (const f of filer) { const [w, h] = pngMatt(path.join(mapp, f)); if (w !== B.matt[0] || h !== B.matt[1]) throw new Error(`${f} är ${w}×${h}, ska vara ${B.matt.join('×')}`); }
    let set = sets.find((s) => s.attributes.screenshotDisplayType === B.typ);
    if (!set) set = (await call('POST', '/v1/appScreenshotSets', { data: { type: 'appScreenshotSets', attributes: { screenshotDisplayType: B.typ }, relationships: { appStoreVersionLocalization: rel('appStoreVersionLocalizations', l.id) } } })).data;
    const gamla = await alla(`/v1/appScreenshotSets/${set.id}/appScreenshots`);
    if (gamla.length && !args.includes('--om')) { console.log(`- ${B.typ}: ${gamla.length} bilder finns redan (--om byter ut dem)`); continue; }
    // alla bilder i ett set ska ha samma format: de gamla liggande bilderna tas bort, de stående ersätter dem
    for (const g of gamla) await call('DELETE', `/v1/appScreenshots/${g.id}`);
    for (const f of filer) console.log(`  ${B.typ} ${f}: ${await laddaUppBild(set.id, path.join(mapp, f))}`);
    console.log(`✓ ${B.typ}: ${filer.length} bilder (${gamla.length} gamla borttagna)`);
  }
}

async function granskning() {
  const v = await versionAv();
  const rd = await tyst404(call('GET', `/v1/appStoreVersions/${v.id}/appStoreReviewDetail`));
  if (rd?.data) { await call('PATCH', `/v1/appStoreReviewDetails/${rd.data.id}`, { data: { type: 'appStoreReviewDetails', id: rd.data.id, attributes: { notes: T.noter, demoAccountRequired: false } } }); console.log(`✓ granskning: noter ${T.noter.length} tecken (kontakten ${rd.data.attributes.contactEmail} står kvar, tel ${rd.data.attributes.contactPhone ? 'ja' : 'saknas'})`); return; }
  // ingen granskningsinfo på versionen än: kopiera kontakten från förra versionen
  const forra = (await alla(`/v1/apps/${APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10`)).find((x) => x.id !== v.id && x.attributes.appStoreState === 'READY_FOR_SALE');
  const k = forra ? (await tyst404(call('GET', `/v1/appStoreVersions/${forra.id}/appStoreReviewDetail`)))?.data?.attributes || {} : {};
  const attr = { contactFirstName: k.contactFirstName || 'Carl', contactLastName: k.contactLastName || 'Palsson', contactEmail: k.contactEmail || 'hello@8bitcat.io', demoAccountRequired: false, notes: T.noter };
  if (k.contactPhone) attr.contactPhone = k.contactPhone;
  await call('POST', '/v1/appStoreReviewDetails', { data: { type: 'appStoreReviewDetails', attributes: attr, relationships: { appStoreVersion: rel('appStoreVersions', v.id) } } });
  console.log(`✓ granskning skapad: ${attr.contactEmail}, tel ${attr.contactPhone ? 'ja' : 'saknas'}, noter ${T.noter.length} tecken`);
}

async function bygge() {
  const v = await versionAv(), nr = opt('bygge', null);
  const builds = await alla(`/v1/builds?filter[app]=${APP_ID}&sort=-uploadedDate&limit=10&include=preReleaseVersion`);
  const b = builds.find((x) => x.attributes.processingState === 'VALID' && (nr ? x.attributes.version === nr : true));
  if (!b) { console.log('- inget färdigt (VALID) bygge i ASC än'); return false; }
  await call('PATCH', `/v1/appStoreVersions/${v.id}/relationships/build`, { data: { type: 'builds', id: b.id } });
  console.log(`✓ bygge ${b.attributes.version} (${b.attributes.uploadedDate?.slice(0, 16)}) kopplat till ${v.attributes.versionString}`);
  return true;
}

async function lander() {
  // utom Kina (fastlandet): spel kräver licens där, och Apples Kina-deklarationer blockerar inskick
  const ta = await alla(`/v2/appAvailabilities/${APP_ID}/territoryAvailabilities?include=territory&limit=200`);
  if (!ta.length) {   // ingen tillgänglighet än: skapa den med alla länder utom Kina
    const ids = (await alla('/v1/territories?limit=200')).map((t) => t.id);
    await call('POST', '/v2/appAvailabilities', { data: { type: 'appAvailabilities', attributes: { availableInNewTerritories: true }, relationships: { app: rel('apps', APP_ID), territoryAvailabilities: { data: ids.map((t) => ({ type: 'territoryAvailabilities', id: '${' + t + '}' })) } } }, included: ids.map((t) => ({ type: 'territoryAvailabilities', id: '${' + t + '}', attributes: { available: t !== 'CHN' }, relationships: { territory: rel('territories', t) } })) });
    console.log(`✓ tillgänglig i ${ids.length - 1} länder, inte Kina`); return;
  }
  const bara = opt('bara', '').split(',').map((x) => x.trim().toUpperCase()).filter(Boolean);
  if (bara.length) {   // ett anrop i taget (nyckeln delas av alla sessioner), bara de som behöver ändras
    let n = 0;
    for (const t of ta) {
      const id = t.relationships?.territory?.data?.id, ska = bara.includes(id);
      if (!!t.attributes.available === ska) continue;
      await call('PATCH', `/v1/territoryAvailabilities/${t.id}`, { data: { type: 'territoryAvailabilities', id: t.id, attributes: { available: ska } } }); n++;
    }
    const nu = (await alla(`/v2/appAvailabilities/${APP_ID}/territoryAvailabilities?include=territory&limit=200`)).filter((t) => t.attributes.available).map((t) => t.relationships?.territory?.data?.id);
    console.log(`✓ ${n} länder ändrade, tillgänglig nu i: ${nu.join(' ')}`); return;
  }
  const kina = ta.find((t) => t.relationships?.territory?.data?.id === 'CHN');
  if (kina?.attributes?.available) { await call('PATCH', `/v1/territoryAvailabilities/${kina.id}`, { data: { type: 'territoryAvailabilities', id: kina.id, attributes: { available: false } } }); console.log('✓ Kina avstängt'); }
  else console.log(`✓ Kina redan avstängt${kina ? '' : ' (finns inte i listan)'}`);
  console.log(`  tillgänglig i ${ta.filter((t) => t.attributes.available && t.relationships?.territory?.data?.id !== 'CHN').length} länder`);
}

// Add for Review: versionen, köpen (första köpen måste följa med en appversion) och In-App Event i SAMMA inskick
async function skicka() {
  const v = await versionAv();
  const b = await tyst404(call('GET', `/v1/appStoreVersions/${v.id}/build`));
  if (!b?.data) throw new Error('inget bygge kopplat – kör bygge först');
  const utkast = (await alla(`/v1/reviewSubmissions?filter[app]=${APP_ID}&filter[platform]=IOS&limit=50`)).filter((r) => r.attributes.state === 'READY_FOR_REVIEW');
  const rs = utkast[0] || (await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: rel('apps', APP_ID) } } })).data;
  const items = await alla(`/v1/reviewSubmissions/${rs.id}/items?include=appStoreVersion,inAppPurchaseVersion,appEvent&limit=50`);
  if (!items.some((i) => i.relationships?.appStoreVersion?.data?.id === v.id)) await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', rs.id), appStoreVersion: rel('appStoreVersions', v.id) } } });
  console.log(`✓ version ${v.attributes.versionString} i inskicket ${rs.id}`);
  const iInskick = new Set(items.map((i) => i.relationships?.inAppPurchaseVersion?.data?.id).filter(Boolean));
  for (const iap of await alla(`/v1/apps/${APP_ID}/inAppPurchasesV2?limit=200`)) {
    if (['WAITING_FOR_REVIEW', 'IN_REVIEW', 'APPROVED'].includes(iap.attributes.state)) continue;
    const iv = (await alla(`/v2/inAppPurchases/${iap.id}/versions?limit=20`)).find((x) => ['PREPARE_FOR_SUBMISSION', 'REJECTED', 'DEVELOPER_REJECTED'].includes(x.attributes.state));
    if (!iv) { console.log(`- ${iap.attributes.productId} (${iap.attributes.state}): ingen version att skicka`); continue; }
    if (iInskick.has(iv.id)) { console.log(`✓ köp redan i inskicket: ${iap.attributes.productId}`); continue; }
    try { await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', rs.id), inAppPurchaseVersion: rel('inAppPurchaseVersions', iv.id) } } }); console.log(`✓ köp med i inskicket: ${iap.attributes.productId}`); }
    catch (e) { throw new Error(`köpet ${iap.attributes.productId} kunde inte läggas i inskicket – skickar INTE: ${e.message.replace(/\s+/g, ' ').slice(0, 400)}`); }
  }
  // eventet (om det finns och inte redan granskas) följer med i samma inskick
  const iEv = new Set(items.map((i) => i.relationships?.appEvent?.data?.id).filter(Boolean));
  for (const ev of await alla(`/v1/apps/${APP_ID}/appEvents?limit=50`)) {
    if (!['DRAFT', 'REJECTED', 'READY_FOR_REVIEW'].includes(ev.attributes.eventState) || iEv.has(ev.id)) continue;
    try { await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', rs.id), appEvent: rel('appEvents', ev.id) } } }); console.log(`✓ event med i inskicket: ${ev.attributes.referenceName}`); }
    catch (e) { console.log(`- eventet ${ev.attributes.referenceName} kom inte med (skickas separat): ${e.message.replace(/\s+/g, ' ').slice(0, 300)}`); }
  }
  await call('PATCH', `/v1/reviewSubmissions/${rs.id}`, { data: { type: 'reviewSubmissions', id: rs.id, attributes: { submitted: true } } });
  console.log(`✓ inskickad till App Review: ${v.attributes.versionString} med bygge ${b.data.attributes.version} (inskick ${rs.id}, AFTER_APPROVAL)`);
}

// förhandsfilm (App Preview, rapporten 17 dec p5) – kopierad från santa-surfer, liggande 1920×886 (iPhone 6,5")
async function forhand() {
  const fil = args.find((a, i) => i > 0 && !a.startsWith('--') && a !== cmd);
  if (!fil || !fs.existsSync(fil)) throw new Error('ange filen: node app/tools/asc-app.mjs forhand <fil.mp4>');
  const v = await versionAv();
  const buf = fs.readFileSync(fil), fileName = path.basename(fil), md5 = crypto.createHash('md5').update(buf).digest('hex');
  for (const l of await alla(`/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`)) {
    const sets = await alla(`/v1/appStoreVersionLocalizations/${l.id}/appPreviewSets`);
    let set = sets.find((x) => x.attributes.previewType === 'IPHONE_65');
    if (!set) set = (await call('POST', '/v1/appPreviewSets', { data: { type: 'appPreviewSets', attributes: { previewType: 'IPHONE_65' }, relationships: { appStoreVersionLocalization: rel('appStoreVersionLocalizations', l.id) } } })).data;
    const gamla = await alla(`/v1/appPreviewSets/${set.id}/appPreviews`);
    if (gamla.length && !args.includes('--om')) { console.log(`- ${l.attributes.locale}: förhandsfilm finns redan (--om byter)`); continue; }
    for (const g of gamla) await call('DELETE', `/v1/appPreviews/${g.id}`);
    const r = await call('POST', '/v1/appPreviews', { data: { type: 'appPreviews', attributes: { fileName, fileSize: buf.length, mimeType: 'video/mp4', previewFrameTimeCode: '00:00:04:00' }, relationships: { appPreviewSet: rel('appPreviewSets', set.id) } } });
    for (const op of r.data.attributes.uploadOperations) {
      const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
      const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
      if (!u.ok) throw new Error(`uppladdningen: ${u.status} ${await u.text()}`);
    }
    await call('PATCH', `/v1/appPreviews/${r.data.id}`, { data: { type: 'appPreviews', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: md5 } } });
    console.log(`✓ ${l.attributes.locale}: förhandsfilm uppladdad (${(buf.length / 1e6).toFixed(1)} MB), Apple bearbetar den`);
  }
}
async function forhandkoll() {
  const v = await versionAv(), rakna = {};
  for (const l of await alla(`/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`)) {
    for (const st of await alla(`/v1/appStoreVersionLocalizations/${l.id}/appPreviewSets`)) {
      for (const pv of await alla(`/v1/appPreviewSets/${st.id}/appPreviews`)) {
        const t = pv.attributes.assetDeliveryState?.state || '?'; rakna[t] = (rakna[t] || 0) + 1;
        if (t !== 'COMPLETE') console.log(`  ${l.attributes.locale} ${pv.attributes.fileName}: ${t} ${JSON.stringify(pv.attributes.assetDeliveryState?.errors || [])}`);
      }
    }
  }
  console.log(`förhandsfilmer: ${JSON.stringify(rakna)}`);
}

const K = { koll, nyversion, info, version, bilder, granskning, bygge, lander, skicka, forhand, forhandkoll };
if (!K[cmd]) { console.log('okänt kommando', cmd, '–', Object.keys(K).join(' ')); process.exit(1); }
await K[cmd]();
