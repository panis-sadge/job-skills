---
name: transferable-software
description: Find which software and platform skills carry over to competing products. Use when someone wants to know what tools are similar to ones they have used, whether experience in one product applies to another, which competitors of a platform their skills fit, or how to handle a job that asks for software they have not used. Reviews any person's work experience, in any field, and finds the competitors itself.
---

# Transferable Software

Reads work experience, picks out the specialized software and platforms, finds competing products, and compares them one task at a time. The person does not have to name the competitors.

It works for any person and any field: a nurse's record system, a recruiter's applicant tracker, an accountant's ledger, a warehouse system, an ad platform or a machine controller. It assumes nothing about who is asking.

## Three parts, kept apart

| Part | Holds | Shared? |
|---|---|---|
| Engine | These rules, formats and checks | Yes. Names no person, employer or industry |
| Library | Products, their tasks and the comparisons, with sources | Yes. No facts about any person |
| Transfer map | One person's words, joined to comparisons | No. Private to that person |

## Before you start

Read `references/rules.md` for how to choose, compare and word things, and `references/formats.md` for the file formats.

You need the work experience, pasted or as a resume. A job posting is optional. Also use any limits the person gives. If the experience-learner skill is installed, use the same settings and read its field notes first.

## Steps

1. **Pick the products.** List the specialized software, platforms and equipment the experience names, and what the person did in each.
2. **Find the competitors.** Search for products that do the same job. Add any the posting names.
3. **Reuse what is known.** Start from `references/library.json` and any library the person keeps. Use entries less than six months old. It is only a starting point: research every product it does not cover.
4. **Learn the tasks.** For each product, read the maker's own documentation for the task the person did, and note which side of the product it is on.
5. **Compare.** One task at a time: what is the same, what differs, and a verdict.
6. **Map.** Join the person's exact words to each comparison. Write a safe resume line and, if useful, a cover letter sentence.
7. **Check.** Save the files and run:

   ```
   node scripts/check-transfers.mjs library.json map.json experience.txt
   ```

   Fix or drop everything it reports. If you cannot run code, do section 6 of the rules by hand.
8. **Use it.** With the resume-skill-finder skill, pass the library as the fourth file: `node scripts/check.mjs experience.txt match.json notes.json library.json`.

## What to show the person

- For each product they used: the competitors where the skill carries over, and the shared skill
- What is different in each, so they can prepare for an interview
- What does not carry over, and why
- One short, optional list of questions
- The sources, and any product that could not be checked

Say plainly that a transferable skill is not experience with the other product.
