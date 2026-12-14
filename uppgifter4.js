// Pixelskolans uppgifter för ÅRSKURS 4 – den nya världen i 1.5 (Kontrolltornet «Expandera allt», 2026-12-14, E1).
// Första året på mellanstadiet efter Lgr22 (centralt innehåll för åk 4–6, det som brukar tas i fyran): talen till
// 10 000, avrundning, multiplikation med tiotal och tvåsiffriga tal, division med rest, räkneordning, decimaltal
// (tiondelar), bråk och procent, omkrets och area, vinklar, medelvärde, negativa tal på termometern och enkla
// ekvationer; tid med sekunder, dygn och tidtabeller; svenska med pronomen och prepositioner, verbens tempus,
// adjektivens böjning, särskrivning, skiljetecken, ordspråk och längre texter; engelska; NO och SO om Norden,
// landsdelarna, kroppens organ, planeterna, ellära, vikingatiden och medeltiden, ekosystem och pengar.
// Samma format som uppgifter.js och uppgifter3.js. Tavlans krita har bokstäver, siffror och - ! . : ? + / % ' , = × ·
// (inga parenteser), så texterna på tavlan håller sig till dem. Decimaltal och negativa tal väljs bland svar (opts),
// eftersom sifferknapparna bara har 0–9.
import { rnd, pick, shuffle, textOpts, quiz, cap, pad, ctx, klocka, stallKlockan, diktamen } from './uppgifter.js';
import { readLevel } from './lasning.js';

const N = (q) => ({ input: 'num', ...q });
const nm = (s) => cap(String(s).toLowerCase());
const kids = () => { const c = ctx(); return shuffle(c.kids.map((k) => String(k).trim().split(/\s+/)[0]).filter(Boolean)); };
const sv = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');   // 10 000 med mellanslag, som i skolboken
const dec = (x) => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',').replace(',0', '');   // 1,5 · 2 (inte 2,0)
// svarsalternativ för tal som skrivs med komma eller minus (unika, blandade)
const decOpts = (right, wrongs) => shuffle([right, ...[...new Set(wrongs.filter((w) => w !== right))].slice(0, 3)]).map((w) => ({ label: w, value: w }));

