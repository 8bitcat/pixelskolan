// Årskurs 1 (rapporten 17 dec s8): talen till 20, bokstäverna och ljuden, klockan hel och halv. Samma klassrum,
// samma tavla och samma sorts uppgifter som i åk 2–4 (formatet står överst i uppgifter.js).
// Tavlans krita har bara versaler: små bokstäver visas därför bara på svarsknapparna. Fliken Gånger heter Skutt i
// åk 1 (skola.js) och tränar talrader i 2-, 5- och 10-skutt, dubbelt och hälften.
import { rnd, pick, shuffle, cap, numOpts, textOpts, quiz, tio, tvilling, plus20, rim, phrase, klocka, stallKlockan, slut, diktamen, EN, ARSTID, NATUR, TRAFIK, KROPP, ctx } from './uppgifter.js';

// ======================= MATTE =======================
function rakna() {   // räkna rutorna i tiorutan
  const n = rnd(1, 10);
  return { topic: 'RÄKNA', prompt: 'ANTAL = ?', say: 'Hur många rutor är fyllda?', ans: n, visual: { frame: n }, hint: 'Peka på varje fylld ruta och räkna högt: ett, två, tre …', done: `Det är ${n} fyllda rutor.` };
}
function foreEfter(max) {
  return () => {
    const efter = Math.random() < 0.6, n = efter ? rnd(0, max - 1) : rnd(1, max), ans = efter ? n + 1 : n - 1;
    return { topic: max > 10 ? 'TALEN TILL 20' : 'TALEN TILL 10', board: { big: efter ? `${n}   ?` : `?   ${n}`, lines: [efter ? `VILKET TAL KOMMER EFTER ${n}?` : `VILKET TAL KOMMER FÖRE ${n}?`] }, say: efter ? `Vilket tal kommer efter ${n}?` : `Vilket tal kommer före ${n}?`, ans,
      hint: efter ? `Räkna vidare från ${n}: nästa tal är ett mer.` : `Räkna baklänges från ${n}: talet före är ett mindre.`, done: efter ? `Efter ${n} kommer ${ans}.` : `Före ${n} kommer ${ans}.` };
  };
}
const TECKEN = [{ label: '<', sub: 'mindre än', value: '<' }, { label: '>', sub: 'större än', value: '>' }, { label: '=', sub: 'lika med', value: '=' }];
function jamfor(max) {
  return () => {
    const a = rnd(0, max), b = Math.random() < 0.15 ? a : rnd(0, max), s = a < b ? '<' : a > b ? '>' : '=';
    return { topic: 'STÖRRE ELLER MINDRE', board: { big: `${a}  _  ${b}`, lines: ['VILKET TECKEN SKA STÅ I MITTEN?'], after: `${a} ${s} ${b}` }, say: `Är ${a} större än, mindre än eller lika med ${b}?`, ans: s, opts: TECKEN,
      hint: 'Krokodilens mun äter alltid det större talet: den öppna sidan vänds mot det som är störst.', done: s === '=' ? `${a} och ${b} är lika stora.` : `${a} är ${s === '<' ? 'mindre' : 'större'} än ${b}.` };
  };
}
function plus(max, over = false) {
  return () => {
    let a, b; do { a = rnd(max > 10 ? 10 : 0, max - 1); b = rnd(1, max > 10 ? 9 : max - a); } while (a + b > max || (!over && max > 10 && (a % 10) + b > 9));
    return { topic: max > 10 ? 'PLUS TILL 20' : 'PLUS TILL 10', prompt: `${a} + ${b} = ?`, say: `${a} plus ${b}`, ans: a + b, hint: max > 10 ? `Tian står still. Räkna ${a % 10} + ${b} först.` : `Börja på ${Math.max(a, b)} och räkna ${Math.min(a, b)} steg till.`, done: `${a} + ${b} = ${a + b}.` };
  };
}
function minus(max) {
  return () => {
    let a, b; do { a = rnd(max > 10 ? 11 : 2, max); b = rnd(1, max > 10 ? 9 : a); } while (a - b < 0 || (max > 10 && (a % 10) < b));
    return { topic: max > 10 ? 'MINUS TILL 20' : 'MINUS TILL 10', prompt: `${a} − ${b} = ?`, say: `${a} minus ${b}`, ans: a - b, hint: max > 10 ? `Tian står still. Räkna ${a % 10} − ${b} först.` : `Börja på ${a} och räkna ${b} steg baklänges.`, done: `${a} − ${b} = ${a - b}.` };
  };
}
function tjugo() {   // tiotal och ental 11–20
  const n = rnd(11, 20), t = Math.floor(n / 10), e = n % 10;
  if (Math.random() < 0.5) return { topic: 'TALEN 11 TILL 20', board: { lines: [`${t} TIOTAL OCH ${e} ENTAL`], big: '= ?', after: `= ${n}` }, say: `${t} tiotal och ${e} ental`, ans: n, hint: `Ett tiotal är tio. Tio och ${e} till blir …`, done: `${t} tiotal och ${e} ental är ${n}.` };
  return { topic: 'TALEN 11 TILL 20', board: { big: String(n), lines: ['HUR MÅNGA ENTAL?'], after: `${t} TIOTAL OCH ${e} ENTAL` }, say: `Hur många ental finns det i ${n}?`, ans: e, hint: 'Entalen är den sista siffran.', done: `${n} är ${t} tiotal och ${e} ental.` };
}
function talrad() {
  const r = rnd(0, 2);
  if (r === 0) { const s = rnd(0, 16); return { topic: 'TALRADER', board: { big: `${s}, ${s + 1}, ${s + 2}, ?`, lines: ['VILKET TAL KOMMER SEN?'] }, say: `${s}, ${s + 1}, ${s + 2}, och sedan?`, ans: s + 3, hint: 'Talen blir ett större hela tiden.', done: `${s}, ${s + 1}, ${s + 2}, ${s + 3}.` }; }
  if (r === 1) { const s = rnd(4, 20); return { topic: 'TALRADER BAKLÄNGES', board: { big: `${s}, ${s - 1}, ${s - 2}, ?`, lines: ['VILKET TAL KOMMER SEN?'] }, say: `${s}, ${s - 1}, ${s - 2}, och sedan?`, ans: s - 3, hint: 'Talen blir ett mindre hela tiden, som när man räknar ner.', done: `${s}, ${s - 1}, ${s - 2}, ${s - 3}.` }; }
  const s = 2 * rnd(0, 7); return { topic: 'TALRADER', board: { big: `${s}, ${s + 2}, ${s + 4}, ?`, lines: ['VILKET TAL KOMMER SEN?'] }, say: `${s}, ${s + 2}, ${s + 4}, och sedan?`, ans: s + 6, hint: 'Hur mycket större blir talet varje gång?', done: `Det blir två större varje gång: ${s + 6}.` };
}
function udda20() { const n = rnd(1, 20), j = n % 2 === 0; return { topic: 'UDDA OCH JÄMNT', board: { big: String(n), lines: ['ÄR TALET UDDA ELLER JÄMNT?'], after: j ? 'JÄMNT' : 'UDDA' }, say: `Är ${n} udda eller jämnt?`, ans: j ? 'j' : 'u', opts: [{ label: 'Udda', value: 'u' }, { label: 'Jämnt', value: 'j' }], hint: 'Ett jämnt tal går att dela i två lika stora högar. Jämna tal slutar på 0, 2, 4, 6 eller 8.', done: `${n} är ${j ? 'jämnt' : 'udda'}.` }; }
function pengar20() {
  const c10 = rnd(0, 1), c5 = rnd(0, 2), c1 = rnd(c10 + c5 ? 0 : 1, 4), sum = 10 * c10 + 5 * c5 + c1;
  const delar = [c10 && 'EN TIOKRONA', c5 && `${c5 === 1 ? 'EN' : 'TVÅ'} FEMKRON${c5 > 1 ? 'OR' : 'A'}`, c1 && `${c1} ENKRON${c1 > 1 ? 'OR' : 'A'}`].filter(Boolean);
  return { topic: 'PENGAR', board: { lines: ['DU HAR', ...delar, 'HUR MÅNGA KRONOR HAR DU?'], after: `${sum} KR` }, say: `Du har ${delar.join(', ').toLowerCase()}. Hur många kronor har du?`, ans: sum, hint: 'Börja med det största myntet och räkna vidare: tio, femton, sexton …', done: `Det blir ${sum} kr.` };
}
const FORM1 = ['kvadrat', 'rektangel', 'triangel', 'cirkel'], HORN1 = { kvadrat: 4, rektangel: 4, triangel: 3, cirkel: 0 };
function former1() {
  const f = pick(FORM1);
  if (Math.random() < 0.4) return { topic: 'FORMER', board: { lines: [`HUR MÅNGA HÖRN HAR EN ${f.toUpperCase()}?`], after: `${HORN1[f]} HÖRN` }, visual: { shape: f }, say: `Hur många hörn har en ${f}?`, ans: HORN1[f], hint: 'Räkna hörnen på formen på tavlan. En cirkel är rund hela vägen.', done: `En ${f} har ${HORN1[f]} hörn.` };
  return { topic: 'FORMER', board: { lines: ['VAD HETER FORMEN?'], after: f.toUpperCase() }, visual: { shape: f }, say: 'Vad heter formen?', ans: f, opts: textOpts(f, FORM1, 3).map((o) => ({ ...o, label: cap(o.label) })), hint: 'En triangel har tre hörn. En kvadrat har fyra lika långa sidor. En rektangel är avlång.', done: `Det är en ${f}.` };
}
const JAMFORA = [['Vad är längst?', 'En orm', 'En mus', 'En myra'], ['Vad är tyngst?', 'En elefant', 'En katt', 'En fjäder'], ['Vad är minst?', 'En myra', 'En hund', 'En häst'], ['Vad är högst?', 'Ett hus', 'En stol', 'En kopp'],
  ['Vad är kortast?', 'En tändsticka', 'En säng', 'Ett tåg'], ['Vad är lättast?', 'Ett papper', 'En sten', 'En cykel'], ['Vad rymmer mest vatten?', 'Ett badkar', 'En kopp', 'En sked'], ['Vad är störst?', 'En val', 'En fisk', 'En groda']];

