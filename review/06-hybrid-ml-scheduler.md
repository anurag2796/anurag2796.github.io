# Hybrid ML Scheduler — Work Review

> Evidence basis: public repository history and tree were inspected on 29 September 2026, selecting the newest substantive branch rather than assuming the default branch was authoritative. Uploaded work-context documents were treated as detailed evidence and corrected against newer public branches where available. Claims below intentionally distinguish implemented code, measured results, stated intentions, and unsupported assertions.

## Verdict

A strong systems-simulation project with disciplined service architecture. The Oracle baseline and simultaneous strategy evaluation make the comparison meaningful inside the simulator; absolute runtime, energy and cost claims must not be presented as hardware measurements.

## Scale and ownership

- Branch: `main`, head `fae1b14`, sole branch.
- Twenty-six commits, all Anurag's; about 8,310 Python lines, 2,162 JSX lines, 16 audited test files and 3,667 documentation lines.
- Built through six explicit phases: database, persistence, modular API, performance, observability and security.

## Work performed

- Implemented Round Robin, Random, Greedy, Random Forest, DQN and brute-force Oracle schedulers.
- Ran all strategies over identical synthetic tasks and scored time, modeled energy and modeled dollar cost.
- Persisted Oracle outcomes as ground truth and retrained the Random Forest every fifty tasks.
- Built a layered FastAPI service, repository abstraction, PostgreSQL/Redis integration, WebSocket streaming and React visualizations.
- Added rate limiting, security middleware, health and observability routes.

## Strongest evidence

The brute-force Oracle prevents learned policies from being judged only against weak heuristics. Persisting Oracle labels and learning online creates a coherent feedback loop, while simultaneous evaluation controls task variation inside the simulation.

## Limitations

- No CUDA workloads or physical devices are scheduled; execution is a cost model over generated tasks.
- Energy uses fixed 50 W GPU and 30 W CPU assumptions, and price uses a fixed electricity rate.
- Oracle optimality is bounded by grid resolution and model assumptions.
- A very large log file is committed.
- Tests are not CI-gated.

## Best portfolio story

Describe this as a **heterogeneous scheduling simulator and experimental service**, not a production GPU scheduler. Show regret versus Oracle and sensitivity to cost-model parameters rather than absolute milliseconds.

## Repository actions

1. Rename marketing text from "real-time scheduler" to "real-time scheduling simulator" where needed.
2. Add CI and remove generated logs.
3. Publish regret, convergence and sensitivity studies.
4. Add an optional real benchmark adapter to collect CPU/GPU timing and power data.

## Short copy

**Card:** A live heterogeneous-compute scheduling simulator comparing heuristics, Random Forest and DQN policies against a brute-force Oracle, with online retraining and WebSocket observability.
