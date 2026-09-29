# Heatwaves Reproduction — Work Review

> Evidence basis: public repository history and tree were inspected on 29 September 2026, selecting the newest substantive branch rather than assuming the default branch was authoritative. Uploaded work-context documents were treated as detailed evidence and corrected against newer public branches where available. Claims below intentionally distinguish implemented code, measured results, stated intentions, and unsupported assertions.

## Verdict

A credible computational-reproducibility project and a useful counterweight to the AI systems work. It demonstrates disciplined statistical reproduction, transparent mismatch reporting and correction of methodology rather than building a new predictive product.

## Branch and ownership

- Review branch: `repro-revisions`, head `a57d18b`, newer and more complete than `main` and `dev`.
- Fourteen commits under Anurag's GitHub identity.
- R-based eight-stage pipeline with 64 tracked files, 18 Markdown documents, generated figures and outputs.

## Work performed

- Reproduced a 42-year, five-site Cabernet Sauvignon heatwave analysis.
- Implemented data cleaning, growing-degree-day phenology, weather-feature engineering, Ward.D2 hierarchical clustering, Random Forest validation, mixed-effects modeling, Tukey post-hoc analysis, figures and an automated verification report.
- Refactored shared R utilities and standardized terminology and graphics.
- Switched to unconditional linear mixed models with block-level random intercepts to align with the source methodology.

## Results preserved by the project

The README reports 33 of 35 automated checks passing (94%), with reproduced estimates including a -12.94-day C1-versus-C3 harvest shift, approximately 36% C2-versus-C3 yield loss and +94.2% malic acid for C1 versus C3. The Random Forest topological error rate is 6.98% versus the paper's 1.35%, which is explicitly shown as a mismatch rather than hidden.

## Strongest evidence

The best signal is transparent divergence: cluster sizes and RF TER do not perfectly match the source, and the repository records those differences. The revision history also shows terminology and methodological corrections rather than preserving an initially convenient analysis.

## Limitations

- It is a reproduction of another study; distinguish original engineering/statistical work from the paper's scientific contribution.
- Verification tests are analytical checks, not conventional unit tests, and no CI runs them automatically.
- Generalizability inherits the source study's limited geography and domain.
- Every headline result should link to its generated artifact and source-paper target.

## Repository actions

1. Add CI that restores dependencies, runs all eight stages and verifies 33/35 or an intentionally updated threshold.
2. Pin the exact data DOI/version and R package lockfile.
3. Add a reproducibility table explaining each two failed checks.
4. Create a one-page visual explaining target, reproduced value and reason for divergence.

## Short copy

**Card:** A transparent R reproduction of a 42-year heatwave-and-viticulture study, with an automated 35-check verification framework and explicit reporting of matches and divergences.