// ======================= MATTE =======================
function tal10000() {
  const r = rnd(0, 2);
  if (r === 0) {
    const t = rnd(1, 9), h = rnd(0, 9), ti = rnd(0, 9), e = rnd(0, 9), n = 1000 * t + 100 * h + 10 * ti + e;
    return N({ topic: 'TALEN TILL 10 000', board: { lines: [`${t} TUSENTAL, ${h} HUNDRATAL, ${ti} TIOTAL OCH ${e} ENTAL`], big: '= ?' }, say: `${t} tusental, ${h} hundratal, ${ti} tiotal och ${e} ental`, ans: n, hint: `${t} tusental är ${sv(1000 * t)}. Skriv en siffra för varje: tusental, hundratal, tiotal, ental.`, done: `Det blir ${sv(n)}.` });
  }
  if (r === 1) {
    let n, d, place;
    for (;;) { n = rnd(1023, 9876); const ds = String(n), i = rnd(0, 3); d = +ds[i]; place = [1000, 100, 10, 1][i]; if (d && ds.split('').filter((c) => +c === d).length === 1) break; }
    const nameP = { 1000: 'TUSENTAL', 100: 'HUNDRATAL', 10: 'TIOTAL', 1: 'ENTAL' }[place];
    return N({ topic: 'SIFFRANS VÄRDE', board: { big: sv(n), lines: [`VILKET VÄRDE HAR SIFFRAN ${d}?`], after: `${d} ${nameP} = ${sv(d * place)}` }, say: `Vilket värde har siffran ${d} i ${n}?`, ans: d * place, hint: 'Från höger: ental, tiotal, hundratal, tusental. Siffran är värd så många av sin sort.', done: `Siffran ${d} står för ${d} ${nameP.toLowerCase()}, alltså ${sv(d * place)}.` });
  }
  const n = rnd(1000, 9989), step = pick([1, 10, 100, 1000].filter((s) => n + s < 10000)), up = Math.random() < 0.5 || n - step < 1000;
  const ans = up ? n + step : n - step;
  return N({ topic: 'TALRADEN TILL 10 000', board: { big: sv(n), lines: [`VILKET TAL ÄR ${sv(step)} ${up ? 'MER' : 'MINDRE'}?`], after: sv(ans) }, say: `Vilket tal är ${step} ${up ? 'mer' : 'mindre'} än ${n}?`, ans, hint: `Titta på siffran som står för ${step === 1 ? 'entalen' : step === 10 ? 'tiotalen' : step === 100 ? 'hundratalen' : 'tusentalen'}. Ibland blir det en växling.`, done: `${sv(n)} ${up ? '+' : '−'} ${sv(step)} = ${sv(ans)}.` });
}
function avrunda4() {
  const to = pick([10, 100, 1000]), n = to === 1000 ? rnd(1100, 9400) : to === 100 ? rnd(110, 9940) : rnd(101, 9994);
  if (n % to === 0) return avrunda4();
  const ans = Math.round(n / to) * to, word = { 10: 'TIOTAL', 100: 'HUNDRATAL', 1000: 'TUSENTAL' }[to];
  return N({ topic: 'AVRUNDA', board: { big: sv(n), lines: [`AVRUNDA TILL NÄRMASTE ${word}.`], after: sv(ans) }, say: `Avrunda ${n} till närmaste ${word.toLowerCase()}.`, ans, hint: `Titta på siffran till höger om ${word.toLowerCase()}en. Är den 5 eller mer avrundar du uppåt, annars neråt.`, done: `${sv(n)} ligger närmast ${sv(ans)}.` });
}
function huvud4() {
  const r = rnd(0, 3);
  let a, b, op;
  if (r === 0) { a = 10 * rnd(12, 79); b = 10 * rnd(12, 89); op = '+'; }
  else if (r === 1) { a = 10 * rnd(40, 99); b = 10 * rnd(12, a / 10 - 5); op = '−'; }
  else if (r === 2) { a = 100 * rnd(11, 60); b = 100 * rnd(4, 35); op = '+'; }
  else { a = 100 * rnd(20, 95); b = 100 * rnd(3, a / 100 - 5); op = '−'; }
  const ans = op === '+' ? a + b : a - b;
  return N({ topic: 'HUVUDRÄKNING', prompt: `${a} ${op} ${b} = ?`, say: `${a} ${op === '+' ? 'plus' : 'minus'} ${b}`, ans, hint: a % 100 === 0 && b % 100 === 0 ? `Räkna i hundratal: ${a / 100} ${op} ${b / 100} hundratal.` : `Räkna i tiotal: ${a / 10} ${op} ${b / 10} tiotal. Dela gärna upp: ta hundratalen först.`, done: `${a} ${op} ${b} = ${ans}.` });
}
function gangerTiotal() {
  const r = rnd(0, 2), a = rnd(2, 9), b = rnd(2, 9);
  if (r === 0) return N({ topic: 'GÅNGER MED TIOTAL', prompt: `${a} · ${10 * b} = ?`, say: `${a} gånger ${10 * b}`, ans: 10 * a * b, hint: `Räkna ${a} · ${b} = ${a * b}. Ett tiotal blir tio gånger mer: lägg till en nolla.`, done: `${a} · ${10 * b} = ${10 * a * b}.` });
  if (r === 1) return N({ topic: 'GÅNGER MED TIOTAL', prompt: `${10 * a} · ${10 * b} = ?`, say: `${10 * a} gånger ${10 * b}`, ans: 100 * a * b, hint: `Räkna ${a} · ${b} = ${a * b} och lägg till två nollor, en för varje tiotal.`, done: `${10 * a} · ${10 * b} = ${100 * a * b}.` });
  return N({ topic: 'GÅNGER MED HUNDRATAL', prompt: `${a} · ${100 * b} = ?`, say: `${a} gånger ${100 * b}`, ans: 100 * a * b, hint: `Räkna ${a} · ${b} = ${a * b} och lägg till två nollor.`, done: `${a} · ${100 * b} = ${100 * a * b}.` });
}
function gangerTva() {
  const t = rnd(12, 49), k = rnd(2, 9), ans = t * k, tio = t - (t % 10), en = t % 10;
  if (Math.random() < 0.35) {
    const [en, sak, pris] = pick([['en biobiljett', 'biobiljetter', rnd(6, 9) * 10 + 5], ['en glass', 'glassar', rnd(15, 35)], ['en bok', 'böcker', rnd(25, 49)], ['ett busskort', 'busskort', rnd(20, 45)], ['en fotboll', 'fotbollar', rnd(29, 49)]]);
    return N({ topic: 'GÅNGER I VARDAGEN', board: { lines: [`${en.toUpperCase()} KOSTAR ${pris} KR.`, `HUR MYCKET KOSTAR ${k} ${sak.toUpperCase()}?`], after: `${k} · ${pris} = ${k * pris} KR` }, say: `${cap(en)} kostar ${pris} kronor. Hur mycket kostar ${k} ${sak}?`, ans: k * pris, hint: `Dela upp priset: ${k} · ${pris - (pris % 10)} och ${k} · ${pris % 10}. Lägg sedan ihop.`, done: `${k} · ${pris} = ${k * pris} kr.` });
  }
  return N({ topic: 'TVÅSIFFRIGT GÅNGER ENSIFFRIGT', prompt: `${t} · ${k} = ?`, say: `${t} gånger ${k}`, ans, hint: `Dela upp ${t} i ${tio} och ${en}: ${tio} · ${k} = ${tio * k} och ${en} · ${k} = ${en * k}. Lägg ihop.`, done: `${tio} · ${k} + ${en} · ${k} = ${tio * k} + ${en * k} = ${ans}.` });
}
function rest() {
  const d = rnd(3, 9), q = rnd(2, 9), r = rnd(1, d - 1), n = d * q + r, askRest = Math.random() < 0.5;
  const [sak, vem] = pick([['kulor', 'kompisar'], ['kakor', 'barn'], ['klistermärken', 'kompisar'], ['pennor', 'lag'], ['äpplen', 'korgar']]);
  return N({ topic: 'DIVISION MED REST', board: { lines: [`${n} ${sak.toUpperCase()} DELAS LIKA MELLAN ${d} ${vem.toUpperCase()}.`, askRest ? 'HUR MÅNGA BLIR ÖVER?' : 'HUR MÅNGA FÅR VAR OCH EN?'], after: `${n} / ${d} = ${q} REST ${r}` }, say: `${n} ${sak} delas lika mellan ${d} ${vem}. ${askRest ? 'Hur många blir över?' : 'Hur många får var och en?'}`, ans: askRest ? r : q,
    hint: `Vilket tal gånger ${d} kommer närmast ${n} utan att bli för stort? ${askRest ? 'Det som saknas upp till ' + n + ' blir över.' : ''}`.trim(), done: `${q} · ${d} = ${q * d}, och ${n} − ${q * d} = ${r}. Var och en får ${q}, och ${r} blir över.` });
}
function divStor() {
  const d = rnd(2, 6), q = rnd(11, 30), n = d * q, tio = d * 10 * Math.floor(q / 10);
  return N({ topic: 'DIVISION MED STÖRRE TAL', prompt: `${n} / ${d} = ?`, say: `${n} delat med ${d}`, ans: q, hint: `Dela upp ${n} i ${tio} och ${n - tio}. ${tio} / ${d} = ${tio / d}, och ${n - tio} / ${d} = ${(n - tio) / d}.`, done: `${n} / ${d} = ${q}, för ${q} · ${d} = ${n}.` });
}
function ordning() {
  const r = rnd(0, 3), a = rnd(2, 20), b = rnd(2, 9), c = rnd(2, 9);
  if (r === 0) return N({ topic: 'RÄKNEORDNING', prompt: `${a} + ${b} · ${c} = ?`, say: `${a} plus ${b} gånger ${c}`, ans: a + b * c, hint: `Gånger räknas före plus: först ${b} · ${c} = ${b * c}, sedan ${a} + ${b * c}.`, done: `${b} · ${c} = ${b * c}, och ${a} + ${b * c} = ${a + b * c}.` });
  if (r === 1) { const big = b * c + rnd(1, 30); return N({ topic: 'RÄKNEORDNING', prompt: `${big} − ${b} · ${c} = ?`, say: `${big} minus ${b} gånger ${c}`, ans: big - b * c, hint: `Gånger räknas före minus: först ${b} · ${c} = ${b * c}.`, done: `${b} · ${c} = ${b * c}, och ${big} − ${b * c} = ${big - b * c}.` }); }
  if (r === 2) { const q = rnd(2, 9), n = q * c; return N({ topic: 'RÄKNEORDNING', prompt: `${a} + ${n} / ${c} = ?`, say: `${a} plus ${n} delat med ${c}`, ans: a + q, hint: `Delat med räknas före plus: först ${n} / ${c} = ${q}.`, done: `${n} / ${c} = ${q}, och ${a} + ${q} = ${a + q}.` }); }
  return N({ topic: 'RÄKNEORDNING', prompt: `${b} · ${c} + ${a} · 2 = ?`, say: `${b} gånger ${c} plus ${a} gånger 2`, ans: b * c + a * 2, hint: `Räkna båda gångerna först: ${b} · ${c} och ${a} · 2. Lägg sedan ihop.`, done: `${b * c} + ${a * 2} = ${b * c + a * 2}.` });
}
function decimal() {
  const r = rnd(0, 3);
  if (r === 0) { const a = rnd(1, 8), b = rnd(1, 9 - a), ra = dec((a + b) / 10); return { topic: 'DECIMALTAL: TIONDELAR', board: { big: `0,${a} + 0,${b} = ?`, after: `= ${ra}` }, say: `noll komma ${a} plus noll komma ${b}`, ans: ra, opts: decOpts(ra, [dec((a + b) / 100 * 10 + 0.1), `0,${a}${b}`, dec((a + b + 1) / 10), dec((a + b) / 10 + 1)]), hint: `Räkna tiondelar: ${a} tiondelar och ${b} tiondelar blir ${a + b} tiondelar.`, done: `0,${a} + 0,${b} = ${ra}.` }; }
  if (r === 1) { const a = rnd(11, 49), b = rnd(2, 9), x = (a + b) / 10, ra = dec(x); return { topic: 'DECIMALTAL', board: { big: `${dec(a / 10)} + 0,${b} = ?`, after: `= ${ra}` }, say: `${dec(a / 10)} plus noll komma ${b}`, ans: ra, opts: decOpts(ra, [dec(x + 1), dec(x - 0.1), dec(a / 10 + b)]), hint: `Räkna i tiondelar: ${dec(a / 10)} är ${a} tiondelar. Lägg till ${b} tiondelar.`, done: `${dec(a / 10)} + 0,${b} = ${ra}.` }; }
  if (r === 2) { const t = rnd(1, 9), ra = `0,${t}`; return { topic: 'DECIMALTAL: TIONDELAR', board: { big: `${t}/10 = ?`, lines: ['SKRIV SOM DECIMALTAL.'], after: `${t}/10 = ${ra}` }, say: `${t} tiondelar som decimaltal`, ans: ra, opts: decOpts(ra, [`${t},0`, `0,0${t}`, `${t}0`]), hint: 'Första siffran efter kommat är tiondelarna.', done: `${t} tiondelar = 0,${t}.` }; }
  const [kr, ore] = [rnd(2, 19), pick([50, 20, 90, 10])], m = kr * 100 + ore, ra = `${kr},${ore}`;
  return { topic: 'DECIMALTAL: KRONOR OCH ÖRE', board: { lines: [`${kr} KRONOR OCH ${ore} ÖRE`, 'HUR SKRIVS DET?'], after: `${ra} KR` }, say: `${kr} kronor och ${ore} öre. Hur skrivs det?`, ans: ra, opts: decOpts(ra, [`${kr},${ore / 10}`, `${m}`, `${ore},${kr}`]), hint: '100 öre är en krona. Kronorna står före kommat och ören efter.', done: `${kr} kronor och ${ore} öre skrivs ${ra} kr.` };
}
const BRAKN = { 2: 'halv', 3: 'tredjedel', 4: 'fjärdedel', 5: 'femtedel', 6: 'sjättedel', 8: 'åttondel', 10: 'tiondel' };
function brak4() {
  const r = rnd(0, 2);
  if (r === 0) {
    const ns = shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, 3), big = Math.min(...ns), right = `1/${big}`;
    return { topic: 'BRÅK: VILKET ÄR STÖRST?', board: { big: ns.map((n) => `1/${n}`).join('   '), lines: ['VILKET BRÅK ÄR STÖRST?'], after: right }, say: `Vilket är störst: ${ns.map((n) => `en ${BRAKN[n]}`).join(', ')}?`, ans: right, opts: ns.map((n) => ({ label: `1/${n}`, value: `1/${n}` })), visual: { pie: [big, 1] }, hint: 'Ju fler delar en pizza delas i, desto mindre blir varje bit.', done: `1/${big} är störst – den har minst antal delar.` };
  }
  if (r === 1) {
    const n = pick([3, 4, 5, 6, 8, 10]), k = rnd(2, n - 1), part = rnd(2, 9), tot = n * part, ans = k * part;
    return N({ topic: 'BRÅK AV ETT ANTAL', board: { big: `${k}/${n} AV ${tot} = ?` }, visual: { pie: [Math.min(n, 8), Math.min(k, 7)] }, say: `${k} ${BRAKN[n]}ar av ${tot}`, ans, hint: `Ta reda på en ${BRAKN[n]} först: ${tot} / ${n} = ${part}. Ta sedan ${k} sådana.`, done: `${tot} / ${n} = ${part}, och ${k} · ${part} = ${ans}.` });
  }
  const n = pick([2, 3, 4, 5, 6, 8]), m = pick([2, 3, 4, 5].filter((x) => x * n <= 20)), k = rnd(1, n - 1), right = `${k * m}/${n * m}`;
  return { topic: 'LIKA STORA BRÅK', board: { big: `${k}/${n} = ?/${n * m}`, lines: ['VILKET BRÅK ÄR LIKA STORT?'], after: `${k}/${n} = ${right}` }, say: `${k} ${BRAKN[n]}${k > 1 ? 'ar' : ''} är lika mycket som hur många ${n * m}-delar?`, ans: right, opts: decOpts(right, [`${k}/${n * m}`, `${k + m}/${n * m}`, `${k * m + 1}/${n * m}`]), hint: `Nämnaren blev ${m} gånger större. Då ska täljaren också bli ${m} gånger större.`, done: `${k}/${n} = ${right}.` };
}
function procent() {
  const p = pick([50, 25, 10, 100, 75, 20]), base = p === 25 || p === 75 ? 4 * rnd(3, 25) : p === 20 ? 5 * rnd(2, 20) : p === 10 ? 10 * rnd(2, 30) : 2 * rnd(5, 60), ans = (base * p) / 100;
  const tip = { 50: 'hälften', 25: 'en fjärdedel', 10: 'en tiondel', 100: 'allt', 75: 'tre fjärdedelar', 20: 'en femtedel' }[p];
  if (Math.random() < 0.35 && p !== 100) { const pris = base; return N({ topic: 'REA I PROCENT', board: { lines: [`EN TRÖJA KOSTAR ${pris} KR.`, `DEN ÄR NEDSATT ${p} %.`, 'HUR MYCKET BILLIGARE BLIR DEN?'], after: `${p} % AV ${pris} = ${ans} KR` }, say: `En tröja kostar ${pris} kronor och är nedsatt ${p} procent. Hur mycket billigare blir den?`, ans, hint: `${p} procent är ${tip}.`, done: `${p} % av ${pris} kr är ${ans} kr.` }); }
  return N({ topic: 'PROCENT', board: { big: `${p} % AV ${base} = ?` }, say: `${p} procent av ${base}`, ans, hint: `${p} procent betyder ${tip}.`, done: `${p} % är ${tip}: ${p} % av ${base} = ${ans}.` });
}
function omkrets() {
  const a = rnd(2, 15), b = rnd(2, 12), sq = Math.random() < 0.3;
  if (sq) return N({ topic: 'OMKRETS', board: { lines: [`EN KVADRAT HAR SIDAN ${a} CM.`, 'HUR LÅNG ÄR OMKRETSEN?'], after: `4 · ${a} = ${4 * a} CM` }, visual: { shape: 'kvadrat' }, say: `En kvadrat har sidan ${a} centimeter. Hur lång är omkretsen?`, ans: 4 * a, hint: 'Omkretsen är vägen runt hela figuren. En kvadrat har fyra lika långa sidor.', done: `${a} + ${a} + ${a} + ${a} = ${4 * a} cm.` });
  return N({ topic: 'OMKRETS', board: { lines: [`EN REKTANGEL ÄR ${a} CM LÅNG OCH ${b} CM BRED.`, 'HUR LÅNG ÄR OMKRETSEN?'], after: `${a} + ${b} + ${a} + ${b} = ${2 * (a + b)} CM` }, visual: { shape: 'rektangel' }, say: `En rektangel är ${a} centimeter lång och ${b} centimeter bred. Hur lång är omkretsen?`, ans: 2 * (a + b), hint: 'Gå runt hela rektangeln: två långa sidor och två korta.', done: `${a} + ${b} + ${a} + ${b} = ${2 * (a + b)} cm.` });
}
function area() {
  const a = rnd(2, 12), b = rnd(2, 9), r = rnd(0, 2);
  if (r === 0) return N({ topic: 'AREA', board: { lines: [`EN REKTANGEL ÄR ${a} CM LÅNG OCH ${b} CM BRED.`, 'HUR STOR ÄR AREAN I KVADRATCENTIMETER?'], after: `${a} · ${b} = ${a * b} CM2` }, visual: { shape: 'rektangel' }, say: `En rektangel är ${a} centimeter lång och ${b} centimeter bred. Hur stor är arean?`, ans: a * b, hint: `Arean är hur många rutor på en centimeter som får plats: ${b} rader med ${a} rutor i varje.`, done: `${a} · ${b} = ${a * b} kvadratcentimeter.` });
  if (r === 1) return N({ topic: 'AREA', board: { lines: [`ETT RUM ÄR ${a} METER LÅNGT OCH ${b} METER BRETT.`, 'HUR MÅNGA KVADRATMETER ÄR GOLVET?'], after: `${a} · ${b} = ${a * b} M2` }, say: `Ett rum är ${a} meter långt och ${b} meter brett. Hur många kvadratmeter är golvet?`, ans: a * b, hint: 'Längden gånger bredden.', done: `${a} · ${b} = ${a * b} kvadratmeter.` });
  const s = rnd(2, 10);
  return N({ topic: 'AREA', board: { lines: [`EN KVADRAT HAR SIDAN ${s} CM.`, 'HUR STOR ÄR AREAN?'], after: `${s} · ${s} = ${s * s} CM2` }, visual: { shape: 'kvadrat' }, say: `En kvadrat har sidan ${s} centimeter. Hur stor är arean?`, ans: s * s, hint: 'En kvadrat är lika lång som bred: sidan gånger sidan.', done: `${s} · ${s} = ${s * s} kvadratcentimeter.` });
}
const VINKEL = [['En vinkel som är precis som hörnet på ett papper kallas?', 'Rät vinkel', 'Spetsig vinkel', 'Trubbig vinkel'], ['En vinkel som är mindre än en rät vinkel kallas?', 'Spetsig vinkel', 'Trubbig vinkel', 'Rak vinkel'],
  ['En vinkel som är större än en rät vinkel kallas?', 'Trubbig vinkel', 'Spetsig vinkel', 'Rät vinkel'], ['Hur många grader är en rät vinkel?', '90', '45', '180'], ['Hur många grader är ett helt varv?', '360', '100', '90'],
  ['Hur många grader är ett halvt varv?', '180', '90', '360'], ['Hur många räta vinklar har en rektangel?', '4', '2', '3'], ['Vilket verktyg mäter vinklar?', 'Gradskivan', 'Linjalen', 'Passaren'],
  ['Vilken figur har tre sidor och tre hörn?', 'Triangeln', 'Kvadraten', 'Cirkeln'], ['Vad kallas en figur med sex sidor?', 'Sexhörning', 'Femhörning', 'Triangel'], ['Vad heter sträckan från mitten av en cirkel ut till kanten?', 'Radie', 'Diameter', 'Omkrets'],
  ['Vad heter sträckan rakt igenom en cirkel, genom mitten?', 'Diameter', 'Radie', 'Area']];
