# Portfolio Website Content and Implementation Specification

## Core objective

Rebuild the site around one defensible professional thesis:

> **AI systems engineer and federated-learning researcher building measurable, privacy-aware systems from distributed backends to edge devices.**

The site must optimize for fast recruiter comprehension first and technical depth second. A visitor should understand the role, strongest proof and contact path in roughly one viewport; deeper evidence belongs in case studies.

## Source-of-truth rules

1. Use the repository review documents in this package as the approved claims database.
2. Treat a feature as **implemented** only when code exists on the specified branch.
3. Treat a result as **measured** only when a committed artifact or exact commit evidence exists.
4. Label simulation, synthetic data, target deployment and production deployment distinctly.
5. Never turn an intention into a result.
6. Preserve collaborators and distinguish personal contribution from team/platform outcomes.
7. Do not invent metrics, customers, publications, awards, deployments or users.
8. Every number in the UI must have a source link or evidence note.
9. If evidence is ambiguous, omit the number and use structural language.
10. Use the canonical repository/branch named in each review.

## Information architecture

### Top navigation

- Work
- Research
- Experience
- Writing
- About
- Résumé
- Contact button

Use a visible desktop navigation and an accessible mobile menu. Do not hide navigation on small screens without replacement.

### Routes

- `/` — positioning, selected proof, research focus, selected experience, contact
- `/work` — filterable project archive
- `/work/fedlearn-platform`
- `/work/tiger-research-buddy`
- `/work/executorch-maxpool-fix`
- `/work/leafmd`
- `/work/heatwaves-reproduction`
- `/work/hybrid-ml-scheduler`
- `/work/faminesight`
- `/work/smart-betting-system`
- `/work/crimecastnyc`
- `/work/dart`
- `/research` — research themes, methods, artifacts and works in progress
- `/experience` — EY, TCS and optional Infosys context
- `/writing` — technical notes/case-study essays
- `/about`
- `/resume.pdf`

Do not create public project pages for empty/practice repositories.

## Homepage content

### Hero

**Eyebrow:** Rochester, NY · Open to AI/ML and research-engineering opportunities

**H1:** AI Systems Engineer & Federated Learning Researcher

**Body:** I build privacy-aware AI systems that connect research algorithms to distributed infrastructure and edge devices. My work spans federated learning, local RAG, on-device training, computer vision and production backend systems.

**Primary CTA:** View selected work

**Secondary CTA:** Download résumé

**Text link:** Contact Anurag

Keep GitHub and LinkedIn as secondary icon links. Use one consistent public name: **Anurag Pandey**, unless the user explicitly selects a different professional identity.

### Proof strip

Use four evidence-backed items, not animated vanity counters:

- Primary architect of a seven-surface FL platform
- Benchmarked across Apple Silicon, NVIDIA/x86, Jetson ARM64 and Android
- Five years of industry software-engineering experience
- Built and owned transaction-processing services at EY; operated high-volume lending services at TCS

Make each item link to its source case study or experience section.

### Selected work

Order:

1. FedLearn Platform — large featured card
2. TigerResearchBuddy
3. ExecuTorch max-pooling backward fix
4. LeafMD
5. Heatwaves reproduction
6. Hybrid ML Scheduler

Each card must show:

- Problem in one sentence
- Personal role
- One evidence item
- Scope badge (`research platform`, `deployed demo`, `open-source fix`, `coursework`, `reproduction`, `simulation`)
- Technology tags limited to five
- Links to case study and code/artifact

### Research focus

Use four themes:

- Federated optimization and system correctness
- Privacy, robust aggregation and threat modeling
- On-device and heterogeneous training
- Reproducible empirical methodology and negative results

Add a short statement that corrections and negative results are retained rather than hidden. This is a meaningful differentiator.

### Industry experience

#### EY — Senior Technology Consultant, 2022–2024

Safe, defensible copy:

> Worked across a real-time fraud-screening pipeline and owned three services—persistence, core enrichment and additional enrichment—while the platform expanded from one payment rail to five. Implemented Redis caching that reduced end-to-end SLA from 5,000 ms to under 500 ms, automated triage that reduced manual review time by 75%, and supported production delivery through Scala/Java, Kafka, MQ, Redis and Jenkins.

Add a separate BlackRock entry:

> Validated a Java/Spark portfolio-management re-architecture against its legacy baseline across hierarchical portfolio structures, identifying correctness gaps and data-quality differences before migration.

Do not call the platform Aladdin unless separately confirmed. Do not use an unverified FraudHub award.

#### TCS — Software Engineer, 2019–2022

> Built and operated Spring Boot services for a USAA consumer-lending decision pipeline, using Kafka, MongoDB/MySQL, Docker/OpenShift, Prometheus and Grafana. Supported more than one million daily transactions at 99.9% uptime and contributed RCA-driven fixes associated with a 35% MTTR reduction.

Attribute UrbanCode Deploy to TCS, Jenkins to EY and GitHub Actions to FedLearn.

#### Infosys — Intern, 2019

Optional compact entry:

> Adapted a speech-to-text proof of concept with phrase hints for domain-specific vocabulary and rare terms.

Do not frame this as model research or one year of speech expertise.

## Case-study schema

Store each case study as MDX or typed content with these fields:

