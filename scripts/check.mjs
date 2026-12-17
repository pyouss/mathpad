// Renders sample documents with the app's own render() and the vendored
// KaTeX/marked, and checks numbering, references and math extraction.
// Run: node scripts/check.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = new URL('../public/', import.meta.url);
globalThis.katex = require(fileURLToPath(new URL('vendor/katex/katex.min.js', root)));
globalThis.marked = require(fileURLToPath(new URL('vendor/marked.min.js', root))).marked;

const js = readFileSync(new URL('js/app.js', root), 'utf8');
const pick = (a, b) => {
  const i = js.indexOf(a), j = js.indexOf(b);
  if (i < 0 || j < 0) throw new Error(`app.js changed: cannot find "${a}" or "${b}"`);
  return js.slice(i, j);
};
let src = pick('const esc=', '/* ---------- macros') + pick('const MAC=', 'const MEX') +
  pick('const cache', 'let raf') + pick('const SAMPLE=', 'function titleOf') +
  'const TOMB_DAYS=90;' + pick('function mergeDrafts', 'function applyMerged');
src = src.replace(/\b(?:const|let) (esc|MAC|cache|MRE|SAMPLE|THM|UPRIGHT|ENVS|LRE|LABELS)=/g, 'globalThis.$1=')
  .replace(/function (tex|render|rows|numberEq|mergeDrafts)\(/g, 'globalThis.$1=function(');
const warn = { textContent: '' };
globalThis.$ = () => warn;
globalThis.ed = { value: '' };
globalThis.pv = {};
(0, eval)(src);

function run(text) {
  ed.value = text; render();
  const h = pv.innerHTML;
  return {
    h,
    errors: (h.match(/katex-error/g) || []).length,
    leftover: h.match(/Q[A-Z]+\d+Z/g) || [],
    tex: [...h.matchAll(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g)].map(m => m[1].replace(/\s+/g, ' ').trim()),
    refs: [...h.matchAll(/class="ref[^"]*"[^>]*>([^<]*)</g)].map(m => m[1]),
    heads: [...h.matchAll(/class="(?:th|secn)"[^>]*>([^<]*)</g)].map(m => m[1].trim()),
    warn: warn.textContent,
  };
}

let failed = 0;
const eq = (name, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`}`);
};

// 1. The welcome sample renders cleanly.
const s = run(SAMPLE);
eq('sample: no KaTeX errors', s.errors, 0);
eq('sample: no placeholders left', s.leftover, []);
eq('sample: references', s.refs, ['(1)', 'Theorem 1', 'Section 2']);

// 2. Numbering rules and references.
const r = run(String.raw`## Intro \label{sec:i}
### Sub \label{sec:s}
\begin{align}
a &= b \label{e:a}\\
c &= d \nonumber\\
e &= f
\end{align}
\begin{equation}x=1\end{equation}
\begin{equation*}y=2 \label{e:y}\end{equation*}
$$z \tag{*}\label{e:star}$$
$$w$$
\[ v \label{e:v} \]
\begin{lemma}\label{l:1} body with $\eqref{e:a}$ inline \end{lemma}
\begin{definition}[Thing] def \end{definition}
Refs: \ref{e:a}, \eqref{e:y}, \eqref{e:star}, \autoref{l:1}, \ref{sec:s}, \eqref{nope}, \cref{e:v}
Code ` + '`\\ref{e:a}`' + String.raw` untouched.
\begin{alignat}{2} a&=b & c&=d \end{alignat}`);
eq('refs: no KaTeX errors', r.errors, 0);
eq('refs: text references', r.refs, ['1', '(4)', '(*)', 'Lemma 1', '1.1', '??', 'Equation (5)']);
eq('refs: headings and theorem heads', r.heads, ['1', '1.1', 'Lemma 1.', 'Definition 2 (Thing).']);
eq('refs: align numbers rows, skips \\nonumber', r.tex[0], String.raw`\begin{align*} a &amp;= b \tag{1}\\ c &amp;= d \\ e &amp;= f \tag{2}\end{align*}`);
eq('refs: unlabelled $$ stays unnumbered', r.tex[4], 'w');
eq('refs: reference inside math', r.tex[6], String.raw`\text{(1)}`);
eq('refs: code left alone', r.h.includes('<code>\\ref{e:a}</code>'), true);

// 3. Dollar amounts and duplicate labels.
const d = run('Price $5 and $6, ok.\n$$a\\label{x}$$\n$$b\\label{x}$$');
eq('dollars: plain prices are not math', d.h.includes('Price $5 and $6'), true);
eq('duplicate label warning', d.warn, 'Duplicate label: x');

// 4. Gist sync merge rules.
const N = (text, updated, extra = {}) => ({ text, updated, ...extra });
const t0 = Date.now();
let m = mergeDrafts({ notes: { a: N('old', t0) }, deleted: {} }, { a: N('new', t0 + 5) }, {}, { a: t0 });
eq('sync: newest edit wins', m.merged.notes.a.text, 'new');
m = mergeDrafts({ notes: { a: N('x', t0) }, deleted: {} }, {}, { a: t0 + 1 }, {});
eq('sync: local deletion removes the draft', [Object.keys(m.merged.notes), Object.keys(m.merged.deleted)], [[], ['a']]);
m = mergeDrafts({ notes: { a: N('edited later', t0 + 9) }, deleted: {} }, {}, { a: t0 + 1 }, {});
eq('sync: edit after deletion brings the draft back', [m.merged.notes.a?.text, Object.keys(m.merged.deleted)], ['edited later', []]);
m = mergeDrafts({ notes: { a: N('phone', t0 + 4) }, deleted: {} }, { a: N('laptop', t0 + 3) }, {}, { a: t0 });
const copies = Object.values(m.merged.notes).filter(n => n.conflict).map(n => n.text);
eq('sync: edits on two devices keep both', [m.conflicts, m.merged.notes.a.text, copies], [1, 'phone', ['laptop']]);
m = mergeDrafts({ notes: { c: N('same', t0, { conflict: 1 }) }, deleted: {} }, { c: N('same', t0, { conflict: 1 }) }, {}, { c: t0 });
eq('sync: conflict-copy flag survives a plain sync', m.merged.notes.c.conflict, 1);
m = mergeDrafts({ notes: {}, deleted: { z: t0 - 100 * 864e5 } }, {}, {}, {});
eq('sync: tombstones older than 90 days are dropped', m.merged.deleted, {});

if (failed) { console.error(`\n${failed} check(s) failed`); process.exit(1); }
console.log('\nall checks passed');