function medel() {
  const n = pick([3, 4, 5]), m = rnd(3, 12), xs = Array.from({ length: n }, () => m);
  for (let k = 0; k < n; k++) { const d = rnd(1, 3), i = rnd(0, n - 1), j = rnd(0, n - 1); if (i !== j && xs[j] - d >= 0) { xs[i] += d; xs[j] -= d; } }
  const [A] = kids(), vem = nm(A || 'Alva');
  const sak = pick([['gjorde', 'armhävningar', 'dagar'], ['läste', 'sidor', 'kvällar'], ['gjorde', 'mål', 'matcher'], ['plockade', 'kottar', 'raster']]);
  const mening = `${vem} ${sak[0]} så här många ${sak[1]} på ${n} ${sak[2]}: ${xs.join(', ')}.`;
  return N({ topic: 'MEDELVÄRDE', board: { lines: [mening.toUpperCase(), 'VAD ÄR MEDELVÄRDET?'], after: `${xs.join(' + ')} = ${n * m}, ${n * m} / ${n} = ${m}` }, say: `${mening} Vad är medelvärdet?`, ans: m, hint: `Lägg ihop alla talen och dela med hur många de är (${n}).`, done: `Summan är ${n * m}, och ${n * m} / ${n} = ${m}.` });
}
function minusgrader() {
  const r = rnd(0, 2), t0 = rnd(-8, 6), d = rnd(2, 9);
  const t1 = r === 0 ? t0 + d : r === 1 ? t0 - d : t0, fmt = (t) => (t < 0 ? `−${-t}` : `${t}`);
  if (r === 2) { const a = rnd(-9, -1), b = rnd(1, 9), ra = String(b - a); return N({ topic: 'NEGATIVA TAL', board: { lines: [`I GÅR VAR DET ${fmt(a).replace('−', '-')} GRADER. I DAG ÄR DET ${b} GRADER.`, 'HUR MÅNGA GRADER VARMARE ÄR DET I DAG?'], after: `${ra} GRADER VARMARE` }, say: `I går var det minus ${-a} grader. I dag är det ${b} grader. Hur många grader varmare är det i dag?`, ans: +ra, hint: `Räkna steg på termometern: från ${a} upp till 0 är ${-a} steg, sedan ${b} steg till.`, done: `${-a} + ${b} = ${ra} grader varmare.` }); }
  const right = fmt(t1);
  return { topic: 'NEGATIVA TAL', board: { lines: [`TERMOMETERN VISAR ${fmt(t0).replace('−', '-')} GRADER.`, r === 0 ? `DET BLIR ${d} GRADER VARMARE.` : `DET BLIR ${d} GRADER KALLARE.`, 'VAD VISAR TERMOMETERN NU?'], after: `${right.replace('−', '-')} GRADER` }, say: `Termometern visar ${t0 < 0 ? 'minus ' + -t0 : t0} grader. Det blir ${d} grader ${r === 0 ? 'varmare' : 'kallare'}. Vad visar den nu?`, ans: right, opts: decOpts(right, [fmt(-t1 || 1), fmt(t1 + 2), fmt(t1 - 2), fmt(t0)]), hint: `Tänk på termometern: varmare är uppåt, kallare är neråt. Under noll är det minusgrader.`, done: `${fmt(t0)} ${r === 0 ? '+' : '−'} ${d} = ${right} grader.` };
}
function ekvation() {
  const r = rnd(0, 3), x = rnd(3, 30), a = rnd(4, 40), k = rnd(2, 9), q = rnd(2, 9);
  if (r === 0) return N({ topic: 'EKVATIONER', board: { big: `X + ${a} = ${x + a}`, lines: ['VAD ÄR X?'], after: `X = ${x}` }, say: `x plus ${a} är lika med ${x + a}. Vad är x?`, ans: x, hint: `Vilket tal plus ${a} blir ${x + a}? Räkna ${x + a} − ${a}.`, done: `X = ${x}, för ${x} + ${a} = ${x + a}.` });
  if (r === 1) return N({ topic: 'EKVATIONER', board: { big: `X - ${a} = ${x}`, lines: ['VAD ÄR X?'], after: `X = ${x + a}` }, say: `x minus ${a} är lika med ${x}. Vad är x?`, ans: x + a, hint: `Tänk baklänges: ${x} + ${a}.`, done: `X = ${x + a}, för ${x + a} − ${a} = ${x}.` });
  if (r === 2) return N({ topic: 'EKVATIONER', board: { big: `${k} · X = ${k * q}`, lines: ['VAD ÄR X?'], after: `X = ${q}` }, say: `${k} gånger x är lika med ${k * q}. Vad är x?`, ans: q, hint: `Vilket tal gånger ${k} blir ${k * q}?`, done: `X = ${q}, för ${k} · ${q} = ${k * q}.` });
  return N({ topic: 'EKVATIONER', board: { big: `X / ${k} = ${q}`, lines: ['VAD ÄR X?'], after: `X = ${k * q}` }, say: `x delat med ${k} är lika med ${q}. Vad är x?`, ans: k * q, hint: `Tänk baklänges: ${q} · ${k}.`, done: `X = ${k * q}, för ${k * q} / ${k} = ${q}.` });
}
function problem4() {
  const [A, B] = kids(), a = nm(A || 'Alva'), b = nm(B || 'Noah'), r = rnd(0, 4);
  if (r === 0) { const p = rnd(3, 9) * 5, n = rnd(3, 6), have = 500; return N({ topic: 'PROBLEMLÖSNING', board: { lines: [`${a.toUpperCase()} HAR ${have} KR OCH KÖPER ${n} BIOBILJETTER FÖR ${p} KR STYCK.`, 'HUR MYCKET HAR ' + a.toUpperCase() + ' KVAR?'], after: `${have} − ${n} · ${p} = ${have - n * p} KR` }, say: `${a} har ${have} kronor och köper ${n} biobiljetter för ${p} kronor styck. Hur mycket har ${a} kvar?`, ans: have - n * p, hint: `Två steg: räkna först vad biljetterna kostar, ${n} · ${p}. Dra sedan bort det från ${have}.`, done: `${n} · ${p} = ${n * p}, och ${have} − ${n * p} = ${have - n * p} kr.` }); }
  if (r === 1) { const lag = rnd(3, 6), per = rnd(5, 8), extra = rnd(1, per - 1), tot = lag * per + extra; return N({ topic: 'PROBLEMLÖSNING', board: { lines: [`${tot} ELEVER SKA DELAS I LAG MED ${per} I VARJE.`, 'HUR MÅNGA HELA LAG BLIR DET?'], after: `${tot} / ${per} = ${lag} REST ${extra}` }, say: `${tot} elever ska delas i lag med ${per} i varje. Hur många hela lag blir det?`, ans: lag, hint: `Hur många gånger får ${per} plats i ${tot}? Det som blir över räcker inte till ett helt lag.`, done: `${lag} lag med ${per} är ${lag * per} elever, och ${extra} blir över.` }); }
  if (r === 2) { const s = rnd(3, 9), n = rnd(4, 9), ans = s * n * 2; return N({ topic: 'PROBLEMLÖSNING', board: { lines: [`${a.toUpperCase()} LÄSER ${s} SIDOR VARJE KVÄLL I ${n} DAGAR.`, `${b.toUpperCase()} LÄSER DUBBELT SÅ MÅNGA SIDOR.`, `HUR MÅNGA SIDOR LÄSER ${b.toUpperCase()}?`], after: `2 · ${s} · ${n} = ${ans}` }, say: `${a} läser ${s} sidor varje kväll i ${n} dagar. ${b} läser dubbelt så många sidor. Hur många sidor läser ${b}?`, ans, hint: `Räkna först ${a}s sidor: ${s} · ${n}. ${b} läser dubbelt så många.`, done: `${s} · ${n} = ${s * n}, och dubbelt så många är ${ans}.` }); }
  if (r === 3) { const k = rnd(3, 8), d = rnd(2, 4) * 10, ans = k * d + 15; return N({ topic: 'PROBLEMLÖSNING', board: { lines: [`EN TAXI KOSTAR 15 KR FÖR ATT STARTA`, `OCH ${d} KR FÖR VARJE KILOMETER.`, `VAD KOSTAR ${k} KILOMETER?`], after: `15 + ${k} · ${d} = ${ans} KR` }, say: `En taxi kostar 15 kronor att starta och ${d} kronor per kilometer. Vad kostar ${k} kilometer?`, ans, hint: `Räkna kilometerna först: ${k} · ${d}. Lägg sedan till startavgiften.`, done: `${k} · ${d} = ${k * d}, och 15 + ${k * d} = ${ans} kr.` }); }
  const ald = rnd(9, 11), sk = rnd(3, 7);
  return N({ topic: 'PROBLEMLÖSNING', board: { lines: [`${a.toUpperCase()} ÄR ${ald} ÅR. ${b.toUpperCase()} ÄR ${sk} ÅR YNGRE.`, `HUR GAMLA ÄR DE TILLSAMMANS?`], after: `${ald} + ${ald - sk} = ${2 * ald - sk}` }, say: `${a} är ${ald} år. ${b} är ${sk} år yngre. Hur gamla är de tillsammans?`, ans: 2 * ald - sk, hint: `Räkna först ut hur gammal ${b} är: ${ald} − ${sk}. Lägg sedan ihop.`, done: `${b} är ${ald - sk}, och ${ald} + ${ald - sk} = ${2 * ald - sk}.` });
}
const SLUMP4 = [['Du slår en tärning. Hur många olika tal kan du få?', '6', '12', '3'], ['En påse har 3 röda och 1 blå kula. Vilken färg får du troligast?', 'Röd', 'Blå', 'Lika troligt'],
  ['Du singlar slant. Hur stor är chansen att få krona?', 'En av två', 'En av tre', 'Ingen chans'], ['Du slår en tärning. Vad är troligast?', 'Ett tal under 5', 'En sexa', 'En sjua'],
  ['I en påse finns 10 kulor, alla gröna. Hur troligt är det att du drar en grön?', 'Säkert', 'Omöjligt', 'Möjligt men inte säkert'], ['Ett lyckohjul har 4 lika stora fält: 1 vinst och 3 nitar. Hur stor är chansen att vinna?', 'En av fyra', 'En av tre', 'Tre av fyra'],
  ['Du slår två tärningar och lägger ihop. Vilken summa är omöjlig?', '13', '7', '12'], ['I en klass på 24 elever är 12 flickor. Hur stor andel är flickor?', 'Hälften', 'En fjärdedel', 'Alla']];

