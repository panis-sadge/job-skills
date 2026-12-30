import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { found, checkSkills, checkMatch } from '../resume-skill-finder/skills/resume-skill-finder/scripts/check.mjs';

const EXP = `Shift Supervisor, Lakeside Warehouse, March 2021 to Present
• Scheduled 14 pickers across two shifts and trained new starters on “safe lifting”.
• Counted stock weekly in Excel and predicted busy weeks from last year's orders.`;
const req = o => ({ name: 'Forecasting', priority: 'must', kind: 'skill', match: 'direct', evidence: ["predicted busy weeks from last year's orders"], shown_before: 'no', ...o });
const line = o => ({ requirement: 'Forecasting', text: 'Forecast busy weeks from past orders', evidence: ["predicted busy weeks from last year's orders"], ...o });

test('finds exact words despite quotes, bullets and line breaks', () => {
  assert.ok(found('new starters on "safe lifting"', EXP));
  assert.ok(found('two shifts and\n trained', EXP));
  assert.ok(!found('Exc', EXP));
  assert.ok(!found('managed a budget', EXP));
  assert.ok(!found('', EXP));
});
test('made-up evidence and unnamed tools are removed from the skill list', () => {
  const r = checkSkills(EXP, [
    { name: 'Forecasting', type: 'broader', evidence: ['predicted busy weeks'] },
    { name: 'Budgeting', type: 'broader', evidence: ['managed a $2M budget'] },
    { name: 'SAP', type: 'tool', evidence: ['Counted stock weekly'] },
    { name: 'Excel', type: 'tool', evidence: ['Excel'] }]);
  assert.deepEqual(r.skills.map(s => s.name), ['Forecasting', 'Excel']);
  assert.equal(r.removed.length, 2);
});
test('a direct match is added and raises the estimate', () => {
  const r = checkMatch(EXP, { requirements: [req()], lines: [line()], skills_list: ['Forecasting'] });
  assert.equal(r.before.label, 'Limited'); assert.equal(r.after.label, 'Strong');
  assert.deepEqual(r.skills_list, ['Forecasting']);
});
test('a match with made-up evidence becomes a gap and its line is dropped', () => {
  const r = checkMatch(EXP, { requirements: [req({ evidence: ['built forecasting models'] })], lines: [line()], skills_list: ['Forecasting'] });
  assert.equal(r.requirements[0].match, 'none'); assert.equal(r.lines.length, 0); assert.equal(r.skills_list.length, 0);
});
test('an ask-first skill is never added, and always has a question', () => {
  const r = checkMatch(EXP, { requirements: [req({ match: 'ask' })], lines: [line()], skills_list: ['Forecasting'] });
  assert.equal(r.lines.length, 0); assert.equal(r.skills_list.length, 0);
  assert.equal(r.questions.length, 1); assert.equal(r.after.share, 0);
});
test('unnamed tools and close matches on strict items become questions', () => {
  const r = checkMatch(EXP, { requirements: [
    req({ name: 'SAP', kind: 'tool' }), req({ name: 'Excel or Sheets', kind: 'tool', tools: ['Excel', 'Google Sheets'] }),
    req({ name: 'Forklift license', kind: 'license', match: 'close' })] });
  assert.deepEqual(r.requirements.map(x => x.match), ['ask', 'direct', 'ask']);
});
test('a tool the person does not have cannot ride in on an either-or requirement', () => {
  const r = checkMatch(EXP, { requirements: [req({ name: 'Excel or Sheets', kind: 'tool', tools: ['Excel', 'Google Sheets'], shown_before: 'clear' })],
    skills_list: [{ name: 'Excel', requirement: 'Excel or Sheets' }, { name: 'Google Sheets', requirement: 'Excel or Sheets' }] });
  assert.deepEqual(r.skills_list, ['Excel']);
});
test('a close match counts half, needs a line, and stays out of the skills list', () => {
  const c = req({ match: 'close' });
  const r = checkMatch(EXP, { requirements: [c], lines: [line()], skills_list: ['Forecasting'] });
  assert.equal(r.after.share, 50); assert.equal(r.skills_list.length, 0); assert.equal(r.lines.length, 1);
  assert.equal(checkMatch(EXP, { requirements: [c] }).after.share, 0);
  assert.equal(checkMatch(EXP, { requirements: [{ ...c, shown_before: 'clear' }], lines: [line()] }).lines.length, 0);
});
const NOTE = { id: 'n', steps: [{ id: 'a', frequency: 'always', sources: ['1', '2'] }, { id: 'u', frequency: 'usually', sources: ['1', '2'] }, { id: 'one', frequency: 'always', sources: ['1'] }],
  sources: [{ id: '1', type: 'maker', url: 'https://docs.example.com/x' }, { id: '2', type: 'other', url: 'https://example.org/y' }] };