// ======================= SKUTT (fliken Gånger i åk 1) =======================
function skutt(t) {
  return () => {
    const s = rnd(0, t === 10 ? 6 : t === 5 ? 6 : 7), a = [s, s + 1, s + 2].map((k) => k * t);
    return { topic: `${t}-SKUTT`, board: { big: `${a.join(', ')}, ?`, lines: [`HOPPA ${t}-SKUTT. VILKET TAL KOMMER SEN?`] }, say: `${a.join(', ')}, och sedan?`, ans: (s + 3) * t, hint: `Lägg till ${t} varje gång.`, done: `${a.join(', ')}, ${(s + 3) * t}.` };
  };
}
function dubbelt1() { const n = rnd(1, 10); return { topic: 'DUBBELT', board: { big: `DUBBELT AV ${n}`, lines: ['= ?'], after: `= ${2 * n}` }, say: `Dubbelt av ${n}`, ans: 2 * n, hint: `Dubbelt är samma tal två gånger: ${n} + ${n}.`, done: `Dubbelt av ${n} är ${2 * n}.` }; }
function halften1() { const n = 2 * rnd(1, 10); return { topic: 'HÄLFTEN', board: { big: `HÄLFTEN AV ${n}`, lines: ['= ?'], after: `= ${n / 2}` }, visual: { pie: [2, 1] }, say: `Hälften av ${n}`, ans: n / 2, hint: `Dela ${n} i två lika stora högar. Vilket tal plus samma tal blir ${n}?`, done: `Hälften av ${n} är ${n / 2}.` }; }

