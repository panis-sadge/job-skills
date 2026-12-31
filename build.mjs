// Copies the rules, the check and the sample into the web page, and the check into the other two skills. Run: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const dir = './resume-skill-finder/skills/resume-skill-finder/';
const json = v => JSON.stringify(v).replace(/</g, '\\u003c');
const parts = {
  RULES: json({ rules: read(dir + 'references/rules.md'), format: read(dir + 'references/format.md') }),
  SAMPLE: json(JSON.parse(read('./examples/warehouse.json'))),
  CHECK: read(dir + 'scripts/check.mjs').split('\nif (typeof process')[0].replace(/^export /gm, '').trim(),
};
const page = read('./web/template.html').replace(/\/\*(RULES|SAMPLE|CHECK)\*\//g, (_, k) => parts[k]);
writeFileSync(new URL('./web/index.html', import.meta.url), page);
for (const skill of ['experience-learner', 'transferable-software'])
  writeFileSync(new URL(`./${skill}/skills/${skill}/scripts/check.mjs`, import.meta.url), read(dir + 'scripts/check.mjs'));
console.log('Built web/index.html and copied the check');