// ======================= KLOCKAN =======================
function sekunder() {
  const r = rnd(0, 4), k = rnd(2, 9);
  const U = [
    [`${k} MIN = ? SEKUNDER`, `${k} minuter är hur många sekunder?`, 60 * k, '1 minut = 60 sekunder.'],
    [`${k * 60} SEKUNDER = ? MIN`, `${k * 60} sekunder är hur många minuter?`, k, '60 sekunder = 1 minut.'],
    [`${k} TIMMAR = ? MIN`, `${k} timmar är hur många minuter?`, 60 * k, '1 timme = 60 minuter.'],
    [`${k} DYGN = ? TIMMAR`, `${k} dygn är hur många timmar?`, 24 * k, '1 dygn = 24 timmar.'],
    [`${k} VECKOR = ? DAGAR`, `${k} veckor är hur många dagar?`, 7 * k, '1 vecka = 7 dagar.'],
  ][r];
  return N({ topic: 'TIDENS ENHETER', board: { big: U[0] }, say: U[1], ans: U[2], hint: U[3], done: `${U[0].replace('?', U[2])}.` });
}
function tidSkillnad4() {
  const h = rnd(7, 19), m = rnd(0, 11) * 5, d = rnd(5, 31) * 5, t = h * 60 + m + d, h2 = Math.floor(t / 60) % 24, m2 = t % 60;
  return N({ topic: 'HUR LÅNG TID?', board: { lines: [`FILMEN BÖRJAR ${pad(h)}:${pad(m)} OCH SLUTAR ${pad(h2)}:${pad(m2)}.`, 'HUR MÅNGA MINUTER ÄR FILMEN?'], after: `${d} MINUTER` }, say: `Filmen börjar ${pad(h)}:${pad(m)} och slutar ${pad(h2)}:${pad(m2)}. Hur många minuter är den?`, ans: d, hint: `Räkna först fram till nästa hela timme: från ${pad(h)}:${pad(m)} till ${pad(h + 1)}:00 är ${60 - m} minuter. Lägg sedan till resten.`, done: `Från ${pad(h)}:${pad(m)} till ${pad(h2)}:${pad(m2)} är ${d} minuter${d >= 60 ? `, alltså ${Math.floor(d / 60)} timme${d >= 120 ? 'r' : ''} och ${d % 60} minuter` : ''}.` });
}
function tag() {
  const h = rnd(6, 18), m = rnd(0, 59), dh = rnd(0, 3), dm = rnd(5, 55), t = h * 60 + m + dh * 60 + dm, h2 = Math.floor(t / 60) % 24, m2 = t % 60, right = `${pad(h2)}:${pad(m2)}`;
  const stad = pick(['Stockholm', 'Göteborg', 'Malmö', 'Uppsala', 'Umeå', 'Karlstad', 'Gävle']);
  return { topic: 'TÅGRESAN', input: 'time', accept: [h2 * 60 + m2], board: { lines: [`TÅGET TILL ${stad.toUpperCase()} GÅR ${pad(h)}:${pad(m)}.`, `RESAN TAR ${dh ? `${dh} TIM ` : ''}${dm} MIN.`, 'NÄR ÄR TÅGET FRAMME?'] }, say: `Tåget till ${stad} går ${pad(h)}:${pad(m)}. Resan tar ${dh ? `${dh} timmar och ` : ''}${dm} minuter. När är det framme?`, ans: right, hint: `Lägg till timmarna först${dh ? `: ${pad(h + dh)}:${pad(m)}` : ''}. Lägg sedan till minuterna – blir det 60 eller fler blir det en timme till.`, done: `Tåget är framme ${right}.` };
}
const KAL4 = [['Hur många dagar har juni?', '30', '31', '28'], ['Hur många dagar har ett vanligt år?', '365', '366', '360'], ['Hur många dagar har ett skottår?', '366', '365', '364'],
  ['Hur ofta är det skottår?', 'Vart fjärde år', 'Varje år', 'Vart tionde år'], ['Hur många år är ett sekel?', '100', '10', '1000'], ['Hur många år är ett decennium?', '10', '100', '12'],
  ['Hur många dagar har februari ett vanligt år?', '28', '30', '31'], ['Om i dag är fredag, vilken dag är det om tre dagar?', 'Måndag', 'Söndag', 'Tisdag'],
  ['Om i dag är tisdag, vilken dag var det för fyra dagar sedan?', 'Fredag', 'Lördag', 'Torsdag'], ['Hur många veckor har ett år ungefär?', '52', '12', '100'], ['Vilken månad har 31 dagar?', 'Augusti', 'September', 'November'],
  ['Hur många timmar är det mellan 22:00 och 06:00?', '8', '6', '16'], ['Vilket datum är dagen efter 31 december?', '1 januari', '32 december', '1 december']];

// ======================= SVENSKA =======================
const SYN4 = [['berätta', 'återge'], ['modig', 'tapper'], ['snabbt', 'hastigt'], ['rolig', 'lustig'], ['viktig', 'betydelsefull'], ['svår', 'krånglig'], ['hjälpa', 'bistå'], ['fundera', 'grubbla'], ['kall', 'kylig'], ['skynda', 'brådska'], ['rädd', 'ängslig'], ['tyst', 'stilla'], ['bestämma', 'avgöra'], ['börja', 'påbörja'], ['försöka', 'pröva'], ['plötsligt', 'hastigt']];
function synonym4() {
  const [w, r] = pick(SYN4), others = SYN4.filter((p) => p[0] !== w && p[1] !== r).map((p) => p[1]);
  return { topic: 'SYNONYMER', board: { big: w.toUpperCase(), lines: ['VILKET ORD BETYDER NÄSTAN SAMMA SAK?'], after: `${w.toUpperCase()} = ${r.toUpperCase()}` }, say: `Vilket ord betyder nästan samma sak som ${w}?`, ans: r, opts: textOpts(r, others), hint: 'Sätt in ordet i en mening och byt ut det. Låter meningen nästan likadan?', done: `${cap(w)} och ${r} betyder nästan samma sak.` };
}
const ORDKL4 = [['HON', 'Pronomen'], ['VI', 'Pronomen'], ['DEN', 'Pronomen'], ['MIG', 'Pronomen'], ['DERAS', 'Pronomen'], ['PÅ', 'Preposition'], ['UNDER', 'Preposition'], ['BAKOM', 'Preposition'], ['MELLAN', 'Preposition'], ['I', 'Preposition'],
  ['SJU', 'Räkneord'], ['TJUGO', 'Räkneord'], ['FÖRSTA', 'Räkneord'], ['HUNDRA', 'Räkneord'], ['CYKEL', 'Substantiv'], ['GLÄDJE', 'Substantiv'], ['SPRINGER', 'Verb'], ['TÄNKTE', 'Verb'], ['SNÄLL', 'Adjektiv'], ['GRÖN', 'Adjektiv']];
