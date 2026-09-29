# SlideSpeak — Work Review

> Evidence basis: public repository history and tree were inspected on 29 September 2026, selecting the newest substantive branch rather than assuming the default branch was authoritative. Uploaded work-context documents were treated as detailed evidence and corrected against newer public branches where available. Claims below intentionally distinguish implemented code, measured results, stated intentions, and unsupported assertions.

## Verdict

A useful document-intelligence prototype that combines a deterministic baseline with optional local multimodal analysis. Its best story is the hybrid decision to reserve expensive visual reasoning for complex slides; its main gap is evaluation.

## Scale and ownership

- Branch: `main`, head `535e9de`.
- 53 tracked files, four test-related paths and fourteen Markdown documents.
- The public history visible in the snapshot is effectively one initial project commit; no CI.

## Work performed

- Extracted text and images from PDF slides with PyMuPDF.
- Segmented transcripts and aligned segments to slides using TF-IDF and cosine similarity.
- Added heuristics to identify visually complex slides and route them to local LLaVA/Ollama analysis.
- Generated annotations and composed them into extended PDF margins.
- Added CLI and FastAPI surfaces, with frontend work described as in development.

## Strongest evidence

The deterministic text-alignment path provides a low-cost baseline, while visual analysis is conditional rather than mandatory. This is a sensible latency/privacy architecture for lecture material.

## Limitations

- No gold alignment dataset, benchmark or latency/quality comparison.
- Documentation acknowledges weak entity-query precision and missing rich metadata.
- The frontend is not complete.
- Local multimodal support depends heavily on environment and model availability.
- One-commit history does not show iterative validation.

## Repository actions

1. Build a small gold set of lecture timestamps, slide assignments and annotation quality labels.
2. Compare TF-IDF, embeddings and hybrid VLM routing for accuracy, latency and memory.
3. Add a screenshot/demo PDF and one-command sample.
4. Add CI and privacy documentation for local versus cloud modes.

## Short copy

**Card:** A local document-intelligence pipeline aligning lecture transcripts to slides, selectively invoking a vision-language model for complex diagrams and producing annotated PDFs.
