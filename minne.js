// 📊 Minnet (rapporten 17 dec s1 + s3): lektionerna och felen sparas bara på enheten (localStorage), inget skickas.
// s1 Föräldrarapporten läser lektionerna och fellistan för de senaste sju dagarna.
// s3 Fröken minns det du gjort fel: en uppgift man svarat fel på kommer tillbaka nästa lektion och dagen efter,
//    tills man klarat den på första försöket två gånger (en gång en senare lektion, en gång en annan dag).
const KEY = 'pixelskolan_logg';
let L = null;
const las = () => {
  if (L) return L;
  try { L = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { L = null; }
  if (!L || typeof L !== 'object') L = {};
  for (const k of ['lek', 'felLogg', 'rep']) if (!Array.isArray(L[k])) L[k] = [];
  return L;
};
const spara = () => { try { localStorage.setItem(KEY, JSON.stringify(las())); } catch { /* lagring avstängd */ } };
export const nollstallMinne = () => { L = { lek: [], felLogg: [], rep: [] }; spara(); };
export const dag = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const imorgon = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };
const DAGAR = 864e5;

// ---------- loggen ----------
export function loggaLektion(e) {
  const S = las(); S.lek.push({ d: dag(), t: Date.now(), ...e });
  const gräns = Date.now() - 70 * DAGAR; S.lek = S.lek.filter((x) => x.t >= gräns).slice(-500); spara();
}
// en uppgift som visas på tavlan, kort (för rapporten och för att känna igen samma uppgift)
export function visaUppgift(q) {
  const b = q.board || {};
  const tavla = b.big && /^=/.test(b.big) ? [...(b.lines || []), b.big] : [b.big, ...(b.lines || [])];
  const s = q.prompt || q.question || q.look || tavla.filter(Boolean).join(' ') || q.say || q.topic || '';
  return String(s).replace(/\s+/g, ' ').trim().slice(0, 70);
}
// bara uppgifter som går att spara som data kan komma tillbaka (läsförståelsen hör till en text och tas inte)
const sparbar = (q) => { try { const c = JSON.parse(JSON.stringify(q)); return Object.keys(q).every((k) => typeof q[k] !== 'function') ? c : null; } catch { return null; } };

export function loggaFel({ tab, grade, q, svar }) {
  const S = las(), visa = visaUppgift(q); if (!visa) return;
  S.felLogg.push({ d: dag(), t: Date.now(), tab, visa, svar }); S.felLogg = S.felLogg.slice(-400);
  if (!q.read) {
    const k = `${grade}|${tab}|${visa}|${q.ans}`, e = S.rep.find((x) => x.k === k);
    if (e) { e.ok = 0; e.due = Date.now(); e.n++; e.tf = Date.now(); }
    else { const c = sparbar(q); if (c) { S.rep.push({ k, tab, grade, q: c, n: 1, ok: 0, due: Date.now(), t: Date.now(), tf: Date.now() }); S.rep = S.rep.slice(-30); } }
  }
  spara();
}
// rätt på första försöket: en repetition räknas (två gånger, olika dagar, sedan sitter den)
export function loggaRatt({ tab, grade, q }) {
  const S = las(), k = `${grade}|${tab}|${visaUppgift(q)}|${q.ans}`, e = S.rep.find((x) => x.k === k); if (!e) return false;
  e.ok++;
  if (e.ok >= 2 && dag(e.okDag || 0) !== dag()) S.rep = S.rep.filter((x) => x !== e);
  else { e.okDag = Date.now(); e.ok = Math.min(e.ok, 1); e.due = imorgon(); }
  spara(); return true;
}
// en uppgift att repetera i det här ämnet (inte en som redan kommit i lektionen, och inte en som blev fel i den här lektionen)
export function repetition({ tab, grade, sedda, sedan = 0 }) {
  const nu = Date.now(), e = las().rep.find((x) => x.tab === tab && x.grade === grade && x.due <= nu && !sedda.has(x.k) && (x.tf || x.t) < sedan);
  if (!e) return null;
  sedda.add(e.k);
  return { ...JSON.parse(JSON.stringify(e.q)), rep: true };
}
export const antalRepetitioner = () => las().rep.length;

// ---------- föräldrarapporten ----------
export function veckan() {
  const S = las(), fran = Date.now() - 7 * DAGAR;
  const lek = S.lek.filter((x) => x.t >= fran), fel = S.felLogg.filter((x) => x.t >= fran);
  const perDag = [];
  for (let i = 6; i >= 0; i--) { const d = dag(Date.now() - i * DAGAR); perDag.push({ d, n: lek.filter((x) => x.d === d).length }); }
  const amnen = {};
  for (const x of lek) { const a = (amnen[x.tab] ||= { n: 0, stj: 0, nivaer: {} }); a.n++; a.stj += x.stj | 0; a.nivaer[x.niva] = { namn: x.nivaNamn, stj: Math.max(a.nivaer[x.niva]?.stj | 0, x.stj | 0) }; }
  const felMap = new Map();
  for (const f of fel) { const k = f.tab + '|' + f.visa; const e = felMap.get(k) || { ...f, n: 0 }; e.n++; felMap.set(k, e); }
  const oftast = [...felMap.values()].sort((a, b) => b.n - a.n || b.t - a.t).slice(0, 6);
  return { lektioner: lek.length, stjarnor: lek.reduce((a, x) => a + (x.stj | 0), 0), minuter: Math.ceil(lek.reduce((a, x) => a + (x.ms | 0), 0) / 60000), perDag, amnen, oftast, kvar: S.rep.length };
}
