import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkMatch } from '../resume-skill-finder/skills/resume-skill-finder/scripts/check.mjs';
import { checkLibrary, checkTransferMap } from '../transferable-software/skills/transferable-software/scripts/check-transfers.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), json = f => JSON.parse(read(f)), copy = x => structuredClone(x);
const LIB = json('transferable-software/skills/transferable-software/references/library.json');
const EX = json('examples/recruiter.json'), MAP = json('examples/recruiter-transfers.json'), LEAD = json('examples/warehouse-lead-transfers.json');
const changed = change => { const l = copy(LIB); change(l, l.comparisons.find(c => c.id === 'greenhouse--ashby'), id => l.products.find(p => p.id === id)); return l; };
const mapped = (change = () => {}, lib = LIB, mode) => { const m = copy(MAP); change(m.entries[0], m); return checkTransferMap(m, EX.experience, lib, mode); };
const matched = (change = () => {}, lib = LIB) => { const m = copy(EX.result); change(m.requirements[0], m); return checkMatch(EX.experience, m, [], lib); };

// Each way of breaking a comparison, and what the check says about it.
const BROKEN = [
  ['one maker only', (l, c, p) => { p('ashby').sources.forEach(s => { s.type = 'other'; }); }, /maker's own/],
  ['no shared steps', (l, c) => { c.same = ['One']; }, /two steps/],
  ['no differences', (l, c) => { c.differs = []; }, /different/],
  ['no such task', (l, c) => { c.target_task = 'x'; }, /not in the product notes/],
  ['the same product twice', (l, c) => { c.target = 'greenhouse'; }, /two different products/],
];

test('the starter library is sound', () => assert.deepEqual(checkLibrary(LIB), []));
test('the made-up people in two fields hold up', () => {
  const r = mapped();
  assert.deepEqual(r.removed, []); assert.equal(r.usable.length, 1); assert.ok(r.usable[0].letter); assert.deepEqual(r.not_checked, ['Lever']);
  const w = checkTransferMap(LEAD.map, LEAD.experience, LIB);
  assert.deepEqual(w.removed, []); assert.equal(w.usable[0].skill, 'Cycle count variance review');
});
for (const [name, change, why] of BROKEN) test(`a comparison with ${name} is reported and becomes a question`, () => {
  const lib = changed(change);
  assert.match(checkLibrary(lib).map(p => p.why).join('; '), why);
  assert.equal(mapped(() => {}, lib).usable.length, 0);
  assert.equal(matched(() => {}, lib).requirements[0].match, 'ask');
});
test('missing sources, contact details and product names in a skill are reported', () => {
  const why = change => checkLibrary(changed(change)).map(p => p.why).join('; ');
  assert.match(why((l, c, p) => { p('ashby').tasks[0].sources = ['s9']; }), /missing source/);
  assert.match(why((l, c, p) => { p('ashby').sources[0].url = ''; }), /no link/);
  assert.match(why((l, c, p) => { p('ashby').tasks[0].steps.push('Ask sam@example.com'); }), /contact details/);
  assert.match(why((l, c) => { c.skill = 'Ashby stages'; }), /names a product/);
});
test('work on one side never transfers to the other', () => {
  assert.equal(mapped(e => { e.side = 'candidate'; }).usable.length, 0);
  assert.equal(matched(r => { r.side = 'candidate'; }).requirements[0].match, 'none');
  assert.equal(matched(r => { delete r.side; }).requirements[0].match, 'none');
  const lib = changed((l, c, p) => { p('ashby').tasks[0].side = 'candidate'; });
  assert.match(checkLibrary(lib)[0].why, /different sides/);
  assert.equal(matched(() => {}, lib).requirements[0].match, 'none');
  // Selling ad space is not buying it, even inside one company's products.
  const exp = 'Priced and ordered ad networks in AppLovin MAX', req = { name: 'Amazon DSP', priority: 'must', kind: 'tool', tools: ['Amazon DSP'], match: 'transfer', evidence: [exp], side: 'publisher', transfer: 'applovin-ads--amazon-dsp' };
  assert.equal(checkMatch(exp, { requirements: [req] }, [], LIB).requirements[0].match, 'none');
});
test('a different verdict is a gap, and a similar one is a question', () => {
  for (const [verdict, match, asked] of [['different', 'none', 0], ['similar', 'ask', 1]]) {
    const lib = changed((l, c) => { c.verdict = verdict; });
    assert.deepEqual(checkLibrary(lib), []);
    assert.equal(matched(() => {}, lib).requirements[0].match, match);
    assert.equal(matched(() => {}, lib).lines.length, 0);
    const r = mapped(() => {}, lib); assert.equal(r.usable.length, 0); assert.equal(r.confirm.length, asked);
  }
});
test("the person's limits always win", () => {
  for (const words of ['Ashby', 'greenhouse', 'Interview stage and feedback management', 'Moving candidates through interview stages']) {
    assert.equal(mapped((e, m) => { m.blocked = [words]; }).usable.length, 0);
    assert.equal(matched((r, m) => { m.blocked = [words]; }).requirements[0].match, 'none');
  }
});
test('the product the person has not used is never named on the resume', () => {
  assert.match(mapped(e => { e.say += ', transferable to Ashby'; }).removed[0].why, /Names Ashby/);
  const r = matched((q, m) => {
    m.lines[0].text += ', similar to Ashby';
    m.lines.push({ requirement: 'Interview scheduling', text: 'Scheduled interviews, a skill that fits AshbyHQ', evidence: ['Schedule interviews'] });
    m.requirements.push({ name: 'Ashby scheduling', priority: 'preferred', kind: 'skill', match: 'direct', evidence: ['Schedule interviews'], shown_before: 'clear' });
    m.skills_list.push('Ashby scheduling', { name: 'Ashby', requirement: 'Ashby or a similar applicant tracking system' });
  });
  assert.equal(r.lines.length, 0); assert.deepEqual(r.skills_list, ['Interview scheduling']);
  // Every tool the posting lists beside it is covered too.
  assert.equal(matched((q, m) => { q.tools.push('Lever'); m.lines[0].text += ' (like Lever)'; }).lines.length, 0);
});
test('the evidence must be real and name the product they used', () => {
  assert.equal(mapped(e => { e.lines = ['Ran hiring for the company']; }).usable.length, 0);
  assert.equal(matched(r => { r.evidence = ['Used Greenhouse daily']; }).requirements[0].match, 'none');
  assert.equal(matched(r => { r.evidence = ['Post jobs']; }).requirements[0].match, 'ask');
  assert.match(mapped(e => { e.say += ' in 40 days'; }).removed[0].why, /Number/);
});
test('years, licenses and levels never transfer, and no library means a question', () => {
  for (const kind of ['years', 'license', 'level', 'degree', 'management']) assert.equal(matched(r => { r.kind = kind; }).requirements[0].match, 'ask');
  assert.equal(matched(() => {}, null).requirements[0].match, 'ask');
  assert.equal(matched(r => { r.transfer = 'missing'; }).requirements[0].match, 'ask');
});
test('a missing product counts only if the posting accepts similar ones', () => {
  const yes = matched();
  assert.equal(yes.requirements[0].match, 'transfer'); assert.equal(yes.requirements[0].not_used, 'Ashby'); assert.equal(yes.after.share, 75); assert.equal(yes.lines.length, 1);
  for (const v of ['', undefined, true]) {
    const no = matched(r => { r.accepts_similar = v; });
    assert.equal(no.requirements[0].after, 0); assert.equal(no.after.share, 50); assert.equal(no.lines.length, 1);
  }
});
test('a letter must be honest about the other product', () => {
  assert.equal(mapped(e => { e.letter = 'My Greenhouse work means I know Ashby.'; }).usable[0].letter, undefined);
  assert.ok(mapped(e => { e.letter = "I haven't used Ashby, but Greenhouse is similar."; }).usable[0].letter);
});
test('a person can choose to confirm every transfer', () => {
  const r = mapped(() => {}, LIB, 'confirm'); assert.equal(r.usable.length, 0); assert.equal(r.confirm.length, 1);
});
test('odd or empty answers do not crash', () => {
  for (const x of [null, {}, { products: [null], comparisons: [null] }]) { checkLibrary(x); assert.equal(mapped(() => {}, x).usable.length, 0); }
  assert.deepEqual(checkTransferMap(null, '', null).usable, []);
});
test('all three skills carry the same check', () => {
  assert.equal(read('transferable-software/skills/transferable-software/scripts/check.mjs'), read('resume-skill-finder/skills/resume-skill-finder/scripts/check.mjs'));
});