// ======================= KLOCKAN =======================
function klockaHel(halv) {
  return () => {
    const h = rnd(1, 12), m = halv ? 30 : 0, right = phrase(h, m);
    const wrong = halv ? [phrase(h, 0), phrase(h + 1, 0), phrase(h - 1, 30)] : [phrase(h + 1, 0), phrase(h - 1, 0), phrase(h, 30)];
    return { topic: halv ? 'HALV TIMME' : 'HEL TIMME', prompt: 'Vad är klockan?', say: 'Vad är klockan?', ans: right, opts: shuffle([right, ...shuffle([...new Set(wrong)].filter((w) => w !== right)).slice(0, 2)]).map((p) => ({ label: p, value: p })), visual: { clock: [h, m] },
      hint: halv ? 'Den långa visaren pekar rakt ner på sexan. Halv betyder halvvägs till NÄSTA timme.' : 'Den långa visaren pekar rakt upp på tolv. Den korta visaren visar vilken timme det är.', done: `Det är ${right}.` };
  };
}
function stallHel() {
  const q = stallKlockan(1), h = rnd(1, 12), p = phrase(h, 0);
  return { ...q, set: [h % 12, 0], question: `STÄLL KLOCKAN PÅ ${p.replace(/^klockan /, '').toUpperCase()}`, say: `Ställ klockan på ${p.replace(/^klockan /, '')}.`, ans: p, hint: 'Hel timme: den långa visaren pekar rakt upp på tolv och den korta visaren på timmen. Flytta visarna med knapparna eller tryck på urtavlan.', done: `${cap(p)}.` };
}
const VECKAN = [['Vilken dag kommer efter måndag?', 'Tisdag', 'Onsdag', 'Söndag'], ['Vilken dag kommer efter fredag?', 'Lördag', 'Torsdag', 'Måndag'], ['Vilken dag kommer före onsdag?', 'Tisdag', 'Torsdag', 'Fredag'],
  ['Hur många dagar har en vecka?', '7', '5', '10'], ['Vilken dag är veckans första dag?', 'Måndag', 'Söndag', 'Fredag'], ['Vilka dagar är det helg?', 'Lördag och söndag', 'Måndag och tisdag', 'Onsdag och torsdag'],
  ['Vilken dag kommer efter söndag?', 'Måndag', 'Lördag', 'Tisdag'], ['Vilken dag kommer efter onsdag?', 'Torsdag', 'Tisdag', 'Lördag'], ['Vilken dag kommer före lördag?', 'Fredag', 'Söndag', 'Torsdag']];
