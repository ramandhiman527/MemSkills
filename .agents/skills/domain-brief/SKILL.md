---
name: domain-brief
description: Capture domain expertise (accounting, healthcare, logistics, legal, your niche) into a living docs/domain.md before building, by interviewing the user and researching primary sources. Use at the start of a new product or feature in a specialised field, or when code keeps getting business rules wrong.
argument-hint: "[domain or feature]"
---

# Domain brief: $ARGUMENTS

Domain beats code. The best accounting software comes from someone who understands accounting, and the coding is the easy part. This skill gets the domain right before any code exists.

## 1. Interview (ask, one round at a time, at most 5 questions per round)
- Who is the user, and what job are they hiring this product to do?
- What vocabulary do experts use that outsiders get wrong?
- What rules are non-negotiable (regulation, money, safety, compliance)?
- What does a domain expert check first when they review someone's work?
- Which edge cases have burned people in this field?

## 2. Research
Use the `researcher` subagent for primary sources: standards, regulations, official docs. Cite every rule.

## 3. Write `docs/domain.md`
```
## Glossary          (term → precise meaning → common confusion)
## Invariants        (rules the code must never break, each with a source)
## Workflows         (how experts actually do the job, step by step)
## Edge cases        (with real examples)
## Open questions    (to verify with a real expert)
```

## 4. Wire it in
Add one line to `AGENTS.md`: `Domain rules live in docs/domain.md. Read it before changing business logic.` Turn each invariant into a test where practical.
