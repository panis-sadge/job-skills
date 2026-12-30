# Resume Skill Finder

Finds the skills a person's work experience supports, matches them to a job posting, and suggests resume lines. Every skill comes with the exact words that support it. It works for any person and any field.

## How it decides

| Match | What happens |
|---|---|
| Direct: the experience states it or clearly shows it | Added in the job's wording |
| Close: same kind of work in a different setting | Added only if the job asks for it and the resume does not already show it |
| Large assumption | The person is asked first, and it is left out until they confirm |
| No related work | Listed as a gap |

Claude does the reading and matching. A separate check in code then removes anything whose evidence is not in the person's own words, any tool they did not name, any unconfirmed skill, and any number that is not in the evidence. It cannot judge whether a real quote truly supports a skill, so the person should read every line before using it.

The screening label (Strong, Good, Partial or Limited) is an estimate. Employers do not share their criteria.

## Use it

- **In Claude:** install the `resume-skill-finder` folder as a plugin, then say "Find the skills in my experience" and paste your experience and a posting.
- **As a web page:** publish `web/index.html` as a Claude artifact with the `sample` capability. Each visitor signs in to Claude and uses their own usage. The page does not save what they enter.

## Change it

- The rules are in `resume-skill-finder/skills/resume-skill-finder/references/rules.md`, and the check is in `scripts/check.mjs` beside it.
- The page layout is in `web/template.html`. Do not edit `web/index.html`, because it is generated.
- After any change, run `node build.mjs` and then `node --test tests/*.mjs`. Node 20 or later is needed, with nothing to install.

The people in `examples/` are made up. Do not commit real resumes.
