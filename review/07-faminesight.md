# FamineSight — Work Review

> Evidence basis: public repository history and tree were inspected on 29 September 2026, selecting the newest substantive branch rather than assuming the default branch was authoritative. Uploaded work-context documents were treated as detailed evidence and corrected against newer public branches where available. Claims below intentionally distinguish implemented code, measured results, stated intentions, and unsupported assertions.

## Verdict

An ambitious humanitarian ML pipeline with unusually broad data integration and a full API/dashboard surface. It is currently a **research prototype**, not production-ready: the repository's own audit identifies startup, model-path and feature-dimension defects that can prevent or invalidate inference.

## Scale and ownership

- Branch: `main`, head `ed9ffef`; eight commits, all under Anurag's GitHub identity.
- 102 tracked files: 55 Python files, five notebooks, seventeen PNG figures, seven test-related paths, Docker development configuration and a full report.
- No CI workflow is present.

## Work performed

- Created fetchers for IPC, ACLED, WFP, CHIRPS, NDVI, UNHCR, Somalia shapefiles and FSNAU-related mortality inputs.
- Built preprocessing, Random Forest/XGBoost classification, K-Means/HDBSCAN clustering, association mining and anomaly detection.
- Added FastAPI routes, Pydantic schemas, API-key security, model registry and a Streamlit dashboard.
- Added a hybrid Ollama/Groq narrative layer with guardrails and local-first configuration.
- Packaged data sourcing, notebooks, figures, a LaTeX/PDF research report and Docker-based development deployment.
- Included synthetic-data fallback for development when credentials are unavailable.

## Strongest evidence

The project connects data sourcing, modeling, unsupervised analysis, API serving, narrative generation and reporting in one domain-specific workflow. It also preserves an internal audit rather than hiding known breakage, which is useful evidence of self-review.

## Critical limitations

The committed audit reports several material issues:

- Backend model-path mismatches and a missing XGBoost artifact can block startup.
- Prediction request features, scaler dimensions and model dimensions disagree.
- Some expected clustering, anomaly and association result files are never serialized as the registry expects.
- A false-negative computation uses the wrong confusion-matrix index, a particularly serious issue in a humanitarian risk setting.
- The README's "production-ready" label conflicts with the audit and should be removed immediately.
- Synthetic fallback must never be mixed with real humanitarian conclusions; provenance must be explicit in every output.

## Best portfolio story

Present this as an **audited humanitarian forecasting research prototype** that exposed the integration difficulty of combining sparse, heterogeneous sources—not as a deployed early-warning product.

## Repository actions

1. Resolve every critical audit item before adding features.
2. Create one canonical feature contract shared by training, serialization and inference.
3. Add temporal/geographic validation, leakage tests, uncertainty and calibration.
4. Stamp every model/result with source provenance and clearly label synthetic runs.
5. Add CI and an end-to-end smoke test from fetch fixture through API response.
6. Add an ethics/limitations page covering harm from false positives and false negatives.

## Short copy

**Card:** An audited humanitarian-ML prototype combining conflict, food-price, weather, vegetation, displacement and food-security data into predictive, clustering and anomaly-analysis workflows.