const ORDKL_TIP = { Pronomen: 'Pronomen står i stället för ett namn: jag, du, han, hon, den, det, vi, ni, de.', Preposition: 'Prepositioner är små lägesord: på, i, under, bakom – var är katten i förhållande till lådan?', Räkneord: 'Räkneord talar om hur många eller vilken i ordningen.', Substantiv: 'Substantiv är namn på saker, djur, människor och känslor – en eller ett framför.', Verb: 'Verb är något man gör: jag …', Adjektiv: 'Adjektiv berättar hur något är.' };
function ordklass4() {
  const [w, right] = pick(ORDKL4), alla = ['Pronomen', 'Preposition', 'Räkneord', 'Substantiv', 'Verb', 'Adjektiv'];
  const opts = shuffle([right, ...shuffle(alla.filter((x) => x !== right)).slice(0, 2)]).map((x) => ({ label: x, value: x }));
  return { topic: 'ORDKLASSER', board: { big: w, lines: ['VILKEN ORDKLASS?'], after: right.toUpperCase() }, say: `Vilken ordklass är ${w.toLowerCase()}?`, ans: right, opts, hint: ORDKL_TIP[right], done: `${cap(w.toLowerCase())} är ${right === 'Preposition' ? 'en' : 'ett'} ${right.toLowerCase()}.` };
}
const TEMPUS = [['springa', 'springer', 'sprang', 'har sprungit'], ['skriva', 'skriver', 'skrev', 'har skrivit'], ['äta', 'äter', 'åt', 'har ätit'], ['sova', 'sover', 'sov', 'har sovit'], ['dricka', 'dricker', 'drack', 'har druckit'],
  ['sjunga', 'sjunger', 'sjöng', 'har sjungit'], ['flyga', 'flyger', 'flög', 'har flugit'], ['ta', 'tar', 'tog', 'har tagit'], ['gå', 'går', 'gick', 'har gått'], ['se', 'ser', 'såg', 'har sett'], ['hoppa', 'hoppar', 'hoppade', 'har hoppat'], ['läsa', 'läser', 'läste', 'har läst'], ['vinna', 'vinner', 'vann', 'har vunnit'], ['bita', 'biter', 'bet', 'har bitit']];
function tempus() {
  const [inf, pres, pret, sup] = pick(TEMPUS), r = rnd(0, 2);
  const forms = [[`I DAG ___ JAG.`, pres, 'Presens – nu'], [`I GÅR ___ JAG.`, pret, 'Preteritum – det har redan hänt'], [`JAG ___ MÅNGA GÅNGER.`, sup, 'Med har – supinum']][r];
  const right = forms[1], wrong = [pres, pret, sup, `har ${pret}`, `${inf}de`].filter((x) => x !== right);
  return { topic: 'VERBENS TEMPUS', board: { big: `ATT ${inf.toUpperCase()}`, lines: [forms[0]], after: forms[0].replace('___', right.toUpperCase()) }, say: `Att ${inf}. ${forms[0].toLowerCase().replace('___', 'blank')}`, ans: right, opts: textOpts(right, wrong), hint: `${forms[2]}. Säg alla tre: i dag ${pres}, i går ${pret}, jag ${sup}.`, done: `Att ${inf}: ${pres}, ${pret}, ${sup}.` };
}
const ADJ = [['röd', 'rött', 'röda', 'bil', 'hus', 'bilar'], ['stor', 'stort', 'stora', 'hund', 'träd', 'hundar'], ['liten', 'litet', 'små', 'katt', 'barn', 'katter'], ['gammal', 'gammalt', 'gamla', 'stol', 'bord', 'stolar'], ['ny', 'nytt', 'nya', 'cykel', 'äpple', 'cyklar'], ['grön', 'grönt', 'gröna', 'jacka', 'blad', 'jackor'], ['vit', 'vitt', 'vita', 'boll', 'moln', 'bollar']];
function adjektiv() {
  const [en, ett, pl, nEn, nEtt, nPl] = pick(ADJ), r = rnd(0, 2), right = [en, ett, pl][r], [art, noun] = [['EN', nEn], ['ETT', nEtt], ['TVÅ', nPl]][r];
  return { topic: 'ADJEKTIVETS BÖJNING', board: { lines: [`${art} ___ ${noun.toUpperCase()}`, 'VILKEN FORM PASSAR?'], after: `${art} ${right.toUpperCase()} ${noun.toUpperCase()}` }, say: `${art.toLowerCase()} … ${noun}`, ans: right, opts: [en, ett, pl].map((x) => ({ label: x, value: x })), hint: 'Adjektivet ändrar sig efter ordet: en röd bil, ett rött hus, två röda bilar.', done: `Det heter ${art.toLowerCase()} ${right} ${noun}.` };
}
const SARSKR = [['kycklinglever', 'kyckling lever', 'Lever från en kyckling – inte en kyckling som lever.'], ['lammkotletter', 'lamm kotletter', 'Kotletter av lamm – inte kotletter som är lamma.'], ['brunhårig', 'brun hårig', 'Någon med brunt hår.'], ['sjuksköterska', 'sjuk sköterska', 'En sköterska som arbetar med sjuka – inte en sköterska som är sjuk.'],
  ['skolgård', 'skol gård', 'Gården vid skolan.'], ['fotbollsmatch', 'fotbolls match', 'En match i fotboll.'], ['glasskål', 'glass skål', 'En skål med glass.'], ['rökfritt', 'rök fritt', 'Där det är förbjudet att röka – inte där man får röka fritt.'], ['bokhylla', 'bok hylla', 'En hylla för böcker.'], ['biljettkontroll', 'biljett kontroll', 'När någon kontrollerar biljetterna.']];
function sarskrivning() {
  const [right, wrong, why] = pick(SARSKR);
  return { topic: 'SÄRSKRIVNING', board: { lines: ['VILKET ÄR RÄTT SKRIVET?'], after: right.toUpperCase() }, say: `Vilket är rätt: ${right} eller ${wrong}?`, ans: right, opts: shuffle([right, wrong]).map((x) => ({ label: x, value: x })), hint: 'Sammansatta ord skrivs ihop på svenska. Isär kan de betyda något helt annat!', done: `${cap(right)} skrivs ihop. ${why}` };
}
const SKILJE = [['JAG KÖPTE ÄPPLEN___ PÄRON OCH BANANER.', ',', 'Kommatecken skiljer orden i en uppräkning.'], ['NÄR VI KOM HEM___ VAR DET MÖRKT.', ',', 'Kommatecken kan sättas mellan två delar av en mening.'], ['VAD HETER DU___', '?', 'En fråga slutar med frågetecken.'],
  ['AKTA DIG___', '!', 'Ett utrop slutar med utropstecken.'], ['HON TOG MED SIG TRE SAKER___ BOK, MOBIL OCH VATTEN.', ':', 'Kolon står före en uppräkning eller förklaring.'], ['DET VAR EN VARM DAG___', '.', 'En vanlig mening slutar med punkt.'],
  ['VI HADE MATTE___ SVENSKA OCH IDROTT I DAG.', ',', 'Kommatecken skiljer orden i en uppräkning.'], ['OM DET REGNAR___ STANNAR VI INNE.', ',', 'Kommatecken kan sättas mellan två delar av en mening.']];
const TECKEN4 = { ',': 'Kommatecken ,', '.': 'Punkt .', '?': 'Frågetecken ?', '!': 'Utropstecken !', ':': 'Kolon :' };
function skiljetecken() {
  const [s, right, tip] = pick(SKILJE), opts = shuffle([right, ...shuffle(Object.keys(TECKEN4).filter((x) => x !== right)).slice(0, 2)]).map((x) => ({ label: TECKEN4[x], value: x }));
  return { topic: 'SKILJETECKEN', board: { lines: [s, 'VILKET TECKEN SAKNAS?'], after: s.replace('___', right) }, say: s.toLowerCase().replace('___', ' blank '), ans: right, opts, hint: tip, done: `Det ska vara ${TECKEN4[right].toLowerCase()}.` };
}
const ORDSPRAK = [['Ha tummen mitt i handen', 'Vara klumpig', 'Vara stark', 'Vara snabb'], ['Ta det med en nypa salt', 'Inte tro på allt', 'Äta mycket salt', 'Vara arg'], ['Gå som katten kring het gröt', 'Inte våga säga det man vill', 'Vara hungrig', 'Gå långsamt'],
  ['Ha många järn i elden', 'Göra många saker samtidigt', 'Vara smed', 'Frysa'], ['Det är ingen ko på isen', 'Det är ingen fara', 'Det är kallt ute', 'Kon har rymt'], ['Slå två flugor i en smäll', 'Göra två saker på en gång', 'Jaga flugor', 'Vara arg'],
  ['Vara ute och cykla', 'Ha helt fel', 'Ha bråttom', 'Vara glad'], ['Ha ett finger med i spelet', 'Vara med och påverka', 'Spela piano', 'Ha ont i fingret'], ['Lägga korten på bordet', 'Berätta allt ärligt', 'Spela kort', 'Duka bordet'],
  ['Prata i nattmössan', 'Säga något dumt utan att tänka', 'Prata i sömnen', 'Viska'], ['Ana ugglor i mossen', 'Misstänka att något är fel', 'Titta på fåglar', 'Vara rädd för mörker'], ['Smida medan järnet är varmt', 'Passa på när chansen finns', 'Laga mat', 'Bränna sig']];
