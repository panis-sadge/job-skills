// Checks a skill match against the person's own words. Used by the Claude skill and the web page.
// Anything without real support is removed or turned into a question.
// Command line: node check.mjs experience.txt match.json [notes.json]

const norm = s => String(s ?? '').normalize('NFKC').toLowerCase()
  .replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2010-\u2015]/g, '-')
  .replace(/[*_`\u2022]/g, ' ').replace(/\s+/g, ' ').trim();
const list = v => Array.isArray(v) ? v : v == null || v === '' ? [] : [v];
const isWord = c => !!c && /[\p{L}\p{N}]/u.test(c);

// True when the words appear in the text as whole words.
export function found(quote, text) {
  const q = norm(quote).replace(/^["'.\s-]+|["'.,;\s]+$/g, ''), t = norm(text);
  if (q.length < 2 && !/^[cr]$/.test(q)) return false;
  for (let i = t.indexOf(q); q && i >= 0; i = t.indexOf(q, i + 1)) {
    if (!(isWord(q[0]) && isWord(t[i - 1])) && !(isWord(q.at(-1)) && isWord(t[i + q.length]))) return true;
  }
  return false;
}

const numbers = s => (norm(s).match(/\d[\d,]*(?:\.\d+)?/g) || []).map(n => n.replace(/,/g, ''));
const key = s => norm(s).replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim();
// These need to be stated by the person. They can never be a "close" match.
export const STRICT = ['tool', 'license', 'degree', 'years', 'level', 'management'];

// The part of a web address that shows who runs the site, so two pages of one site count once.
const site = u => {
  const p = (String(u ?? '').match(/^https?:\/\/([^/:?#]+)/i)?.[1] || '').toLowerCase().split('.');
  return p.slice(p.length > 2 && p.at(-1).length === 2 && p.at(-2).length <= 3 ? -3 : -2).join('.');
};

// Finds a step that a field note proves is always part of the work: two different sites, one of them authoritative.
export function alwaysStep(notes, noteId, stepId) {
  const n = list(notes).find(x => x && x.id === noteId), s = list(n?.steps).find(x => x && x.id === stepId);
  if (!noteId || !stepId || !s || s.frequency !== 'always') return null;
  const src = list(n.sources).filter(x => list(s.sources).includes(x.id) && site(x.url));
  const ok = new Set(src.map(x => site(x.url))).size >= 2 && src.some(x => ['maker', 'official', 'trade'].includes(x.type));
  return ok ? s : null;
}

// A tool counts as named with or without its maker's name, such as Microsoft Excel and Excel.
const named = (tool, text) => found(tool, text) || found(String(tool).replace(/^(microsoft|ms|adobe|atlassian)\s+/i, ''), text);

export function checkSkills(experience, skills) {
  const removed = [], kept = [], seen = new Set();
  for (const s of list(skills)) {
    if (!s || !s.name || seen.has(key(s.name))) continue;
    const evidence = list(s.evidence).filter(q => found(q, experience));
    if (!evidence.length) { removed.push({ item: String(s.name), why: 'No matching words in the experience' }); continue; }
    if (s.type === 'tool' && !named(s.name, experience)) {
      removed.push({ item: String(s.name), why: 'The experience does not name this tool' }); continue;
    }
    seen.add(key(s.name));
    kept.push({ ...s, name: String(s.name), evidence });
  }
  return { skills: kept, removed };
}

export function estimate(reqs, field) {
  const must = reqs.filter(r => r.priority === 'must');
  if (!must.length) return { label: 'Not enough detail', share: null, met: 0, of: 0 };
  const pts = must.map(r => r[field]);
  const share = pts.reduce((a, b) => a + b, 0) / must.length;
  let label = share >= .8 ? 'Strong' : share >= .6 ? 'Good' : share >= .35 ? 'Partial' : 'Limited';
  if (label === 'Strong' && pts.includes(0)) label = 'Good';
  return { label, share: Math.round(share * 100), met: pts.filter(p => p === 1).length, of: must.length };
}

export function checkMatch(experience, match, notes = []) {
  const removed = [], m = match || {};
  const reqs = list(m.requirements).filter(r => r && r.name).map(r0 => {
    const r = { ...r0, name: String(r0.name), priority: r0.priority === 'must' ? 'must' : 'preferred' };
    r.match = ['direct', 'implied', 'close', 'ask'].includes(r.match) ? r.match : 'none';
    r.shown_before = ['clear', 'partly'].includes(r.shown_before) ? r.shown_before : 'no';
    r.evidence = list(r.evidence).filter(q => found(q, experience));
    const used = ['direct', 'implied', 'close'].includes(r.match);
    if (used && !r.evidence.length) {
      removed.push({ item: r.name, why: 'No matching words in the experience' });
      r.match = 'none';
    } else if (used && r.kind === 'tool' && !list(r.tools?.length ? r.tools : r.name).some(t => named(t, experience))) {
      removed.push({ item: r.name, why: 'The experience does not name this tool' });
      r.match = 'ask';
    } else if (r.match === 'implied' && !STRICT.includes(r.kind) && !alwaysStep(notes, r.note, r.step)) {
      removed.push({ item: r.name, why: 'No field note proves this is always part of the work' });
      r.match = 'ask';
    } else if (['close', 'implied'].includes(r.match) && STRICT.includes(r.kind)) {
      removed.push({ item: r.name, why: 'This has to be confirmed, not inferred' });
      r.match = 'ask';
    }
    if (r.match === 'ask' && !r.question) r.question = `Have you done work that used ${r.name}? If so, what did you do?`;
    if (r.match === 'none' || r.match === 'ask') r.shown_before = 'no';
    return r;
  });

  const byName = new Map(reqs.map(r => [key(r.name), r]));
  const lines = [];
  for (const l of list(m.lines)) {
    if (!l || !l.text) continue;
    const drop = why => removed.push({ item: String(l.text), why });
    const r = byName.get(key(l.requirement));
    if (!r) { drop('Not linked to a requirement in the job'); continue; }
    if (r.match === 'ask' || r.match === 'none') { drop(`"${r.name}" is not supported yet`); continue; }
    if (['close', 'implied'].includes(r.match) && r.shown_before === 'clear') { drop('The resume already shows this'); continue; }
    const evidence = list(l.evidence).filter(q => found(q, experience));
    if (!evidence.length) { drop('No matching words in the experience'); continue; }
    const have = new Set(numbers(evidence.join(' ')));
    const extra = numbers(l.text).filter(n => !have.has(n));
    if (extra.length) { drop(`Number not in the evidence: ${extra.join(', ')}`); continue; }
    lines.push({ ...l, text: String(l.text), requirement: r.name, evidence });
  }

  const lined = new Set(lines.map(l => key(l.requirement)));
  for (const r of reqs) {
    r.before = { clear: 1, partly: .5, no: 0 }[r.shown_before];
    r.added = lined.has(key(r.name));
    const top = r.match === 'direct' ? 1 : .5;
    r.after = r.added ? Math.max(r.before, top) : r.before;
  }

  const skills_list = [], seen = new Set();
  for (const s of list(m.skills_list)) {
    const name = typeof s === 'string' ? s : s?.name;
    if (!name || seen.has(key(name))) continue;
    const r = byName.get(key(typeof s === 'string' ? s : s.requirement || s.name));
    // A close or implied match is described in a work line, never listed as if it were the same skill.
    const ok = r && r.match === 'direct' && (r.added || r.shown_before === 'clear');
    if (ok && (r.kind !== 'tool' || named(name, experience))) { seen.add(key(name)); skills_list.push(String(name)); }
    else removed.push({ item: String(name), why: 'Not shown in a work line, or not a direct match' });
  }

  return {
    ...m, requirements: reqs, lines, skills_list, removed,
    questions: reqs.filter(r => r.match === 'ask').map(r => ({ requirement: r.name, question: String(r.question) })),
    before: estimate(reqs, 'before'), after: estimate(reqs, 'after'),
  };
}

if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('check.mjs')) {
  const { readFileSync } = await import('node:fs');
  const [, , expFile, matchFile, noteFile] = process.argv;
  if (!expFile || !matchFile) { console.error('Usage: node check.mjs experience.txt match.json [notes.json]'); process.exit(2); }
  const exp = readFileSync(expFile, 'utf8'), data = JSON.parse(readFileSync(matchFile, 'utf8'));
  const notes = noteFile ? list(JSON.parse(readFileSync(noteFile, 'utf8'))) : [];
  const s = checkSkills(exp, data.skills);
  const out = data.requirements ? checkMatch(exp, data, notes) : { removed: [] };
  console.log(JSON.stringify({ ...out, skills: s.skills, removed: [...s.removed, ...out.removed] }, null, 2));
}
