// Checks product notes, comparisons and one person's transfer map. Anything without real support is removed.
// Command line: node check-transfers.mjs library.json [map.json experience.txt] [always|confirm]
import { found, judgeTransfer, transferOf, numbers, CONTACT } from './check.mjs';

const list = v => Array.isArray(v) ? v : v == null || v === '' ? [] : [v];
const NOT_USED = /(?:\bnot\b|\bnever\b|n['\u2019]t\b)[^.]{0,30}\b(?:used|worked)\b/i;

export function checkLibrary(library) {
  const problems = [], add = (item, why) => problems.push({ item: String(item), why }), ids = new Set();
  for (const p of list(library?.products)) {
    const sources = list(p?.sources), known = new Set(sources.map(s => s?.id));
    if (!p?.id || !p.name || !p.maker || !p.field) add(p?.id || p?.name, 'Needs an id, name, maker and field');
    if (ids.has(p?.id)) add(p.id, 'Listed twice');
    ids.add(p?.id);
    for (const s of sources) if (!/^https?:\/\/[^\s]+\.[^\s]+/.test(s?.url || '')) add(p.id, `Source ${s?.id} has no link`);
    if (!list(p?.tasks).length) add(p?.id, 'Has no tasks');
    for (const t of list(p?.tasks)) {
      if (!t.name || !t.side || !list(t.steps).length) add(p.id, `Task ${t.id} needs a name, a side and steps`);
      if (!list(t.sources).length || list(t.sources).some(x => !known.has(x))) add(p.id, `Task ${t.id} names a missing source`);
    }
    const { sources: _, ...text } = p || {};
    if (CONTACT.test(JSON.stringify(text))) add(p.id, 'Contains contact details');
  }
  for (const c of list(library?.comparisons)) {
    const t = transferOf(library, c?.id);
    if (!t) { add(c?.id, 'Needs an id'); continue; }
    // A "different" verdict may point out two sides, so it does not need the rest.
    for (const why of t.problems) if (c.verdict !== 'different' || !/sides|documentation/.test(why)) add(c.id, why);
    if ([...t.used_names, ...t.target_names].some(n => found(n, c.skill))) add(c.id, 'The shared skill names a product');
  }
  return problems;
}

export function checkTransferMap(map, experience, library, inference = 'always') {
  const usable = [], confirm = [], removed = [], drop = (e, why) => removed.push({ item: String(e?.say || e?.transfer), why });
  for (const e of list(map?.entries)) {
    const lines = list(e?.lines);
    if (!lines.length || lines.some(l => !found(l, experience))) { drop(e, 'Not in the experience'); continue; }
    const { t, match, why } = judgeTransfer(library, e.transfer, e.side, lines, map.blocked);
    if (match === 'none' || !t) { drop(e, why); continue; }
    const ask = () => confirm.push({ job: e.job, transfer: e.transfer, skill: t.skill, why: why || 'The person confirms every transfer',
      question: e.question || `Did your work in ${t.used_names[0]} include this: ${t.skill}?` });
    if (match === 'ask') { ask(); continue; }
    const named = t.target_names.find(n => found(n, e.say)), have = new Set(numbers(lines.join(' ')));
    if (!e.say) { drop(e, 'Has no resume wording'); continue; }
    if (named) { drop(e, `Names ${named}, which the person has not used`); continue; }
    if (numbers(e.say).some(n => !have.has(n))) { drop(e, 'Number not in the experience'); continue; }
    if (inference === 'confirm') { ask(); continue; }
    const kept = { ...e, skill: t.skill, used: t.used_names[0], not_used: t.target_names[0], differs: t.differs };
    if (e.letter && !(NOT_USED.test(e.letter) && t.used_names.some(n => found(n, e.letter)))) {
      removed.push({ item: String(e.letter), why: 'A letter must name the product they used and say they have not used the other' });
      delete kept.letter;
    }
    usable.push(kept);
  }
  return { usable, confirm, removed, not_checked: list(map?.not_checked) };
}

if (process.argv?.[1]?.endsWith('check-transfers.mjs')) {
  const { readFileSync } = await import('node:fs');
  const [, , libFile, mapFile, expFile, inference] = process.argv;
  if (!libFile || (mapFile && !expFile)) { console.error('Usage: node check-transfers.mjs library.json [map.json experience.txt] [always|confirm]'); process.exit(2); }
  const library = JSON.parse(readFileSync(libFile, 'utf8')), problems = checkLibrary(library);
  const map = mapFile ? checkTransferMap(JSON.parse(readFileSync(mapFile, 'utf8')), readFileSync(expFile, 'utf8'), library, inference) : undefined;
  console.log(JSON.stringify({ comparisons: list(library.comparisons).length, problems, map }, null, 2));
  if (problems.length || map?.removed.length) process.exitCode = 1;
}