function ordsprak() {
  const [u, right, ...wrong] = pick(ORDSPRAK);
  return { topic: 'UTTRYCK OCH ORDSPRÅK', board: { lines: [`${u.toUpperCase()}.`, 'VAD BETYDER DET?'], after: right.toUpperCase() }, say: `${u}. Vad betyder det?`, ans: right, opts: textOpts(right, wrong), hint: 'Ett uttryck betyder något annat än orden. Tänk på när man skulle kunna säga det.', done: `${u} betyder: ${right.toLowerCase()}.` };
}
const ORD4 = ['hjälpa', 'gjorde', 'ljuga', 'hjärna', 'djungel', 'gärna', 'stjärnfall', 'kanske', 'tjugofem', 'sjuksköterska', 'skjuts', 'choklad', 'giraff', 'genast', 'ingenjör', 'garage', 'äventyr', 'semester', 'experiment', 'telefon', 'restaurang', 'kompass', 'ficklampa', 'tacksam', 'ryggsäck', 'vänskap', 'hockey', 'universum', 'kängurur', 'trädgård'];
const LAS4 = [
  (A, B) => [`${A} HADE TRÄNAT PÅ KONSTSIM HELA HÖSTEN. NÄR DET VAR DAGS FÖR TÄVLINGEN SKAKADE HÄNDERNA, MEN EFTERÅT LOG ${A} HELA VÄGEN HEM MED EN MEDALJ I FICKAN.`, `Hur gick tävlingen för ${nm(A)}?`, 'Bra, det blev en medalj', ['Dåligt', 'Den blev inställd']],
  (A, B) => [`${B} TITTADE PÅ KLOCKAN, SEDAN PÅ BUSSHÅLLPLATSEN OCH SEDAN PÅ KLOCKAN IGEN. BUSSEN SYNTES INTE TILL. ${B} SUCKADE OCH BÖRJADE GÅ.`, `Hur kände sig ${nm(B)}?`, 'Otålig', ['Lugn', 'Glad']],
  (A) => [`PÅ ÅTERVINNINGSSTATIONEN SORTERAR ${A} GLAS, PAPPER, PLAST OCH METALL I OLIKA KÄRL. AV DET GAMLA BLIR DET NYA SAKER.`, 'Varför sorterar man soporna?', 'Så att de kan bli nya saker', ['För att det är roligt', 'För att slänga dem i sjön']],
  (A, B) => [`${A} OCH ${B} PLANERADE EN KOJA. ${A} RITADE, ${B} RÄKNADE HUR MÅNGA BRÄDOR SOM BEHÖVDES. EFTER TRE HELGER STOD KOJAN KLAR.`, `Vem räknade brädorna?`, nm(B), [nm(A), 'Ingen']],
  (A) => [`SOLEN HADE PRECIS GÅTT NER. ${A} DROG UPP TÄCKET TILL HAKAN OCH LYSSNADE PÅ REGNET MOT TAKET PÅ TÄLTET.`, `Var sover ${nm(A)}?`, 'I ett tält', ['I sin säng hemma', 'I skolan']],
  (A, B) => [`DET VAR FÖRSTA DAGEN PÅ SOMMARLOVET. ${B} KASTADE RYGGSÄCKEN I HALLEN, BYTTE TILL BADBYXOR OCH SPRANG MOT STRANDEN.`, `Vilken årstid är det?`, 'Sommar', ['Vinter', 'Höst']],
];
function las4() {
  const [A, B] = kids(), [text, q, right, wrong] = pick(LAS4)((A || 'ALVA').toUpperCase(), (B || 'NOAH').toUpperCase());
  return { topic: 'LÄSA MELLAN RADERNA', board: { lines: [text, q.toUpperCase()], after: right.toUpperCase() }, say: `${text.toLowerCase()} ${q}`, ans: right, opts: textOpts(right, wrong), hint: 'Svaret står inte rakt ut. Tänk på vad som händer och hur personen gör.', done: `${right}.` };
}
// längre texter för åk 4 (lasning.js sköter boken och frågorna): [fråga, rätt, fel, stycke, mellan raderna]
const TEXTER4 = [
  { id: 'kartan', title: 'Kartan i väggen', kind: 'Berättelse', paras: [
    'Farfar skulle tapetsera om sovrummet i det gamla huset. {A} och {B} fick hjälpa till att riva ner den gamla tapeten. Under den fanns en till, och under den ännu en, med små gula blommor.',
    'Bakom det sista lagret, där väggen var lite ihålig, satt ett hopvikt papper. Det var gulnat och skört. {A} vecklade försiktigt upp det. Det var en karta över trädgården, ritad med bläck, och vid det stora äppelträdet stod ett kryss.',
    '– Den här har legat här sedan min farfar var liten, sa farfar och kliade sig i skägget. Han lånade ut två spadar. {B} grävde vid trädets rötter, och efter en halvtimme tog spaden emot något hårt.',
    'Det var en plåtlåda. I den låg tolv gamla mynt, ett fotografi av en pojke med keps och en lapp: "Till den som hittar skatten – ta hand om trädet." Farfar blev tyst länge. Sedan sa han att pojken på bilden var hans egen farfar. Lådan fick stå på hyllan i vardagsrummet, och äppelträdet fick en ny bänk.'],
    qs: [['Vad skulle farfar göra i sovrummet?', 'Tapetsera om', ['Måla taket', 'Bygga en hylla'], 1], ['Hur många lager tapet var det ungefär?', 'Flera lager', ['Bara ett', 'Inget alls'], 1, 1],
      ['Varför var papperet skört?', 'Det var mycket gammalt', ['Det var blött', 'Det var av plast'], 2, 1], ['Var på kartan stod krysset?', 'Vid det stora äppelträdet', ['Vid brevlådan', 'Under huset'], 2],
      ['Hur länge grävde {B} innan spaden tog emot något?', 'En halvtimme', ['Fem minuter', 'Hela dagen'], 3], ['Hur många mynt låg i lådan?', '12', [], 4],
      ['Vem var pojken på fotografiet?', 'Farfars farfar', ['{A}', 'Farfar själv'], 4], ['Varför blev farfar tyst länge?', 'Han blev rörd när han förstod vem pojken var', ['Han var arg', 'Han var trött'], 4, 1]] },
  { id: 'bina', title: 'Binas stora jobb', kind: 'Faktatext', paras: [
    'I ett bisamhälle kan det bo upp till 50 000 bin. Nästan alla är arbetsbin, som är honor. Det finns också några hundra hanar, som kallas drönare, och en enda drottning som lägger alla ägg.',
    'Arbetsbiet har olika jobb under sitt korta liv. Först städar det i kupan och matar larverna. Sedan bygger det vaxkakor och vaktar ingången. De sista veckorna flyger det ut och samlar nektar och pollen från blommorna.',
    'När ett bi har hittat många blommor flyger det hem och dansar. Dansen visar de andra bina åt vilket håll de ska flyga och hur långt bort blommorna finns. Av nektarn gör bina honung, som är deras mat på vintern.',
    'Bina är viktiga för oss människor. När de flyger mellan blommorna för de med sig pollen, och då kan blommorna bli frukt och bär. Utan bin skulle det bli mycket mindre äpplen, jordgubbar och blåbär.'],
    qs: [['Hur många bin kan bo i ett bisamhälle?', '50 000', ['500', '5 miljoner'], 1], ['Vad kallas hanarna?', 'Drönare', ['Arbetsbin', 'Drottningar'], 1],
      ['Vem lägger alla ägg?', 'Drottningen', ['Drönarna', 'Arbetsbina'], 1], ['Vad gör arbetsbiet först i livet?', 'Städar och matar larverna', ['Samlar nektar', 'Dansar'], 2],
      ['Vad visar binas dans?', 'Var blommorna finns', ['Att det är fest', 'Att det ska regna'], 3], ['Vad gör bina av nektarn?', 'Honung', ['Vax', 'Pollen'], 3],
      ['Varför behöver bina honung?', 'Den är deras mat på vintern', ['De bygger kupan av den', 'De säljer den'], 3, 1], ['Vad skulle hända om det inte fanns några bin?', 'Det skulle bli mindre frukt och bär', ['Det skulle bli mer äpplen', 'Ingenting'], 4, 1]] },
  { id: 'insandaren', title: 'Insändare: Ge oss en bättre skolgård!', kind: 'Insändare', paras: [
    'Vi är några elever i klass 4 som tycker att vår skolgård är för tråkig. Det finns en gungställning, en sandlåda för de små och en stor asfaltplan. På rasterna står många och fryser för att det inte finns något att göra.',
    'Vi har gjort en undersökning. Vi frågade 80 elever vad de saknar. 35 svarade en klätterställning, 25 ville ha en fotbollsplan med mål och 20 önskade bänkar och tak att sitta under när det regnar.',
    'Forskning visar att barn som rör sig på rasten orkar mer på lektionerna. En roligare skolgård skulle alltså göra att vi lär oss bättre. Den skulle också göra att färre blir ensamma, eftersom det finns fler saker att vara med på.',
    'Vi vill därför att kommunen bygger en klätterställning före sommaren. Vi kan själva hjälpa till att måla och plantera. Snälla, lyssna på oss – det är ju vi som använder skolgården varje dag! / Elevrådet i klass 4'],
    qs: [['Vad tycker eleverna om skolgården?', 'Att den är för tråkig', ['Att den är för stor', 'Att den är perfekt'], 1], ['Hur många elever frågade de?', '80', [], 2],
      ['Vad önskade flest elever?', 'En klätterställning', ['En fotbollsplan', 'Bänkar med tak'], 2], ['Hur många ville ha bänkar och tak?', '20', [], 2],
      ['Vad visar forskningen enligt texten?', 'Barn som rör sig på rasten orkar mer', ['Barn ska sitta still', 'Rasten är onödig'], 3], ['Varför tror eleverna att färre skulle bli ensamma?', 'Det finns fler saker att vara med på', ['Alla måste leka ihop', 'Rasterna blir kortare'], 3, 1],
      ['Vad erbjuder sig eleverna att göra?', 'Hjälpa till att måla och plantera', ['Betala allt', 'Bygga själva'], 4], ['Vad vill en insändare göra?', 'Övertyga andra om en åsikt', ['Berätta en saga', 'Ge ett recept'], 0, 1]] },
];

