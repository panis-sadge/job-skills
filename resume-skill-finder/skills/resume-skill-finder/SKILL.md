---
name: resume-skill-finder
description: Find the skills a person's work experience supports and match them to a job. Use when someone wants to list or infer skills from their experience or resume, tailor a resume to a job posting, find the closest true match for a skill a job asks for, or estimate how a resume might be screened. Works for any person and any field.
---

# Resume Skill Finder

Turns work experience into a list of skills with evidence, then matches them to a job.

## Before you start

Read `references/rules.md` for how to infer and match skills, and `references/format.md` for the answer format.

You need the person's work experience, pasted or as a resume. A job posting is optional. If the experience-learner skill is installed, use its checked field notes too. If the job names software the experience does not, and the transferable-software skill is installed, use it to compare that product with the ones the person has used. Also use any limits they give, such as "basic SQL only". If the experience is thin, ask for more about what they did day to day, because the list can only be as good as the input.

## Steps

1. Build the skill list from the experience.
2. If there is a posting, list its must-haves and other requested skills. Search the skill list, then the full experience again, for each one.
3. Mark each one direct, implied, transfer, close, ask or none, and draft resume lines.
4. Save the experience exactly as given to a text file and your answer to a JSON file, then run the check:

   ```
   node scripts/check.mjs experience.txt match.json notes.json transfers.json
   ```

   The last two files are optional. Without the notes nothing can be marked implied, and without the comparisons nothing can be marked transfer. If you have only comparisons, pass a notes file containing `[]`. Use only what the check keeps. Look at everything in `removed`. If the evidence was copied wrong, fix it and run the check again. If you cannot run code, do the checks in section 6 of the rules by hand.
5. Ask the questions the check returns, together and in plain words. When the person confirms something, add their answer to the end of the experience file under "Confirmed by the person:", then match again. Without an answer, leave the skill out.

## What to show

- The estimated screening label before and after, called an estimate
- Skills added, each with its evidence and whether it is direct, implied, transfer or close. For implied, name the step and its sources. For transfer, name both products, what differs and the sources
- Questions for the person
- Real gaps
- The resume lines and skills list, ready to copy

Without a posting, show the skill list grouped into tools, shown skills and broader skills, with the evidence and limits for each.

If you are editing a resume, make the changes there and still show the person what was added. Never send or submit a resume with an added skill the person has not seen.
