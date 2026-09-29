# Portfolio Website Repository — Work Review

> Evidence basis: public repository history and tree were inspected on 29 September 2026, selecting the newest substantive branch rather than assuming the default branch was authoritative. Uploaded work-context documents were treated as detailed evidence and corrected against newer public branches where available. Claims below intentionally distinguish implemented code, measured results, stated intentions, and unsupported assertions.

## Verdict

The current React/Vite portfolio is visually capable but architecturally content-poor: it concentrates the professional story in a large SPA component instead of reusable, evidence-backed case studies. It should be redesigned as the presentation layer over structured project content.

## Branch and ownership

- Branch: `dev`, head `9263342`, also the default branch; `main` is stale.
- Fifteen commits across Anurag identities.
- 90 tracked files, one deployment workflow and no automated tests.

## Work performed

- Built a React 18, TypeScript and Vite SPA deployed through GitHub Pages.
- Added responsive styling, dark mode, project and experience sections, résumé/contact links and interactive motion effects.
- Added a client-side portfolio chatbot and GitHub-driven project presentation.

## Critical problems

- A Gemini key passed through a `VITE_` build variable becomes browser-visible. Model access must move behind a serverless/backend proxy or be removed.
- Project content is not managed as a typed content collection with evidence and scope fields.
- Project cards and navigation need better semantic and keyboard behavior.
- Mobile navigation disappears without a complete replacement.
- Motion effects are excessive and reduced-motion handling is incomplete.
- The repository has no lint, test, accessibility or performance gates.
- Production deploy triggers should be limited to the canonical production branch.

## Redesign objective

The website should prove one thesis: **Anurag builds rigorously measured AI systems that bridge research, distributed infrastructure and edge deployment.** FedLearn should dominate; TigerResearchBuddy, the ExecuTorch contribution, LeafMD and the heatwaves reproduction should provide complementary evidence.

## Repository actions

1. Rotate the exposed API key and remove all browser-held model secrets.
2. Replace hard-coded page content with typed MDX or JSON/TypeScript content.
3. Add dedicated case-study routes, static metadata, Open Graph cards and sitemap.
4. Add semantic links/buttons, mobile menu, focus states and complete reduced-motion behavior.
5. Add ESLint, formatting, Vitest, Playwright/axe, link checking and Lighthouse CI.
6. Deploy production only from `main`; use previews for feature branches.

## Short copy

**Card:** A React/TypeScript portfolio that will be refactored into an evidence-first case-study site with structured research, engineering and open-source content.