const DYGNET = [['När äter man frukost?', 'På morgonen', 'På kvällen', 'På natten'], ['När sover man?', 'På natten', 'På förmiddagen', 'Efter lunch'], ['Vad kommer efter morgonen?', 'Förmiddagen', 'Natten', 'Kvällen'],
  ['När går man och lägger sig?', 'På kvällen', 'På morgonen', 'Mitt på dagen'], ['När äter man lunch?', 'Mitt på dagen', 'På natten', 'Tidigt på morgonen'], ['Vad kommer efter kvällen?', 'Natten', 'Morgonen', 'Eftermiddagen'],
  ['Hur många timmar har ett dygn?', '24', '12', '10'], ['Vad kommer efter i dag?', 'I morgon', 'I går', 'Förra veckan'], ['Vad var dagen före i dag?', 'I går', 'I morgon', 'I övermorgon']];

// ======================= SVENSKA: bokstäverna och ljuden =======================
const ALFA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ', VOKALER = 'AEIOUYÅÄÖ';
const ORD1 = ['sol', 'is', 'mus', 'bil', 'hus', 'ko', 'får', 'ost', 'lok', 'mat', 'apa', 'ägg', 'öga', 'ål', 'ros', 'fisk', 'katt', 'hund', 'boll', 'bok', 'tåg', 'gris', 'häst', 'uggla', 'nalle', 'jacka', 'kaka', 'säng', 'dörr', 'lampa', 'penna', 'vatten', 'zebra', 'yxa', 'röd', 'glass'];
const KORT = ['sol', 'is', 'mus', 'bil', 'hus', 'ko', 'får', 'ost', 'lok', 'mat', 'apa', 'ägg', 'öga', 'ål', 'ros', 'fisk', 'katt', 'boll', 'bok', 'tåg', 'gris', 'säng', 'kaka', 'röd', 'nos', 'lus', 'sax', 'tak', 'ben', 'mun'];
function forstaBokstav() {
  const w = pick(ORD1), f = w[0].toUpperCase(), others = shuffle([...ALFA].filter((c) => c !== f)).slice(0, 2);
  return { topic: 'FÖRSTA BOKSTAVEN', board: { big: w.toUpperCase(), lines: ['VILKEN BOKSTAV BÖRJAR ORDET MED?'], after: `${f} SOM I ${w.toUpperCase()}` }, say: w, ans: f, opts: shuffle([f, ...others]).map((c) => ({ label: c, value: c })), hint: `Säg ordet långsamt: ${w}. Vilket ljud hör du först?`, done: `${cap(w)} börjar på ${f}.` };
}
// små bokstäver som liknar varandra (knapparna visar små bokstäver, tavlan bara stora)
const LIKA = ['bdpq', 'mnu', 'aoe', 'ijl', 'ft', 'hnk', 'gqy', 'vwy', 'scz', 'ruv', 'åäa', 'öoe'];
function storLiten() {
  const L = pick([...ALFA]), l = L.toLowerCase(), grupp = LIKA.find((g) => g.includes(l)) || 'aoe', fel = shuffle([...new Set([...grupp, ...'aemst'])].filter((c) => c !== l)).slice(0, 2);
  return { topic: 'STOR OCH LITEN BOKSTAV', board: { big: L, lines: ['VILKEN ÄR SAMMA BOKSTAV', 'FAST LITEN?'], after: 'SAMMA BOKSTAV!' }, say: `Vilken är lilla ${l}?`, ans: l, opts: shuffle([l, ...fel]).map((c) => ({ label: c, value: c })), hint: 'Många små bokstäver ser ut som de stora fast mindre. Titta noga på formen.', done: `Stora ${L} och lilla ${l} är samma bokstav.` };
}
function vokal1() {
  const L = pick([...ALFA]), v = VOKALER.includes(L);
  return { topic: 'VOKAL ELLER KONSONANT', board: { big: L, lines: ['ÄR DET EN VOKAL ELLER EN KONSONANT?'], after: v ? 'VOKAL' : 'KONSONANT' }, say: `Är ${L} en vokal eller en konsonant?`, ans: v ? 'v' : 'k', opts: [{ label: 'Vokal', sub: 'a e i o u y å ä ö', value: 'v' }, { label: 'Konsonant', sub: 'alla andra', value: 'k' }], hint: 'Vokalerna är A, E, I, O, U, Y, Å, Ä och Ö. De kan man sjunga länge.', done: `${L} är en ${v ? 'vokal' : 'konsonant'}.` };
}
function alfabetet() {
  const efter = Math.random() < 0.6, i = efter ? rnd(0, ALFA.length - 2) : rnd(1, ALFA.length - 1), c = ALFA[i], ans = efter ? ALFA[i + 1] : ALFA[i - 1];
  return { topic: 'ALFABETET', input: 'word', board: { big: efter ? `${c}  ?` : `?  ${c}`, lines: [efter ? 'VILKEN BOKSTAV KOMMER EFTER?' : 'VILKEN BOKSTAV KOMMER FÖRE?'] }, say: efter ? `Vilken bokstav kommer efter ${c}?` : `Vilken bokstav kommer före ${c}?`, ans, hint: 'Sjung alfabetet tyst för dig själv fram till bokstaven.', done: efter ? `Efter ${c} kommer ${ans}.` : `Före ${c} kommer ${ans}.` };
}
function sistaBokstav() { const w = pick(ORD1), s = w.slice(-1).toUpperCase(); return { topic: 'SISTA BOKSTAVEN', input: 'word', board: { big: w.toUpperCase(), lines: ['VILKEN BOKSTAV SLUTAR ORDET MED?'] }, say: w, ans: s, hint: `Säg ordet långsamt: ${w}. Vilket ljud hör du sist?`, done: `${cap(w)} slutar på ${s}.` }; }
function antalBokstaver() { const w = pick(ORD1); return { topic: 'RÄKNA BOKSTÄVERNA', board: { big: w.toUpperCase(), lines: ['HUR MÅNGA BOKSTÄVER HAR ORDET?'], after: w.toUpperCase().split('').join('-') }, say: w, ans: w.length, hint: 'Peka på varje bokstav och räkna.', done: `${cap(w)} har ${w.length} bokstäver: ${w.toUpperCase().split('').join('-')}.` }; }
function ljudaIhop() {
  const w = pick(KORT), others = shuffle(KORT.filter((x) => x !== w && x.length === w.length)).slice(0, 2);
  return { topic: 'LJUDA IHOP', board: { big: w.toUpperCase().split('').join(' - '), lines: ['LJUDA IHOP. VILKET ORD BLIR DET?'], after: w.toUpperCase() }, say: w.split('').join(', '), ans: w, opts: shuffle([w, ...others]).map((x) => ({ label: x, value: x })), hint: 'Säg ljuden ett i taget och sedan allt snabbare tills det blir ett ord.', done: `${w.toUpperCase().split('').join('-')} blir ${w}.` };
}
const LAS1 = [
  (A) => [`${A} HAR EN RÖD BOLL.`, 'Vilken färg har bollen?', 'Röd', ['Blå', 'Gul']],
  (A) => [`KATTEN SOVER I SÄNGEN.`, 'Var sover katten?', 'I sängen', ['I hallen', 'På taket']],
  (A) => [`${A} ÄTER EN GLASS.`, `Vad äter ${cap(A.toLowerCase())}?`, 'En glass', ['En kaka', 'En banan']],
  (A) => [`HUNDEN HETER TOBBE.`, 'Vad heter hunden?', 'Tobbe', ['Bamse', 'Mira']],
  (A) => [`${A} HAR TRE ÄPPLEN.`, 'Hur många äpplen är det?', 'Tre', ['Två', 'Fem']],
  (A) => [`DET REGNAR. ${A} TAR PÅ SIG STÖVLAR.`, 'Hur är vädret?', 'Det regnar', ['Det är sol', 'Det snöar']],
  (A) => [`FÅGELN SITTER I TRÄDET.`, 'Var sitter fågeln?', 'I trädet', ['På marken', 'I vattnet']],
  (A, B) => [`${A} OCH ${B} LEKER PÅ RASTEN.`, 'När leker de?', 'På rasten', ['På natten', 'På lektionen']],
  (A) => [`${A} CYKLAR TILL SKOLAN.`, `Hur kommer ${cap(A.toLowerCase())} till skolan?`, 'Cyklar', ['Går', 'Åker bil']],
  (A) => [`MAMMA BAKAR BULLAR I KÖKET.`, 'Vad bakar mamma?', 'Bullar', ['Bröd', 'Tårta']],
];
function lasa1() {
  const c = ctx(), A = pick(c.kids), B = pick(c.kids.filter((k) => k !== A)) || 'Leo', [text, q, right, wrong] = pick(LAS1)(A.toUpperCase(), B.toUpperCase());
  return { topic: 'LÄSA', board: { lines: [text, q.toUpperCase()], after: right.toUpperCase() }, say: `${text.toLowerCase()} ${q}`, ans: right, opts: textOpts(right, wrong), hint: 'Läs meningen på tavlan en gång till. Svaret står där.', done: `${right}.` };
}

