# Answer format

Reply with one JSON object.

For the skill list:

```json
{"skills":[{"name":"Forecasting","type":"tool | shown | broader","job":"Employer, title","evidence":["exact words from the experience"],"limits":"what it does not cover, or empty"}]}
```

For the job match, add:

```json
{
  "job_title": "Title and company, if given",
  "requirements": [{
    "name": "the requirement in the posting's words, short",
    "priority": "must | preferred",
    "kind": "skill | tool | license | degree | years | level | management",
    "tools": ["for kind tool only: each tool name that would satisfy it"],
    "match": "direct | implied | close | ask | none",
    "note": "for implied only: the field note id",
    "step": "for implied only: the step id in that note",
    "evidence": ["exact words from the experience"],
    "reason": "one short sentence on why this match was chosen",
    "shown_before": "clear | partly | no",
    "question": "for ask only: one specific question to the person"
  }],
  "lines": [{
    "requirement": "the same name as above",
    "job": "the job this line belongs under",
    "text": "the resume line",
    "evidence": ["exact words from the experience"]
  }],
  "skills_list": [{"name": "skill as it should appear", "requirement": "the same name as above"}]
}
```

- `shown_before` says how clearly the current resume shows the requirement. If there is no separate resume, judge the experience text itself.
- Write a line for each direct, implied or close match that is not already `clear`. A line may also improve a clear one.
- Put only direct matches in `skills_list`.