test('an implied match needs a proven always step, and counts half', () => {
  const c = req({ match: 'implied', note: 'n', step: 'a' }), run = (r, notes = [NOTE]) => checkMatch(EXP, { requirements: [r], lines: [line()], skills_list: ['Forecasting'] }, notes);
  const ok = run(c);
  assert.equal(ok.requirements[0].match, 'implied'); assert.equal(ok.after.share, 50); assert.equal(ok.lines.length, 1); assert.equal(ok.skills_list.length, 0);
  for (const r of [run(c, []), run({ ...c, step: 'u' }), run({ ...c, step: 'one' }), run({ ...c, step: undefined }), run({ ...c, kind: 'tool', name: 'SAP' }), run({ ...c, kind: 'license' })]) {
    assert.equal(r.requirements[0].match, 'ask'); assert.equal(r.lines.length, 0); assert.equal(r.questions.length, 1);
  }
  assert.equal(run({ ...c, evidence: ['built forecasting models'] }).requirements[0].match, 'none');
});
test('a number that is not in the evidence removes the line', () => {
  const r = checkMatch(EXP, { requirements: [req()], lines: [line({ text: 'Forecast busy weeks, cutting overtime 20%' })] });
  assert.equal(r.lines.length, 0); assert.match(r.removed[0].why, /20/);
});
test('a missing must-have caps the estimate at Good', () => {
  const many = Array.from({ length: 5 }, (_, i) => req({ name: 'Skill ' + i, shown_before: 'clear' }));
  const r = checkMatch(EXP, { requirements: [...many, req({ name: 'Welding', match: 'none' })] });
  assert.equal(r.after.share, 83); assert.equal(r.after.label, 'Good');
});
test('odd or empty answers do not crash', () => {
  for (const m of [null, {}, { requirements: 'x', lines: [null], skills_list: [null, {}] }]) assert.equal(checkMatch(EXP, m).after.label, 'Not enough detail');
});
test('the web page carries the same rules and check as the skill', () => {
  const page = readFileSync(new URL('../web/index.html', import.meta.url), 'utf8');
  const dir = new URL('../resume-skill-finder/skills/resume-skill-finder/', import.meta.url);
  const read = f => readFileSync(new URL(f, dir), 'utf8');
  assert.deepEqual(JSON.parse(page.match(/<script type="application\/json" id="rules">(.*?)<\/script>/s)[1]), { rules: read('references/rules.md'), format: read('references/format.md') });
  const code = read('scripts/check.mjs').split("\nif (typeof process")[0].replace(/^export /gm, '').trim();
  assert.ok(page.includes(code));
});
for (const [name, want] of [['warehouse', { before: 'Partial', after: 'Good', questions: 1, removed: 0 }], ['nurse', { before: 'Partial', after: 'Good', questions: 3, removed: 2 }]]) {
  test(`the ${name} example holds up`, () => {
    const ex = JSON.parse(readFileSync(new URL(`../examples/${name}.json`, import.meta.url), 'utf8'));
    const s = checkSkills(ex.experience, ex.result.skills), m = checkMatch(ex.experience, ex.result);
    assert.equal(s.removed.length, 0);
    assert.deepEqual({ before: m.before.label, after: m.after.label, questions: m.questions.length, removed: m.removed.length }, want, JSON.stringify([m.before, m.after, m.removed]));
  });
}
