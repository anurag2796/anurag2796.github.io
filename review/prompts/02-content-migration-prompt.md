# Prompt — Convert Reviews into Portfolio Content

Act as a technical editor. Read `website-change-instructions.md` and every document in `repository-reviews/`.

Create typed project-content files without changing visual components yet.

Rules:

- Preserve the branch, scope and attribution in each review.
- Every number must become an `Evidence` item with `kind`, source URL and caveat when required.
- Never copy unsupported README marketing claims.
- Distinguish a simulator from real hardware, an export target from deployed hardware, and synthetic data from real data.
- Do not list generic skills independently; connect technologies to decisions and outcomes.
- Write card text under 45 words and case-study introductions under 100 words.
- Create flagship, major, supporting, archive and hidden tiers exactly as specified.
- Generate a validation report identifying any claim that lacks a URL/artifact.

Deliver:

1. Project TypeScript types.
2. One content file per selected project.
3. Experience content for EY, TCS and optional Infosys.
4. A project registry and filters.
5. Tests for slugs, required fields, evidence provenance and forbidden unsupported phrases.
6. A missing-assets checklist.
