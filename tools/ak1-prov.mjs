// Prov för årskurs 1 (uppgifter1.js, rapporten s8): varje nivå körs 400 gånger. Kollar att svaret går att ge (tal för sifferknapparna,
// rätt svar bland alternativen, klockslag), att inga «undefined»/«NaN» syns och att tavlans krita har alla tecken.
//   node tools/ak1-prov.mjs
import { LEVELS1 } from '../uppgifter1.js';
import { setContext } from '../uppgifter.js';

setContext(() => ({ me: 'Mira', kids: ['Alva', 'Noah', 'Selma', 'Elias', 'Wilma', 'Leo', 'Saga'], teacher: 'Fröken Maja' }));
const KRITA = /^[0-9A-ZÉÅÄÖ \-!.:?+/%',=×·_−<>]*$/;
let fel = 0, n = 0;
const sedda = new Set();
const bad = (lv, msg, q) => { fel++; const k = lv + msg; if (sedda.has(k)) return; sedda.add(k); console.log(`✗ ${lv}: ${msg}`, JSON.stringify(q).slice(0, 300)); };
for (const [tab, L] of Object.entries(LEVELS1)) {
  L.forEach((lv, i) => {
    const id = `${tab} ${i + 1} ${lv.name}`;
    for (let k = 0; k < 400; k++) {
      let q; try { q = lv.gen(); } catch (e) { bad(id, 'kraschar: ' + e.message, {}); break; }
      n++;
      const all = JSON.stringify(q);
      if (/undefined|NaN|\[object/.test(all)) bad(id, 'undefined/NaN', q);
      for (const f of ['topic', 'say', 'hint', 'done']) if (typeof q[f] !== 'string' || !q[f]) bad(id, `saknar ${f}`, q);
      const mode = q.input || (typeof q.ans === 'number' ? 'num' : null);
      if (mode === 'num' && !(Number.isInteger(q.ans) && q.ans >= 0 && q.ans < 100000)) bad(id, 'talsvar går inte att skriva', q);
      if (mode === 'time' && !(Array.isArray(q.accept) && q.accept.every(Number.isFinite))) bad(id, 'klockslag utan accept', q);
      if (!mode) {
        if (!Array.isArray(q.opts) || q.opts.length < 2) bad(id, 'för få alternativ', q);
        else {
          if (!q.opts.some((o) => o.value === q.ans)) bad(id, 'rätt svar saknas bland alternativen', q);
          if (new Set(q.opts.map((o) => o.value)).size !== q.opts.length) bad(id, 'dubbla alternativ', q);
        }
      }
      const krita = [q.topic, q.prompt, q.question, q.board?.big, ...(q.board?.lines || []), q.board?.after].filter(Boolean).map((s) => String(s).toUpperCase());
      for (const s of krita) if (!KRITA.test(s)) { bad(id, `tecken kritan saknar: «${[...s].filter((c) => !KRITA.test(c)).join('')}»`, s); break; }
    }
  });
}
const antal = Object.values(LEVELS1).reduce((a, L) => a + L.length, 0);
console.log(`${antal} nivåer, ${n} uppgifter, ${fel} fel`);
process.exit(fel ? 1 : 0);