// ======================= ENGELSKA =======================
const EN1 = {
  siffror: EN.siffror.slice(0, 10),
  halsa: [['hej', 'hello'], ['hej då', 'goodbye'], ['tack', 'thank you'], ['ja', 'yes'], ['nej', 'no'], ['god morgon', 'good morning'], ['god natt', 'good night'], ['snälla', 'please']],
  kropp: [['huvud', 'head'], ['hand', 'hand'], ['fot', 'foot'], ['öga', 'eye'], ['öra', 'ear'], ['näsa', 'nose'], ['mun', 'mouth'], ['ben', 'leg'], ['hår', 'hair'], ['arm', 'arm']],
};
function eng(list, topic) {
  return () => {
    const [sv, en] = pick(list), toEn = Math.random() < 0.55, others = list.filter((p) => p[0] !== sv && p[1] !== en).map((p) => (toEn ? p[1] : p[0]));
    return toEn
      ? { topic, board: { big: sv.toUpperCase(), lines: ['PÅ ENGELSKA?'], after: en.toUpperCase() }, say: sv, ans: en, opts: textOpts(en, others), hint: 'Tänk på en sång eller ett spel där ordet finns.', done: `${cap(sv)} heter ${en} på engelska.` }
      : { topic, board: { big: en.toUpperCase(), lines: ['VAD BETYDER DET PÅ SVENSKA?'], after: sv.toUpperCase() }, say: en, lang: 'en-GB', ans: sv, opts: textOpts(sv, others), hint: 'Tryck på Läs upp och lyssna på ordet.', done: `${cap(en)} betyder ${sv}.` };
  };
}

