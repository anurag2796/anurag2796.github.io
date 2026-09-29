# TigerResearchBuddy — Work Review

> Evidence basis: public repository history and tree were inspected on 29 September 2026, selecting the newest substantive branch rather than assuming the default branch was authoritative. Uploaded work-context documents were treated as detailed evidence and corrected against newer public branches where available. Claims below intentionally distinguish implemented code, measured results, stated intentions, and unsupported assertions.

## Verdict

A strong applied RAG and local-AI project with real deployment work. Its differentiator is not simply "chat with documents"; it combines vector retrieval, knowledge-graph traversal, research crawling, VLM-assisted document extraction, faculty matching and local inference, and it was hardened for a Jetson Orin public demonstration.

## Branch and ownership

- Review branch: `dev`, head `7e39237`, not default `main`.
- `dev` contains 55 commits; 52 are Anurag's across two identities and three are an automated agent's.
- A separate Jules branch contains conversational memory, hybrid-retrieval refactoring, entity extraction and PDF-distiller changes absent from `dev`; no branch currently contains the whole intended system.
- Audited footprint: 22,695 Python lines, 1,841 React/TypeScript lines, 37 test files and 10,428 documentation lines.

## Work performed

- Built a hybrid RAG flow that expands a query, retrieves from both a vector store and a constructed knowledge graph, merges contexts and generates with Ollama or Gemini.
- Implemented RIT-focused research crawling, paper download and a vision crawler.
- Iterated document extraction into a VLM-validated DeepDistiller pipeline.
- Created knowledge-graph builder, analytics, mining and export tooling.
- Built faculty/research matching and idea-impact analysis, including Sustainable Development Goal alignment.
- Added three assistant modes—encouraging, analytical and critical—through distinct prompting behavior.
- Treated NVIDIA Jetson Orin as a first-class deployment target, adding hardware-aware processing, CUDA-library setup, profiles, path handling and a deployment playbook.
- Used post-mortems followed by categorized fixes and regression tests after pipeline failures.

## Strongest evidence

The best engineering signal is the operational loop: document a failed run, classify failure categories, fix each one, then pin them with tests. The Jetson work also proves adaptation to a constrained edge environment rather than an untested `arm64` checkbox.

## Limitations

- Retrieval effectiveness is not backed by a committed gold query set or Recall@k, MRR, NDCG or answer-quality benchmark.
- Default `main` is substantially behind the engineering branch.
- Valuable functionality is stranded on an unmerged agent branch.
- There is no CI despite substantial tests.
- The project is proprietary after the August licensing change; do not call it open source.
- Large historical data churn and repository size obscure the hand-written implementation.

## Best portfolio story

Lead with **local-first research discovery on edge hardware**, not generic RAG. Show the hybrid retrieval architecture, one real research-discovery workflow, an Orin deployment clip and an honest evaluation plan.

## Repository actions

1. Reconcile `dev` with the valuable Jules branch, test, then make the unified branch default.
2. Move datasets/indexes out of Git and document reproducible acquisition.
3. Build a held-out evaluation set covering faculty lookup, topic discovery, entity queries and multi-hop graph questions.
4. Report retrieval and answer metrics plus latency on Mac and Orin.
5. Add CI and one-command demo data.
6. Align licensing text across all branches.

## Short copy

**Card:** A local-first RIT research-discovery system combining vector retrieval, knowledge-graph traversal and VLM-validated document extraction, deployed on NVIDIA Jetson Orin for a public demo.

**Honest differentiator:** The project demonstrates ingestion, extraction, structured knowledge, retrieval, generation and edge deployment—not merely an LLM UI.
