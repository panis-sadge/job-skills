---
name: experience-learner
description: Learn how a person's past work is really done, so their skills can be understood and inferred without asking them to explain it. Use when someone wants Claude to study, research or understand their work experience, industry, tools or platforms, to find skills that their stated work always involves, or to ask fewer questions when writing a resume. Works for any person and any field.
---

# Experience Learner

Reads work experience, decides what it needs to understand, researches it, and records which skills follow from the work. The person does not have to say what to study.

## Three parts, kept apart

| Part | Holds | Shared? |
|---|---|---|
| Engine | These rules, formats and checks | Yes. Names no person, employer or industry |
| Field notes | How a kind of work is done, with sources | Yes. No facts about any person |
| Experience map | One person's lines, joined to field notes | No. Private to that person |

## Before you start

Read `references/rules.md` for how to choose topics, research and infer, and `references/formats.md` for the field note, map and settings formats.

Find the person's settings. If there are none, use the defaults in `references/formats.md` and tell the person which ones apply. Never copy one person's settings or map to another person.

## Steps

1. **Pick topics.** Go through the experience line by line and list what someone doing that work must understand. Do not ask the person for topics.
2. **Check what is known.** Reuse a field note that already covers the topic and is less than six months old. Queue the rest, most useful for the person's target jobs first.
3. **Learn.** Research each topic and write its field note.
4. **Test yourself.** Answer the interview questions from the note alone. Research again where an answer is weak or missing.
5. **Map.** Join each line of experience to its notes. List what the work always involves, and what still needs confirming.
6. **Check.** Save the notes as a JSON list and run:

   ```
   node scripts/check-notes.mjs notes.json map.json experience.txt
   ```

   Fix or drop everything it reports. If you cannot run code, do section 6 of the rules by hand.
7. **Use it.** Give the checked notes to the skill that writes the resume. With the resume-skill-finder skill, pass them as a third file: `node scripts/check.mjs experience.txt match.json notes.json`.

## What to show the person

- What was learned, in one line per topic
- Skills inferred, each with their own words, the step it rests on and the sources
- One short, optional list of things to confirm
- What is still in the queue

Before asking the person anything about their work, look in the field notes first. Ask only what research cannot answer, such as whether they did an optional step.
