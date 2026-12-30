# Job Skills

Two Claude skills that work together, for any person and any field.

- **Experience Learner** studies how a person's past work is really done, and works out which skills follow from it.
- **Resume Skill Finder** matches those skills to a job posting and suggests resume lines.

## Experience Learner

It reads the experience, decides for itself what to study, researches it, and tests its own understanding. The person does not have to explain their work.

| How often a step is part of the stated work | What happens |
|---|---|
| Always, shown by two independent sources | May be added without asking, marked "implied" |
| Usually or sometimes | Left off, and put on a short list to confirm |
| Unrelated | Never added |

Tools, licenses, degrees, years, level, managing people and results are never inferred. A check in code refuses anything without that support. It cannot judge whether a source really proves the point, so the sources are always listed.

The parts are separate so that it can be shared: the engine (this repository), field notes about kinds of work (no personal facts), and one private experience map per person. A short settings file says where each person keeps theirs. The formats are in `experience-learner/skills/experience-learner/references/formats.md`.

## Resume Skill Finder

Finds the skills a person's work experience supports, matches them to a job posting, and suggests resume lines. Every skill comes with the exact words that support it.

### How it decides

| Match | What happens |
|---|---|
| Direct: the experience states it or clearly shows it | Added in the job's wording |
| Implied: a checked field note shows the stated work always includes it | Added in a work line, marked implied |
| Close: same kind of work in a different setting | Added only if the job asks for it and the resume does not already show it |
| Large assumption | The person is asked first, and it is left out until they confirm |
| No related work | Listed as a gap |

Claude does the reading and matching. A separate check in code then removes anything whose evidence is not in the person's own words, any tool they did not name, any unconfirmed skill, and any number that is not in the evidence. It cannot judge whether a real quote truly supports a skill, so the person should read every line before using it.

The screening label (Strong, Good, Partial or Limited) is an estimate. Employers do not share their criteria.

### Use it

- **In Claude:** install the `resume-skill-finder` and `experience-learner` folders as plugins, then say "Find the skills in my experience" and paste your experience and a posting.
- **As a web page:** publish `web/index.html` as a Claude artifact with the `sample` capability. Each visitor signs in to Claude and uses their own usage. The page does not save what they enter. It has no field notes yet, so it asks where the skill could infer.

## Change it

- The matching rules are in `resume-skill-finder/skills/resume-skill-finder/references/rules.md`, and the check is in `scripts/check.mjs` beside it.
- The page layout is in `web/template.html`. Do not edit `web/index.html`, because it is generated.
- After any change, run `node build.mjs` and then `node --test tests/*.mjs`. Node 20 or later is needed, with nothing to install.
- `node build.mjs` also copies `check.mjs` into the learner. Edit it only in `resume-skill-finder`.

The people in `examples/` are made up, and the field notes there use real sources. Do not commit real resumes, experience maps or settings.