// ======================= ENGELSKA =======================
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const en100 = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''));
const enNum = (n) => (n < 100 ? en100(n) : `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ' and ' + en100(n % 100) : ''}`);
function enTal() {
  const n = Math.random() < 0.3 ? 100 * rnd(1, 9) : rnd(101, 999), w = enNum(n);
  return N({ topic: 'NUMBERS - TAL TILL 1000', board: { lines: [w.toUpperCase().replace(/-/g, ' '), 'SKRIV TALET MED SIFFROR.'] }, say: w, lang: 'en-GB', ans: n, hint: 'Hundred = hundra. Three hundred and twenty = 320. Tryck på Läs upp och lyssna.', done: `${cap(w)} = ${n}.` });
}
const ENKLOCKA = [[7, 30, 'half past seven'], [3, 15, 'quarter past three'], [8, 45, 'quarter to nine'], [10, 0, "ten o'clock"], [2, 30, 'half past two'], [6, 15, 'quarter past six'], [11, 45, 'quarter to twelve'], [5, 0, "five o'clock"], [4, 10, 'ten past four'], [9, 50, 'ten to ten'], [1, 20, 'twenty past one'], [12, 40, 'twenty to one']];
function enKlocka() {
  const [h, m, right] = pick(ENKLOCKA), others = ENKLOCKA.filter((x) => x[2] !== right).map((x) => x[2]);
  return { topic: 'ENGLISH TIME - KLOCKAN', question: 'WHAT TIME IS IT?', visual: { clock: [h, m] }, say: 'What time is it?', lang: 'en-GB', ans: right, opts: textOpts(right, others), hint: 'Half past = halv (men på engelska räknar man från timmen som varit: half past seven = halv åtta). Quarter = kvart, past = över, to = i.', done: `${pad(h)}:${pad(m)} = ${right}.` };
}
const EN4 = {
  verb: [['springa', 'run'], ['hoppa', 'jump'], ['simma', 'swim'], ['läsa', 'read'], ['skriva', 'write'], ['sjunga', 'sing'], ['dansa', 'dance'], ['äta', 'eat'], ['dricka', 'drink'], ['sova', 'sleep'], ['leka', 'play'], ['laga mat', 'cook'], ['titta', 'look'], ['lyssna', 'listen'], ['gå', 'walk']],
  hem: [['kök', 'kitchen'], ['sovrum', 'bedroom'], ['badrum', 'bathroom'], ['vardagsrum', 'living room'], ['trädgård', 'garden'], ['dörr', 'door'], ['fönster', 'window'], ['trappa', 'stairs'], ['säng', 'bed'], ['soffa', 'sofa'], ['kylskåp', 'fridge'], ['golv', 'floor'], ['tak', 'roof']],
  yrken: [['lärare', 'teacher'], ['läkare', 'doctor'], ['polis', 'police officer'], ['brandman', 'firefighter'], ['kock', 'chef'], ['bonde', 'farmer'], ['sjuksköterska', 'nurse'], ['pilot', 'pilot'], ['tandläkare', 'dentist'], ['bagare', 'baker'], ['sångare', 'singer'], ['frisör', 'hairdresser']],
  adj: [['stor', 'big'], ['liten', 'small'], ['glad', 'happy'], ['ledsen', 'sad'], ['snabb', 'fast'], ['långsam', 'slow'], ['varm', 'hot'], ['kall', 'cold'], ['gammal', 'old'], ['ny', 'new'], ['lång', 'tall'], ['trött', 'tired'], ['hungrig', 'hungry'], ['arg', 'angry'], ['rädd', 'scared']],
};
const enOrd = (key, topic) => () => {
  const list = EN4[key], [s, e] = pick(list), toEn = Math.random() < 0.55, others = list.filter((p) => p[0] !== s).map((p) => (toEn ? p[1] : p[0]));
  return toEn
    ? { topic, board: { big: s.toUpperCase(), lines: ['PÅ ENGELSKA?'], after: e.toUpperCase() }, say: s, ans: e, opts: textOpts(e, others), hint: 'Tänk på en sång, ett spel eller en film där ordet finns.', done: `${cap(s)} heter ${e} på engelska.` }
    : { topic, board: { big: e.toUpperCase(), lines: ['VAD BETYDER DET PÅ SVENSKA?'], after: s.toUpperCase() }, say: e, lang: 'en-GB', ans: s, opts: textOpts(s, others), hint: 'Tryck på Läs upp och lyssna på ordet.', done: `${cap(e)} betyder ${s}.` };
};
const FRASER4 = [['Hur mycket kostar den?', 'How much is it?'], ['Kan jag få en glass, tack?', 'Can I have an ice cream, please?'], ['Sväng vänster.', 'Turn left.'], ['Gå rakt fram.', 'Go straight ahead.'], ['Var ligger stationen?', 'Where is the station?'],
  ['Jag förstår inte.', "I don't understand."], ['Kan du säga det igen?', 'Can you say that again?'], ['Jag är hungrig.', 'I am hungry.'], ['Vi ses i morgon!', 'See you tomorrow!'], ['Vad tycker du om?', 'What do you like?'], ['Jag har en bror och en syster.', 'I have a brother and a sister.'], ['Vilken dag är det i dag?', 'What day is it today?']];
function fraser4() {
  const [s, e] = pick(FRASER4), toEn = Math.random() < 0.5, others = FRASER4.filter((p) => p[0] !== s).map((p) => (toEn ? p[1] : p[0]));
  return toEn
    ? { topic: 'PHRASES - FRASER', board: { lines: [s.toUpperCase(), 'HUR SÄGER MAN DET PÅ ENGELSKA?'], after: e.toUpperCase() }, say: s, ans: e, opts: textOpts(e, others), hint: 'Leta efter ord du känner igen.', done: `${s} = ${e}` }
    : { topic: 'PHRASES - FRASER', board: { lines: [e.toUpperCase(), 'VAD BETYDER DET PÅ SVENSKA?'], after: s.toUpperCase() }, say: e, lang: 'en-GB', ans: s, opts: textOpts(s, others), hint: 'Tryck på Läs upp och lyssna. Vilka ord känner du igen?', done: `${e} = ${s}` };
}
const ENLAS = [
  ['TOM HAS A DOG. THE DOG IS BLACK AND WHITE. ITS NAME IS SPOT. SPOT LIKES TO RUN IN THE PARK.', 'Vad heter hunden?', 'Spot', ['Tom', 'Park']],
  ['IT IS SATURDAY. LISA AND HER DAD GO TO THE SHOP. THEY BUY MILK, BREAD AND THREE APPLES.', 'Hur många äpplen köper de?', 'Tre', ['Två', 'Fem']],
  ['MY NAME IS SAM. I AM TEN YEARS OLD. I LIVE IN LONDON WITH MY MUM AND MY SISTER.', 'Var bor Sam?', 'I London', ['I Stockholm', 'I en park']],
  ['IT IS COLD AND SNOWY. ANNA PUTS ON HER HAT, HER GLOVES AND HER BOOTS. THEN SHE GOES OUT TO PLAY.', 'Vilken årstid är det?', 'Vinter', ['Sommar', 'Vår']],
  ['BEN IS HUNGRY. HE OPENS THE FRIDGE. IT IS EMPTY! HE GOES TO THE KITCHEN TABLE AND EATS A BANANA.', 'Vad äter Ben?', 'En banan', ['Ett äpple', 'En smörgås']],
  ['THE BUS IS LATE. MIA LOOKS AT HER WATCH. SCHOOL STARTS AT EIGHT O\'CLOCK. NOW IT IS QUARTER TO EIGHT.', 'När börjar skolan?', 'Klockan åtta', ['Kvart i åtta', 'Klockan nio']],
];
function enLas() {
  const [text, q, right, wrong] = pick(ENLAS);
  return { topic: 'READING - LÄSA PÅ ENGELSKA', board: { lines: [text, q.toUpperCase()], after: right.toUpperCase() }, say: text.toLowerCase(), lang: 'en-GB', ans: right, opts: textOpts(right, wrong), hint: 'Läs en mening i taget. Tryck på Läs upp och lyssna.', done: `${right}.` };
}

// ======================= NO OCH SO =======================
const NORDEN = [['Vad heter Norges huvudstad?', 'Oslo', 'Bergen', 'Helsingfors'], ['Vad heter Finlands huvudstad?', 'Helsingfors', 'Åbo', 'Tallinn'], ['Vad heter Danmarks huvudstad?', 'Köpenhamn', 'Odense', 'Malmö'],
  ['Vad heter Islands huvudstad?', 'Reykjavik', 'Oslo', 'Nuuk'], ['Vilka fem länder räknas till Norden?', 'Sverige, Norge, Danmark, Finland och Island', 'Sverige, Tyskland, Polen, Norge och Ryssland', 'Bara Sverige och Norge'],
  ['Vilket nordiskt land har flest invånare?', 'Sverige', 'Island', 'Norge'], ['Vilket nordiskt land är en ö med vulkaner och gejsrar?', 'Island', 'Danmark', 'Finland'], ['Vilken bro går mellan Sverige och Danmark?', 'Öresundsbron', 'Golden Gate', 'Högakustenbron'],
  ['Vilket hav ligger öster om Sverige?', 'Östersjön', 'Atlanten', 'Medelhavet'], ['Vad kallas folket som länge har bott i norra Norden och fött upp renar?', 'Samer', 'Vikingar', 'Danskar'], ['Vilket språk liknar svenska mest?', 'Norska', 'Finska', 'Engelska']];
const LANDSDEL = [['Vilka är Sveriges tre landsdelar?', 'Götaland, Svealand och Norrland', 'Skåne, Dalarna och Lappland', 'Norr, Mitten och Söder'], ['Vilken landsdel är störst?', 'Norrland', 'Götaland', 'Svealand'],
  ['Vilken landsdel ligger längst söderut?', 'Götaland', 'Norrland', 'Svealand'], ['I vilken landsdel ligger Stockholm?', 'Svealand', 'Götaland', 'Norrland'], ['I vilken landsdel ligger Göteborg?', 'Götaland', 'Svealand', 'Norrland'],
  ['Vilket är Sveriges största landskap?', 'Lappland', 'Skåne', 'Gotland'], ['Vilket landskap är känt för dalahästen?', 'Dalarna', 'Halland', 'Uppland'], ['Hur många landskap har Sverige?', '25', '10', '50'],
  ['Vilket landskap ligger längst norrut?', 'Lappland', 'Skåne', 'Värmland'], ['Vad heter fjällkedjan mellan Sverige och Norge?', 'Skanderna', 'Alperna', 'Anderna'], ['Vilket landskap är en ö mitt i Östersjön?', 'Gotland', 'Värmland', 'Småland']];
const ORGAN = [['Vilket organ renar blodet och gör urin?', 'Njurarna', 'Lungorna', 'Hjärtat'], ['Vad gör levern?', 'Renar blodet från gifter', 'Pumpar blod', 'Hjälper oss att höra'], ['Var tas näringen från maten upp i blodet?', 'I tunntarmen', 'I munnen', 'I lungorna'],
  ['Vad gör saliven i munnen?', 'Börjar bryta ner maten', 'Gör maten kallare', 'Ingenting'], ['Vad kallas den långa vägen maten tar genom kroppen?', 'Matsmältningen', 'Blodomloppet', 'Andningen'], ['Vad transporterar blodet runt i kroppen?', 'Syre och näring', 'Bara vatten', 'Luft'],
  ['Vilka blodkärl går från hjärtat ut i kroppen?', 'Artärer', 'Vener', 'Senor'], ['Vad håller ihop muskler och ben?', 'Senor', 'Hår', 'Naglar'], ['Ungefär hur många ben har en vuxen människa?', '206', '50', '1000'],
  ['Vad skickar nerverna signaler till?', 'Hjärnan', 'Magen', 'Håret'], ['Vad gör lungorna?', 'Tar in syre och släpper ut koldioxid', 'Smälter maten', 'Renar blodet från salt']];
