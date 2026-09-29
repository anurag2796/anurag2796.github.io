# Prompt — Portfolio Accuracy and Quality Audit

Audit the completed site against every document in this package.

Run two independent passes.

## Pass A — Claim integrity

For every page, extract all:

- Numbers
- Performance claims
- Deployment claims
- Ownership claims
- Dataset/hardware claims
- "Production", "real-time", "open-source", "secure" and "state-of-the-art" language

Map each to a repository review and source URL. Classify it as verified, scoped-but-needs-caveat, unsupported or contradictory. Remove or correct unsupported claims. Confirm the site links to the newest substantive branch/canonical repository.

## Pass B — Product quality

Check:

- All routes and links
- Responsive behavior at 320, 375, 768, 1024 and 1440 px
- Keyboard navigation
- Focus order and visible focus
- Screen-reader names
- Reduced motion
- Color contrast
- Heading hierarchy
- Image alternative text and captions
- Lighthouse performance/accessibility/SEO
- No secrets in source or built bundle
- No runtime dependence on GitHub for core content
- Production deploy limited to `main`

Produce a table of failures with severity, file, remediation and retest status. Fix all critical/high issues and rerun the checks. Do not mark the audit complete while any critical/high item remains.
