# Formats

Use JSON when code will check the files. A document with the same headings works where people will read it.

## Library

Shared. No facts about any person.

```json
{
  "products": [{
    "id": "short-name",
    "name": "Name as employers write it",
    "aliases": ["other names, old names and abbreviations"],
    "maker": "Company",
    "field": "What kind of product it is",
    "learned": "YYYY-MM-DD",
    "tasks": [{
      "id": "short-name",
      "side": "who the person works for when doing this, such as buyer or seller",
      "name": "What the task is",
      "steps": ["What a person does, in order"],
      "sources": ["s1"]
    }],
    "sources": [{"id": "s1", "title": "", "url": "https://", "type": "maker | official | trade | other"}]
  }],
  "comparisons": [{
    "id": "short-name",
    "used": "product id",
    "used_task": "task id",
    "target": "competing product id",
    "target_task": "task id",
    "skill": "The shared skill, without any product name",
    "verdict": "same | similar | different",
    "same": ["Steps that are the same"],
    "differs": ["What is different, and what would be new to learn"],
    "learned": "YYYY-MM-DD"
  }]
}
```

Use the same words for a side in both products. Aliases matter: the check uses them to keep the other product out of resume lines.

## Transfer map

Private to one person.

```json
{
  "entries": [{
    "job": "Employer, title",
    "lines": ["exact words from the experience, including the words that name the product"],
    "side": "the side these words show",
    "transfer": "comparison id",
    "say": "resume wording that is true if read alone, without the other product's name",
    "letter": "optional: one sentence that names both products and says they have not used the other",
    "question": "for a similar task: one yes or no question"
  }],
  "blocked": ["skills, tasks or products the person's limits rule out, written exactly as in the library"],
  "not_checked": ["products whose documentation could not be read"]
}
```

## Settings

Uses the experience-learner settings, with one more line: `"transfers"`, where the person's transfer map is kept. If there are no settings, ask where the experience is, keep the map beside it, and tell the person. With `"inference": "confirm"`, every transfer waits for the person.
