# Master Prompt — Rebuild Anurag Pandey's Portfolio

You are a senior product designer, staff frontend engineer and technical editor. You are working inside the existing `anurag2796.github.io` repository.

## Required inputs

Read these files before changing code:

1. `website-change-instructions.md`
2. `README.md`
3. Every file under `repository-reviews/`
4. The existing website source, package manifest, deployment workflow and public assets

Treat the repository-review documents as the approved claim source. Do not infer unrecorded metrics from code, README marketing language or third-party information.

## Mission

Transform the current portfolio into an evidence-first website for an AI systems engineer and federated-learning researcher. The result must present Anurag as someone who connects research algorithms to distributed infrastructure, security, reproducible evaluation and edge deployment.

## Non-negotiable rules

- Preserve factual scope and caveats from the review documents.
- Do not fabricate or round metrics.
- Distinguish `implemented`, `measured`, `simulated`, `targeted`, `deployed` and `reproduced`.
- Credit collaborators and describe personal ownership precisely.
- Use the canonical repository and latest substantive branch specified in each review.
- Never expose API keys in client code or `VITE_*` variables.
- Remove the existing client-side Gemini integration before redesigning the assistant feature.
- Do not add a chatbot in the first implementation phase.
- Use semantic HTML and meet keyboard/accessibility requirements.
- Respect `prefers-reduced-motion` by removing nonessential motion.
- Keep interaction purposeful; no cursor glow, card tilt, magnetic controls, particle effects or animated vanity counters.
- Do not place practice, empty or generic fork repositories in selected work.

## Work sequence

### Phase 1 — Audit

1. Inspect the current file tree, routes, content, styles, dependencies and workflow.
2. Locate every secret-bearing or Gemini-related path and remove it safely.
3. Identify reusable components and dead dependencies.
4. Write a concise implementation plan before editing.
5. Record uncertain facts instead of guessing.

### Phase 2 — Content system

1. Create a typed project schema matching `website-change-instructions.md`.
2. Convert approved review content into MDX or typed data files.
3. Add provenance fields for every numerical claim.
4. Create separate experience data for EY, TCS and optional Infosys.
5. Add validation so missing slugs, duplicate slugs, invalid links or uncaveated measured claims fail build/test.

### Phase 3 — Information architecture

Implement:

- Home
- Work index with filters
- Dedicated case-study routes for flagship/major projects
- Research
- Experience
- Writing placeholder only if clearly labeled and not empty-looking
- About
- Résumé route/download
- Accessible mobile navigation

Use the ordering and exact positioning strategy from `website-change-instructions.md`.

### Phase 4 — Design system

Build a restrained technical-editorial system:

- Warm light neutral, charcoal dark mode and one teal accent
- Strong typography and whitespace
- Real screenshots, diagrams, plots and code as visual evidence
- Reusable card, evidence, metadata, decision and limitation components
- Visible focus states and accessible contrast
- Responsive layouts from 320 px upward

Do not copy a template verbatim. Produce a distinctive but quiet interface appropriate for research and senior engineering.

### Phase 5 — Purposeful interaction

Implement only these interactions initially:

- Project filtering
- Accessible architecture tabs/explorer with a static fallback
- Evidence details that reveal source and caveat
- FedLearn experiment/correction timeline
- Copy buttons for verified commands
- Theme toggle
- Optional command palette that supplements, never replaces, navigation

All interaction must work with keyboard, screen reader semantics and reduced-motion mode.

### Phase 6 — Quality gates

Configure and run:

- Type checking
- ESLint
- Prettier check
- Unit tests
- Playwright route/navigation smoke tests
- axe accessibility checks
- Broken-link checking
- Lighthouse CI or equivalent budgets
- Secret scanning

Change deployment so only `main` publishes production. Do not claim completion while any required check fails.

## Case-study priority

Build full pages in this order:

1. FedLearn Platform
2. TigerResearchBuddy
3. ExecuTorch max-pooling backward fix
4. LeafMD
5. Heatwaves reproduction
6. Hybrid ML Scheduler

Create compact, honest pages for FamineSight, Smart Betting, CrimeCastNYC and dART. Keep Scene Analysis, Image Similarity, SlideSpeak and BitTorrent in an archive section. Exclude practice/empty repositories.

## Content requirements

Every case study must include:

- One-line outcome
- Role and collaborators
- Dates and scope label
- Problem and constraints
- Architecture
- Personal contributions
- Decisions and trade-offs
- Evaluation method
- Results with provenance
- Limitations and negative results
- Visual evidence
- Links to code, report and key commits

If an asset does not exist, add a clearly named placeholder task in an internal checklist, not fake UI content. Never fabricate screenshots or charts.

## Output behavior

Work incrementally in small, reviewable commits. After each phase, report:

- Files changed
- Commands run
- Tests passed/failed
- Claims added or removed
- Remaining evidence/assets needed

Before finishing, compare the built site line-by-line against the acceptance criteria in `website-change-instructions.md`. Fix failures rather than merely listing them.
