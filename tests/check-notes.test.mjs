import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkNote, checkMap } from '../experience-learner/skills/experience-learner/scripts/check-notes.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const NOTES = JSON.parse(read('examples/field-notes.json')), copy = x => structuredClone(x);
const EXP = JSON.parse(read('examples/warehouse.json')).experience, MAP = JSON.parse(read('examples/warehouse-map.json'));
const bad = change => { const n = copy(NOTES[1]); change(n); return checkNote(n).join('; '); };
const mapped = (change, notes = NOTES, mode) => { const m = copy(MAP); change(m.entries[0]); return checkMap(m, EXP, notes, mode); };

for (const n of NOTES) test(`the ${n.id} note passes`, () => assert.deepEqual(checkNote(n), []));
for (const name of ['nurse', 'warehouse']) test(`the ${name} map holds up`, () => {
  const r = checkMap(JSON.parse(read(`examples/${name}-map.json`)), JSON.parse(read(`examples/${name}.json`)).experience, NOTES);
  assert.deepEqual(r.removed, []); assert.equal(r.entries[0].implied.length, 1);
});
test('a note without sources, links or a named source is refused', () => {
  assert.match(bad(n => { n.sources = []; }), /no sources/);
  assert.match(bad(n => { n.sources[0].url = ''; }), /no link/);
  assert.match(bad(n => { n.steps[1].sources = ['s9']; }), /missing source/);
});
test('an always step needs two different sites, one of them authoritative', () => {
  const always = /not proven/;
  assert.match(bad(n => { n.steps[0].sources = ['s1']; }), always);
  assert.match(bad(n => { n.sources[1].url = 'https://support.microsoft.com/other'; }), always);
  assert.match(bad(n => { n.sources.forEach(s => { s.type = 'other'; }); }), always);
});
test('contact details and missing interview answers are refused', () => {
  assert.match(bad(n => { n.summary += ' Ask sam@example.com'; }), /contact details/);
  assert.match(bad(n => { n.summary += ' Call 555-010-2233'; }), /contact details/);
  assert.match(bad(n => { n.interview[0].answer = ''; }), /interview/);
});
test('a map line that is not in the experience is dropped', () => {
  assert.equal(mapped(e => { e.line = 'Ran the whole warehouse'; }).entries.length, 0);
});
test('only proven always steps can be implied', () => {
  for (const change of [e => { e.implied[0].step = 'cycle'; }, e => { e.implied[0].note = 'missing'; }, e => { delete e.implied[0].step; },
    e => { e.implied[0].kind = 'tool'; }, e => { delete e.implied[0].kind; }, e => { e.implied[0].say += ', cutting errors 40%'; }])
    assert.equal(mapped(change).entries[0].implied.length, 0);
  assert.equal(mapped(() => {}, []).entries[0].implied.length, 0);
});
test('a person can choose to confirm everything', () => {
  const e = mapped(() => {}, NOTES, 'confirm').entries[0];
  assert.equal(e.implied.length, 0); assert.equal(e.confirm.length, 3);
});
test('both skills carry the same check', () => {
  assert.equal(read('experience-learner/skills/experience-learner/scripts/check.mjs'), read('resume-skill-finder/skills/resume-skill-finder/scripts/check.mjs'));
});