// ======================= NIVÅERNA =======================
export const LEVELS1 = {
  matte: [
    { name: 'Räkna rutorna', gen: rakna }, { name: 'Talen till 10: före och efter', gen: foreEfter(10) }, { name: 'Större och mindre till 10', gen: jamfor(10) },
    { name: 'Plus till 10', gen: plus(10) }, { name: 'Minus till 10', gen: minus(10) }, { name: 'Tiokompisar', gen: tio },
    { name: 'Talen 11 till 20', gen: tjugo }, { name: 'Talen till 20: före och efter', gen: foreEfter(20) }, { name: 'Större och mindre till 20', gen: jamfor(20) },
    { name: 'Tvillingar', gen: tvilling }, { name: 'Plus till 20', gen: plus(20) }, { name: 'Minus till 20', gen: minus(20) },
    { name: 'Talrader', gen: talrad }, { name: 'Udda och jämnt', gen: udda20 }, { name: 'Pengar till 20', gen: pengar20 },
    { name: 'Former', gen: former1 }, { name: 'Jämföra: längst, tyngst, störst', gen: quiz('JÄMFÖRA', JAMFORA) }, { name: 'Plus över tiotalet', gen: plus20 },
  ],
  ganger: [
    { name: '10-skutt', t: 10, gen: skutt(10) }, { name: '5-skutt', t: 5, gen: skutt(5) }, { name: '2-skutt', t: 2, gen: skutt(2) },
    { name: 'Dubbelt', t: 2, gen: dubbelt1 }, { name: 'Hälften', t: 2, gen: halften1 }, { name: 'Blandade skutt', t: 0, gen: () => skutt(pick([2, 5, 10]))() },
  ],
  klocka: [
    { name: 'Hel timme', gen: klockaHel(false) }, { name: 'Halv timme', gen: klockaHel(true) }, { name: 'Hel och halv', gen: () => klocka(1) },
    { name: 'Ställ klockan: hel', gen: stallHel }, { name: 'Ställ klockan: hel och halv', gen: () => stallKlockan(1) },
    { name: 'Dagarna i veckan', gen: quiz('DAGARNA I VECKAN', VECKAN) }, { name: 'Morgon, dag och kväll', gen: quiz('DYGNET', DYGNET) },
  ],
  svenska: [
    { name: 'Första bokstaven', gen: forstaBokstav }, { name: 'Stor och liten bokstav', gen: storLiten }, { name: 'Vokal eller konsonant', gen: vokal1 },
    { name: 'Alfabetet: före och efter', gen: alfabetet }, { name: 'Sista bokstaven', gen: sistaBokstav }, { name: 'Räkna bokstäverna', gen: antalBokstaver },
    { name: 'Ljuda ihop', gen: ljudaIhop }, { name: 'Rim', gen: rim }, { name: 'Läsa meningar', gen: lasa1 },
    { name: 'Punkt, frågetecken, utropstecken', gen: slut }, { name: 'Skriv ordet', gen: diktamen(KORT) },
  ],
  engelska: [
    { name: 'Färger', gen: eng(EN.farger, 'COLOURS - FÄRGER') }, { name: 'Siffror 1–10', gen: eng(EN1.siffror, 'NUMBERS - SIFFROR') }, { name: 'Djur', gen: eng(EN.djur, 'ANIMALS - DJUR') },
    { name: 'Kroppen', gen: eng(EN1.kropp, 'BODY - KROPPEN') }, { name: 'Hej och tack', gen: eng(EN1.halsa, 'HELLO - HEJ') },
  ],
  no: [
    { name: 'Årstider och månader', gen: quiz('ÅRSTIDER OCH MÅNADER', ARSTID) }, { name: 'Djur och natur', gen: quiz('DJUR OCH NATUR', NATUR) },
    { name: 'Trafikregler', gen: quiz('TRAFIKREGLER', TRAFIK) }, { name: 'Kroppen och hälsa', gen: quiz('KROPPEN OCH HÄLSA', KROPP) },
  ],
};