const PLANET = [['Vilken planet ligger närmast solen?', 'Merkurius', 'Venus', 'Mars'], ['Vilken är den största planeten?', 'Jupiter', 'Saturnus', 'Jorden'], ['Vilken planet kallas den röda planeten?', 'Mars', 'Venus', 'Jupiter'],
  ['Vilken planet har stora, tydliga ringar?', 'Saturnus', 'Mars', 'Merkurius'], ['Hur många planeter finns i vårt solsystem?', '8', '9', '12'], ['Vilken planet är nummer tre från solen?', 'Jorden', 'Mars', 'Venus'],
  ['Vilken planet ligger längst bort från solen?', 'Neptunus', 'Uranus', 'Pluto'], ['Vad är en galax?', 'Miljarder stjärnor tillsammans', 'En planet', 'En komet'], ['Vad heter vår galax?', 'Vintergatan', 'Andromeda', 'Solsystemet'],
  ['Varför ser månen olika ut olika nätter?', 'Solen lyser på olika delar av den som vi ser', 'Den krymper', 'Moln täcker den'], ['Vilken planet är varmast?', 'Venus', 'Merkurius', 'Mars'], ['Vem var först att gå på månen?', 'Neil Armstrong', 'Christer Fuglesang', 'Albert Einstein']];
const EL = [['Vad behövs för att en lampa ska lysa i en strömkrets?', 'En sluten krets med batteri', 'Bara en sladd', 'Bara en lampa'], ['Vilket material leder ström bra?', 'Koppar', 'Plast', 'Trä'], ['Vad kallas ett material som inte leder ström?', 'Isolator', 'Ledare', 'Magnet'],
  ['Vad gör en strömbrytare?', 'Öppnar och stänger kretsen', 'Gör strömmen starkare', 'Laddar batteriet'], ['Varför är sladdar klädda i plast?', 'Plasten isolerar så att man inte får ström i sig', 'För att de ska bli fina', 'För att de ska väga mindre'],
  ['Vilken energikälla tar aldrig slut?', 'Solen', 'Olja', 'Kol'], ['Vad gör ett vindkraftverk?', 'Gör el av vind', 'Gör vind av el', 'Kyler luften'], ['Vad ska man aldrig göra med ett eluttag?', 'Sticka in saker i det', 'Sätta i en sladd', 'Titta på det'],
  ['Vad kallas el som kommer från rinnande vatten?', 'Vattenkraft', 'Kärnkraft', 'Solkraft'], ['Vilka poler har en magnet?', 'Nordpol och sydpol', 'Plus och minus', 'Upp och ner'], ['Vad händer om två nordpoler på magneter möts?', 'De stöter bort varandra', 'De dras ihop', 'Ingenting']];
const HISTORIA4 = [['Ungefär när var vikingatiden?', 'År 800-1050', 'På 1900-talet', 'På stenåldern'], ['Vad hette vikingarnas gudar, till exempel Tor och Oden?', 'Asagudar', 'Grekiska gudar', 'Troll'], ['Vad handlade vikingarna med?', 'Pälsar, järn och smycken', 'Mobiler', 'Bilar'],
  ['Vad hette vikingarnas båtar?', 'Långskepp', 'Ångbåtar', 'Kanoter'], ['Vilken religion kom till Sverige efter vikingatiden?', 'Kristendomen', 'Asatron', 'Ingen'], ['Vad byggdes det många av på medeltiden?', 'Kyrkor och borgar', 'Flygplatser', 'Skyskrapor'],
  ['Vem bodde på en borg på medeltiden?', 'Riddare och adelsmän', 'Vikingar', 'Astronauter'], ['Vilken sjukdom dödade många människor på 1300-talet?', 'Digerdöden', 'Förkylning', 'Vattkoppor'], ['Vad var en träl?', 'En person som inte var fri', 'En kung', 'En köpman'],
  ['Vad kallades de som reste runt och sålde varor på medeltiden?', 'Köpmän', 'Riddare', 'Munkar'], ['Var skrev man böcker för hand på medeltiden?', 'I kloster', 'På fabriker', 'I skolan'], ['Vad är Birka?', 'En vikingastad på en ö i Mälaren', 'En borg i Skåne', 'Ett skepp']];
const EKO = [['Vad kallas allt som lever och samspelar på en plats, till exempel en skog?', 'Ett ekosystem', 'En stad', 'Ett väder'], ['Vad står först i en näringskedja?', 'Växter', 'Rovdjur', 'Människor'], ['Vad kallas de som bryter ner döda växter och djur?', 'Nedbrytare', 'Rovdjur', 'Växtätare'],
  ['Vilka är nedbrytare?', 'Maskar, svampar och bakterier', 'Lejon och vargar', 'Fåglar'], ['Vad gör växterna med solljuset?', 'Gör socker och syre', 'Gör ljud', 'Gör sten'], ['Vad kallas det när växterna gör näring av solljus?', 'Fotosyntes', 'Avdunstning', 'Pollinering'],
  ['Vad behöver växterna för fotosyntesen?', 'Ljus, vatten och koldioxid', 'Socker och salt', 'Mörker'], ['Vad betyder allemansrätten?', 'Att alla får vistas i naturen men ska ta hänsyn', 'Att man får ta allt', 'Att naturen är stängd'],
  ['Vad händer om alla rävar försvinner ur skogen?', 'Det blir mycket fler harar och möss', 'Ingenting', 'Alla träd dör direkt'], ['Vilket djur är ett rovdjur?', 'Lodjuret', 'Rådjuret', 'Haren']];
const PENGAR4 = [['Vad kallas pengarna man får för sitt arbete?', 'Lön', 'Skatt', 'Ränta'], ['Vad kallas pengarna man betalar till staten och kommunen?', 'Skatt', 'Lön', 'Fickpengar'], ['Vad betalar skatten till?', 'Skolor, sjukhus och vägar', 'Godis', 'Semester'],
  ['Vad får man när man sparar pengar på banken?', 'Ränta', 'Skatt', 'Böter'], ['Vad är en budget?', 'En plan för hur pengarna ska användas', 'En sorts bank', 'Ett kort'], ['Vad är ett lån?', 'Pengar man får låna och måste betala tillbaka', 'En gåva', 'En lön'],
  ['Vad är bra att göra innan man köper något dyrt?', 'Jämföra priser', 'Köpa direkt', 'Låna av en kompis'], ['Vad kallas det när man byter saker mot saker utan pengar?', 'Byteshandel', 'Försäljning', 'Sparande'], ['Vilken valuta har Sverige?', 'Kronor', 'Euro', 'Dollar']];

// ======================= NIVÅERNA (årskurs 4) =======================
export const LEVELS4 = {
  matte: [
    { name: 'Talen till 10 000', gen: tal10000 }, { name: 'Avrunda', gen: avrunda4 }, { name: 'Huvudräkning med tiotal och hundratal', gen: huvud4 }, { name: 'Gånger med tiotal och hundratal', gen: gangerTiotal },
    { name: 'Tvåsiffrigt gånger ensiffrigt', gen: gangerTva }, { name: 'Division med rest', gen: rest }, { name: 'Division med större tal', gen: divStor }, { name: 'Räkneordning', gen: ordning },
    { name: 'Decimaltal', gen: decimal }, { name: 'Bråk', gen: brak4 }, { name: 'Procent', gen: procent }, { name: 'Omkrets', gen: omkrets },
    { name: 'Area', gen: area }, { name: 'Vinklar och figurer', gen: quiz('VINKLAR OCH FIGURER', VINKEL) }, { name: 'Medelvärde', gen: medel }, { name: 'Negativa tal', gen: minusgrader },
    { name: 'Ekvationer', gen: ekvation }, { name: 'Problemlösning i flera steg', gen: problem4 }, { name: 'Sannolikhet', gen: quiz('SANNOLIKHET', SLUMP4) },
  ],
  klocka: [
    { name: 'Tidens enheter', gen: sekunder }, { name: 'Hur lång tid?', gen: tidSkillnad4 }, { name: 'Tågresan', gen: tag }, { name: 'Kalendern', gen: quiz('KALENDERN', KAL4) },
    { name: 'Ställ klockan: 24 timmar', gen: () => stallKlockan(3, true) }, { name: 'Klockan på urtavlan', gen: () => klocka(3) },
  ],
  svenska: [
    { name: 'Synonymer', gen: synonym4 }, { name: 'Ordklasser', gen: ordklass4 }, { name: 'Verbens tempus', gen: tempus }, { name: 'Adjektivets böjning', gen: adjektiv },
    { name: 'Särskrivning', gen: sarskrivning }, { name: 'Skiljetecken', gen: skiljetecken }, { name: 'Uttryck och ordspråk', gen: ordsprak }, { name: 'Skriv ordet', gen: diktamen(ORD4) },
    { name: 'Läsa mellan raderna', gen: las4 }, readLevel('Läsa längre texter', TEXTER4),
  ],
  engelska: [
    { name: 'Tal till 1000', gen: enTal }, { name: 'Klockan på engelska', gen: enKlocka }, { name: 'Verb', gen: enOrd('verb', 'VERBS - VERB') }, { name: 'Hemma', gen: enOrd('hem', 'AT HOME - HEMMA') },
    { name: 'Yrken', gen: enOrd('yrken', 'JOBS - YRKEN') }, { name: 'Adjektiv', gen: enOrd('adj', 'ADJECTIVES - ADJEKTIV') }, { name: 'Fraser', gen: fraser4 }, { name: 'Läsa på engelska', gen: enLas },
  ],
  no: [
    { name: 'Norden', gen: quiz('NORDEN', NORDEN) }, { name: 'Sveriges landsdelar och landskap', gen: quiz('SVERIGES LANDSDELAR', LANDSDEL) }, { name: 'Kroppens organ', gen: quiz('KROPPENS ORGAN', ORGAN) },
    { name: 'Rymden och planeterna', gen: quiz('RYMDEN OCH PLANETERNA', PLANET) }, { name: 'El och energi', gen: quiz('EL OCH ENERGI', EL) }, { name: 'Vikingatiden och medeltiden', gen: quiz('VIKINGATIDEN OCH MEDELTIDEN', HISTORIA4) },
    { name: 'Ekosystem', gen: quiz('EKOSYSTEM', EKO) }, { name: 'Pengar och samhälle', gen: quiz('PENGAR OCH SAMHÄLLE', PENGAR4) },
  ],
};
