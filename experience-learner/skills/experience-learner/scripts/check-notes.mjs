// Checks field notes and an experience map. Anything without real support is removed.
// Command line: node check-notes.mjs notes.json [map.json experience.txt] [always|confirm]
import { found, alwaysStep, STRICT } from './check.mjs';

const list = v => Array.isArray(v) ? v : v == null || v === '' ? [] : [v];
const numbers = s => (String(s ?? '').match(/\d[\d,]*(?:\.\d+)?/g) || []).map(n => n.replace(/,/g, ''));
const CONTACT = /[\w.+-]+@[\w-]+\.\w{2,}|\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b|linkedin\.com\/in\//i;

export function checkNote(n) {
  const problems = [];
  if (!n?.id || !n.title || !n.summary) problems.push('Needs an id, title and summary');
  const sources = list(n?.sources), ids = new Set(sources.map(s => s?.id));
  if (!sources.length) problems.push('Has no sources');
  for (const s of sources) if (!/^https?:\/\/[^\s]+\.[^\s]+/.test(s?.url || '')) problems.push(`Source ${s?.id} has no link`);
  for (const s of list(n?.steps)) {
    if (!['always', 'usually', 'sometimes'].includes(s.frequency)) problems.push(`Step ${s.id} has no frequency`);
    if (!s.part_of || !s.why) problems.push(`Step ${s.id} needs the work it belongs to and a reason`);
    if (!list(s.sources).length || list(s.sources).some(x => !ids.has(x))) problems.push(`Step ${s.id} names a missing source`);
    if (s.frequency === 'always' && !alwaysStep([n], n.id, s.id)) problems.push(`Step ${s.id} is not proven to be always done`);
  }
  if (list(n?.interview).filter(q => q?.question && q.answer).length < 3) problems.push('Needs three answered interview questions');
  const { sources: _, ...text } = n || {};
  if (CONTACT.test(JSON.stringify(text))) problems.push('Contains contact details');
  return problems;
}

export function checkMap(map, experience, notes, inference = 'always') {
  const removed = [], entries = [], drop = (item, why) => removed.push({ item: String(item), why });
  const step = x => list(notes).find(n => n.id === x.note)?.steps?.find(s => s.id === x.step);
  for (const e of list(map?.entries)) {
    if (!found(e?.line, experience)) { drop(e?.line, 'Not in the experience'); continue; }
    const have = new Set(numbers(e.line)), implied = [], confirm = [];
    for (const i of list(e.implied)) {
      if (!i.kind || STRICT.includes(i.kind)) { drop(i.skill, 'This has to be confirmed, not inferred'); continue; }
      if (numbers(i.say).some(x => !have.has(x))) { drop(i.skill, 'Number not in the experience'); continue; }
      if (!alwaysStep(notes, i.note, i.step)) { drop(i.skill, 'No proven step in the notes'); continue; }
      if (inference === 'confirm') confirm.push({ skill: i.skill, note: i.note, step: i.step, question: `Did your work include this: ${i.skill}?` });
      else implied.push(i);
    }
    for (const c of list(e.confirm)) step(c) && c.question ? confirm.push(c) : drop(c.skill, 'No matching step, or no question');
    entries.push({ ...e, implied, confirm });
  }
  return { ...map, entries, removed };
}

if (process.argv?.[1]?.endsWith('check-notes.mjs')) {
  const { readFileSync } = await import('node:fs');
  const [, , noteFile, mapFile, expFile, inference] = process.argv;
  if (!noteFile || (mapFile && !expFile)) { console.error('Usage: node check-notes.mjs notes.json [map.json experience.txt] [always|confirm]'); process.exit(2); }
  const notes = list(JSON.parse(readFileSync(noteFile, 'utf8')));
  const problems = Object.fromEntries(notes.map(n => [n.id, checkNote(n)]).filter(([, p]) => p.length));
  const good = notes.filter(n => !problems[n.id]);
  const map = mapFile ? checkMap(JSON.parse(readFileSync(mapFile, 'utf8')), readFileSync(expFile, 'utf8'), good, inference) : undefined;
  console.log(JSON.stringify({ notes_ok: good.map(n => n.id), problems, map }, null, 2));
  if (Object.keys(problems).length || map?.removed.length) process.exitCode = 1;
}
