# Formats

Use JSON when code will check the files. A document with the same headings works where people will read it.

## Field note

```json
{
  "id": "short-name-with-hyphens",
  "title": "Plain title",
  "kind": "process | platform | role | industry | measure",
  "learned": "YYYY-MM-DD",
  "summary": "What it is, in two or three sentences",
  "how_it_works": ["Step by step, in order"],
  "works_with": ["Who or what it interacts with, and how"],
  "steps": [{
    "id": "short-name",
    "skill": "What an employer would call this",
    "part_of": "The exact work this step belongs to",
    "frequency": "always | usually | sometimes",
    "why": "Why the work can or cannot be done without it",
    "sources": ["s1", "s2"]
  }],
  "employer_terms": ["Other names used in job postings"],
  "not_included": ["What people wrongly assume it covers"],
  "interview": [{"question": "", "answer": ""}],
  "sources": [{"id": "s1", "title": "", "url": "https://", "type": "maker | official | trade | other"}]
}
```

## Experience map

```json
{
  "entries": [{
    "job": "Employer, title",
    "line": "exact words from the experience",
    "notes": ["note id"],
    "implied": [{"skill": "", "kind": "skill", "note": "note id", "step": "step id", "say": "resume wording that is true if read alone"}],
    "confirm": [{"skill": "", "note": "note id", "step": "step id", "question": "one yes or no question"}]
  }],
  "limits_to_review": [{"limit": "the person's limit", "note": "note id", "question": ""}],
  "queue": ["topics still to learn"]
}
```

`kind` is one of `skill`, `tool`, `license`, `degree`, `years`, `level` or `management`. Only `skill` can be implied.

## Settings

One per person, kept with their private files.

```json
{
  "experience": "where their experience is kept",
  "limits": "where their limits are kept",
  "notes": "where field notes are kept",
  "map": "where their map is kept",
  "target_jobs": ["used to order the queue"],
  "search_company_names": "none | all | a list of the allowed ones",
  "inference": "always | confirm"
}
```

Defaults: ask where the experience is, keep the rest beside it, `search_company_names` is `none`, and `inference` is `always`. With `confirm`, nothing is implied and every step waits for the person.
