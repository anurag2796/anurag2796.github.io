# FedLearn Platform — Work Review

> Evidence basis: public repository history and tree were inspected on 29 September 2026, selecting the newest substantive branch rather than assuming the default branch was authoritative. Uploaded work-context documents were treated as detailed evidence and corrected against newer public branches where available. Claims below intentionally distinguish implemented code, measured results, stated intentions, and unsupported assertions.

## Verdict

This is the flagship project and the clearest evidence of senior-level AI systems engineering. It is not merely an FL experiment: it is a seven-surface platform spanning a Spring Boot control plane, a custom Python/PyTorch/gRPC FL framework and runtime, React web UI, Electron desktop client, multi-architecture Docker client, and a React Native/C++ mobile client. The canonical repository was reviewed at `Learning-Optimization-Group/FedLearn-Platform`, branch `main`, head `006c6e1` (16 September 2026), not the stale `main` of the personal fork.

## Attribution and scale

- Current canonical history: 882 commits visible in the complete clone; 828 are under Anurag's Git identities, with 51 under Chinmay Lokare's identities and three environment/placeholder identities.
- Current tree: 1,437 files, approximately 442 test-like paths, six CI workflows, 26 database migrations, and substantial benchmark and research material.
- Earlier audited snapshot (26 August) measured about 138,500 hand-written source lines across nine languages, 369 test files, 41 seeded benchmark harnesses, 731 committed result files, and 23 Flyway migrations. The current branch has continued beyond that snapshot, particularly in secure aggregation, robust aggregation, TLS, mobile integration, dependency security, and CI.
- Honest ownership phrasing: **primary architect and principal implementer**, not sole author.

## What was built

The user built and integrated:

- Custom FedAvg, FedProx, FedAdam/FedYogi and DeComFL strategies rather than delegating FL semantics to Flower or FedML.
- A production coordinator and an in-process simulator sharing the same strategy objects.
- Central differential privacy for an adapter/head channel and a pure-Python RDP accountant.
- Byzantine defenses including coordinate-wise median, trimmed mean, clipping and later Krum/Bulyan work.
- Cross-language, deterministic safetensors transfer with versioning, chunk hashes and a C++ mobile decoder.
- Browser-to-backend-to-Python-server orchestration with live STOMP/WebSocket logs.
- Native on-device training through ExecuTorch and a React Native TurboModule bridge.
- Desktop and Docker orchestration across Apple Silicon, x86/NVIDIA and Jetson ARM64.
- Multi-tenant access control, project visibility, audit events, migration-owned schema, cookie-based web auth and OS-keychain Electron auth.
- Secure aggregation that progressed in September from internal implementation to externally reachable production flows, including cohort freeze, dropout handling and caller-index verification.

## Strongest evidence

This project's best signal is its measurement and correction culture:

- Custom aggregation and trajectories were cross-validated against Flower at float32-scale differences.
- The RDP accountant was checked against Opacus over 154 orders.
- The simulator was measured up to 5,000 in-process clients; this is coordinator/simulator scale, not a claim about 5,000 real networked devices.
- A physical Android handset and multiple compute classes were used, not only host-side proxies.
- Negative and corrected results were retained: DP utility collapse at tested realistic cohort sizes, revised DeComFL communication claims, reversal of a zeroth-order-versus-first-order conclusion after tuning both arms, and scope qualification of backbone findings.
- The research record preserves raw per-run data, provenance, missing cells, failures, retractions and report-generation scripts.

## Best portfolio story

**Problem:** FL research code often stops at an algorithm notebook and obscures deployment, security, heterogeneity and reproducibility.

**Contribution:** Designed and primarily implemented an end-to-end FL platform whose algorithms, orchestration, transports, clients, security model and experiments are custom and testable across Java, Python, TypeScript and C++.

**Proof:** Framework equivalence checks, reproducible harnesses, physical-device runs, CI gates, cross-language golden contracts, security regression tests and preserved negative results.

**Professional signal:** AI systems architecture, empirical rigor, distributed orchestration, security engineering, edge ML and willingness to retract unsupported conclusions.

## Claims safe to publish

- "Primary architect and principal implementer of a seven-surface federated-learning platform spanning Spring Boot, PyTorch/gRPC, React, Electron, Docker and React Native/C++."
- "Implemented custom FL strategies and cross-validated core behavior against Flower; verified a from-scratch RDP accountant against Opacus."
- "Built seeded, provenance-rich benchmark infrastructure across Apple Silicon, NVIDIA/x86, Jetson ARM64 and a physical Android handset."
- "Diagnosed an ExecuTorch max-pooling backward bug while enabling on-device CNN training and prepared a minimal upstream fix."
- "Closed security defects through numbered tickets and regression tests, including authorization, token-boundary and resource-exhaustion issues."

Always attach the scope, benchmark link and hardware/configuration to numerical claims.

## Do not claim

- Do not call Federation-over-Text validated; no LLM has run through its backend.
- Do not interpret simulator capacity as real distributed deployment capacity.
- Do not imply all gRPC transport is TLS by default; TLS exists, but deployment configuration matters.
- Do not market DP as successful utility; its negative result is more credible and interesting.
- Do not call the project solo or omit Chinmay's early-stage contributions.

## Repository actions

1. Make the canonical organization repository the portfolio URL; stop linking to the stale personal-fork `main`.
2. Add a prominent `CONTRIBUTIONS.md` explaining Anurag's scope and collaborators.
3. Publish a concise benchmark index mapping each claim to harness, raw results, generated report, hardware and commit.
4. Add an architecture image optimized for portfolio reading, not only internal documentation.
5. Separate raw measurement artifacts from source using releases or object storage if clone size becomes burdensome.
6. Mark production defaults and research-only paths unambiguously.

## Case-study assets

- Seven-unit architecture diagram.
- Live training dashboard recording.
- Mobile training recording and device details.
- "Claim → experiment → correction" timeline.
- Three small charts: simulator scaling, DP utility/SNR, and tuned first-order versus zeroth-order.
- Security hardening table with issue class, boundary, fix and regression test.

## Short copy

**Card:** A custom, full-stack federated-learning platform connecting web, desktop, Docker and native mobile clients to a PyTorch/gRPC runtime, with reproducible experiments across heterogeneous hardware.

**Case-study lead:** Rather than wrapping an existing framework, this project treats federated learning as a complete systems problem: algorithms, client orchestration, wire formats, access control, secure aggregation, device runtimes and empirical validation all share one tested platform.
