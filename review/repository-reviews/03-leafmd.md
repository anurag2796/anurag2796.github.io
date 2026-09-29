# LeafMD — Work Review

> Evidence basis: public repository history and tree were inspected on 29 September 2026, selecting the newest substantive branch rather than assuming the default branch was authoritative. Uploaded work-context documents were treated as detailed evidence and corrected against newer public branches where available. Claims below intentionally distinguish implemented code, measured results, stated intentions, and unsupported assertions.

## Verdict

A well-framed edge-computer-vision project whose intellectually strongest element is domain shift from laboratory imagery to field imagery. The code asks the right evaluation question, but the repository does not preserve the result needed to answer it.

## Branch and scale

- Review branch: `fix/pipeline-updates`, head `1e93a2c`; `main` contains only the early one-commit state.
- Nine commits, about 4,699 Python lines, five audited test files and a twelve-page wiki.
- Coursework context: Advanced Computer Vision.

## Work performed

- Structured the project as an installable `leafmd` package with CLI, trainer, dataset/configuration layer, exporter, model registry and FastAPI inference surface.
- Used PlantVillage laboratory images and PlantDoc field images to make cross-domain resilience the central problem.
- Implemented a dedicated domain-gap evaluator, curriculum training, pseudo-labeling, custom augmentation, CLAHE, test-time augmentation and grid search.
- Compared YOLO11n with a newer NMS-free YOLO26n path rather than accepting novelty as evidence.
- Added per-class confusion-matrix analysis, INT8 export and an MPS safety layer that can detect numerical corruption and fall back to CPU.
- Exposed CLAHE/TTA as user-facing quality-versus-latency choices.

## Strongest evidence

The repository recognizes that excellent in-domain accuracy on PlantVillage does not establish usefulness in field conditions. A dedicated `evaluate_gap.py`, PlantDoc preprocessing and techniques targeted at illumination/background shift show correct problem formulation.

## Limitations

- No committed mAP, accuracy, per-class, latency, model-size or domain-gap outputs.
- README statements such as "43% faster" or ">95% accuracy" are not linked to this project's measurement artifacts and should be removed or explicitly attributed upstream.
- iOS is an export target, not a demonstrated physical-device deployment.
- No CI and thin tests.
- The complete work lives on a misleadingly named non-default branch.

## Best portfolio story

Present LeafMD as **an investigation of deployment-time domain shift**, not as an accuracy claim. The most valuable future artifact is a table comparing PlantVillage-only, mixed-domain, curriculum, CLAHE, pseudo-labeling and TTA configurations on a held-out PlantDoc split.

## Repository actions

1. Merge the complete branch and make it default.
2. Freeze a leakage-safe train/validation/test protocol.
3. Commit generated evaluation summaries and confusion matrices.
4. Measure CoreML/INT8 latency, size and quality on a named physical device.
5. Add CI for data contracts, transforms, export and API inference.

## Short copy

**Card:** An offline plant-disease detection pipeline investigating the gap between controlled PlantVillage images and real PlantDoc field conditions through curriculum learning, augmentation, pseudo-labeling and edge-oriented export.