```ts
type Evidence = {
  label: string;
  value: string;
  kind: 'measured' | 'implemented' | 'observed' | 'scope';
  sourceUrl?: string;
  caveat?: string;
};

type Project = {
  slug: string;
  title: string;
  oneLine: string;
  role: string;
  collaborators?: { name: string; role?: string; url?: string }[];
  status: 'active' | 'complete' | 'prototype' | 'reproduction';
  scope: string[];
  dates: string;
  technologies: string[];
  repoUrl?: string;
  branch?: string;
  demoUrl?: string;
  reportUrl?: string;
  heroAsset: string;
  problem: string;
  constraints: string[];
  contributions: string[];
  architecture: string;
  decisions: { decision: string; rationale: string; tradeoff: string }[];
  evaluation: string;
  evidence: Evidence[];
  limitations: string[];
  lessons: string[];
  nextSteps: string[];
};
```

Every page should contain, in this order:

1. One-line outcome
2. Role, dates, collaborators and scope
3. Problem and constraints
4. Architecture diagram
5. Personal contributions
6. Important decisions and trade-offs
7. Evaluation method
8. Results with provenance
9. Failure, correction or limitation
10. Screenshots/demo
11. Links to code, report and relevant commits

## Interactive features

Use interaction to reveal evidence, not as decoration.

### Add

- **Project filters:** Research, distributed systems, edge AI, computer vision, data engineering, reproduction.
- **Architecture explorer:** Accessible tabs or buttons that highlight one subsystem while retaining a static full-diagram fallback.
- **Evidence drawer:** Clicking a metric reveals configuration, hardware, source commit and caveat.
- **Experiment timeline:** For FedLearn, show hypothesis → run → finding → correction/retraction.
- **Before/after debugger:** For the ExecuTorch fix, show the small patch and loss behavior with text alternatives.
- **Command palette:** Navigate pages and project tags; it must not replace standard navigation.
- **Static demo clips:** Optimized WebM/MP4 with poster images, captions and no autoplay audio.
- **Theme switcher:** Respect system preference and persist choice.
- **Copyable commands:** Only for tested setup/demo commands.

### Avoid

- Cursor-following glow
- Card tilt
- Magnetic buttons
- Continuous particle/orb animation
- Animated counters
- Scroll hijacking
- A chatbot as the primary navigation mechanism
- Live GitHub API dependence for core content
- Exposing any API key through frontend build variables

If a chatbot is retained later, place it behind a server-side proxy with rate limiting, origin controls and a constrained corpus. Label generated answers and provide source links.

## Visual system

Direction: **technical editorial**, not cyberpunk.

- Warm off-white and charcoal surfaces with one teal accent.
- Editorial sans for display, readable sans for body, monospace only for metadata and code.
- Strong spacing, thin separators and real project images.
- Minimal shadows and gradients.
- Maximum content width around 72–80 rem; readable prose width around 65–72 characters.
- Use diagrams, screenshots, experiment plots and code excerpts as primary visual material.
- Preserve dark mode, but design light mode first.

## Accessibility

- Semantic landmarks and heading hierarchy.
- Real anchors for navigation and project cards; real buttons for actions.
- Keyboard-operable mobile menu, tabs, drawers and command palette.
- Visible `:focus-visible` treatment.
- Skip link.
- Descriptive alternative text and captions.
- Sufficient contrast.
- `prefers-reduced-motion` must remove all nonessential movement, not merely smooth scrolling.
- Focus trap, Escape handling and focus return for dialogs.
- Test with axe and keyboard-only navigation.

## Engineering plan

The existing React/Vite codebase can be retained to minimize migration. Recommended additions:

- React Router with static-compatible GitHub Pages fallback, or pre-rendered route generation.
- MDX or typed TypeScript content collection.
- Mermaid rendered at build time or SVG diagrams checked into the project.
- Lightweight motion only where necessary.
- Local assets with responsive images.
- No large generic UI library unless a component genuinely requires it.

Add scripts/gates for:

- TypeScript check
- ESLint
- Prettier check
- Unit tests
- Playwright smoke tests
- axe accessibility checks
- Broken internal/external link check
- Lighthouse CI budgets
- Secret scanning

Deploy production only from `main`; feature branches should use previews or local builds.

## SEO and metadata

- Unique title and description for every project.
- Canonical URL, Open Graph and social card for each route.
- `Person` schema on home/about.
- `SoftwareSourceCode` or `CreativeWork` schema on project pages.
- Sitemap, robots file and descriptive slugs.
- Use full name in visible H1 and metadata.
- Do not dynamically fetch core project descriptions from GitHub at runtime.

## Performance budgets

- No JavaScript required to read primary project content.
- Lazy-load below-fold video and non-critical diagrams.
- Preload only the hero font subset and hero image.
- Avoid shipping chatbot/model SDKs on initial load.
- Establish Lighthouse and Core Web Vitals baselines; optimize LCP, CLS and interaction responsiveness.

## Acceptance criteria

- No secret or model key appears in the browser bundle.
- Every visible number has evidence or a caveat.
- Mobile navigation is complete.
- All core flows work by keyboard.
- Reduced-motion mode removes nonessential animation.
- Every selected project has a dedicated route and real visual evidence.
- Broken links fail CI.
- At least one test covers every route.
- Production deploys only from `main`.
- The homepage communicates role, strongest project and contact path without scrolling on a common laptop viewport.
- Practice/empty repositories never appear in selected work.
