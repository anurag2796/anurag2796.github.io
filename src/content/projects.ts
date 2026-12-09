import { evidenceUrls, researchEvidence } from './researchEvidence';
import { Project } from '../types/content';

export const projects: Project[] = [
  {
    slug: 'fedlearn-platform',
    title: 'FedLearn Platform',
    oneLine: 'A custom, full-stack federated-learning platform connecting web, desktop, Docker and native mobile clients to a PyTorch/gRPC runtime, with reproducible experiments across heterogeneous hardware.',
    role: 'Primary Architect',
    collaborators: [{ name: 'Chinmay Lokare', role: 'Early-stage contributions' }],
    status: 'active',
    scope: ['research platform'],
    dates: 'Aug 2024 – Present',
    technologies: ['Java', 'Spring Boot', 'Python', 'PyTorch', 'TypeScript', 'React', 'React Native', 'Electron', 'C++', 'Docker', 'gRPC', 'GitHub Actions'],
    repoUrl: 'https://github.com/Learning-Optimization-Group/FedLearn-Platform',
    branch: '006c6e1',
    reportUrl: '/evidence/multidevice-fedavg.json',
    problem: 'FL research code often stops at an algorithm notebook and obscures deployment, security, heterogeneity and reproducibility.',
    constraints: ['Security', 'Heterogeneous hardware'],
    contributions: [
      'Designed and primarily implemented an end-to-end FL platform whose algorithms, orchestration, transports, clients, security model and experiments are custom and testable across Java, Python, TypeScript and C++.',
      'Verified a from-scratch RDP accountant against Opacus.',
      'Built seeded, provenance-rich benchmark infrastructure across Apple Silicon, NVIDIA/x86, Jetson ARM64 and a physical Android handset.',
      'Closed security defects through numbered tickets and regression tests, including authorization, token-boundary and resource-exhaustion issues.'
    ],
    architecture: 'Seven-surface federated-learning platform spanning Spring Boot, PyTorch/gRPC, React, Electron, Docker and React Native/C++.',
    decisions: [
      { decision: 'Custom FL core instead of Flower', rationale: 'Needed tight control over custom strategies like DeComFL and in-process simulator sharing identical objects.', tradeoff: 'Increased maintenance burden over delegating FL semantics to an existing framework.' },
      { decision: 'gRPC for model transfer', rationale: 'Typed messages and streaming support model transfer; safetensors encoding, hashes and version checks are separate application contracts.', tradeoff: 'Requires generated clients and more specialized debugging than REST/JSON.' },
      { decision: 'Spring Boot orchestrator', rationale: 'Uses the Java ecosystem for an application-specific access model, web authentication and versioned database migrations.', tradeoff: 'Introduces a Java service dependency in an otherwise Python/JS-heavy ecosystem.' }
    ],
    evaluation: 'Recorded FedAvg checks compare 200 weighted aggregations and training trajectories against Flower 1.20.0. A separate run completed 10 FedAvg rounds across three physical computers. Inspect the excerpts below for configurations and limits.',
    evidence: [
      { label: 'Physical-device run', value: '3 computers · 10 rounds', kind: 'measured', sourceUrl: evidenceUrls.cluster, caveat: 'One LAN, one seed, small CNN, IID CIFAR-10; phone excluded. Development transport without TLS or client token authentication.' },
      { label: 'FedAvg vs Flower', value: '≤ 2.39 × 10⁻⁷ aggregation difference', kind: 'measured', sourceUrl: evidenceUrls.flower, caveat: '200 weighted aggregation trials; recorded tolerance 10⁻⁶. FedAvg only.' },
      { label: 'Simulator capacity', value: '5,000 configured clients', kind: 'measured', sourceUrl: evidenceUrls.simulator, caveat: 'Tiny 8→4 linear model on CPU; 10% participation, 20 rounds, three seeds. Not 5,000 networked devices.' },
      { label: 'DP utility', value: '48.7–49.2% with DP; 57.9% without', kind: 'measured', sourceUrl: evidenceUrls.privacy, caveat: 'SST-2, eight clients, 10 rounds, one seed; ε = 1, 4, 8. Specific to this configuration.' },
    ],
    limitations: [
      'DP utility approached chance in the recorded eight-client SST-2 experiment; this is not a general verdict on differential privacy',
      'Not all gRPC transport is TLS by default',
      'Simulator capacity does not equal real distributed deployment capacity',
      'Federation-over-Text is not validated (no LLM has run through its backend)'
    ],
    lessons: [
      'The eight-client SST-2 run shows why privacy experiments must report utility alongside the privacy budget.',
      'Tuning reversal: a zeroth-order-versus-first-order conclusion was reversed after tuning both arms properly.',
      'FedAvg agreement with Flower supports the tested configurations; it does not establish equivalence for every strategy.'
    ],
    nextSteps: [
      'Enforce TLS by default across all gRPC transport deployments.',
      'Validate Federation-over-Text by running an actual LLM through the backend.',
      'Expand real distributed deployment capacity testing beyond simulator limits.'
    ]
  },
  {
    slug: 'tiger-research-buddy',
    title: 'TigerResearchBuddy',
    oneLine: 'A local-first RIT research-discovery system combining vector retrieval, knowledge-graph traversal and VLM-validated document extraction, deployed on NVIDIA Jetson Orin for a public demo.',
    role: 'Developer',
    status: 'prototype',
    scope: ['RAG', 'Knowledge Graph'],
    dates: '2026',
    technologies: ['Python', 'React', 'TypeScript', 'Ollama', 'Gemini'],
    repoUrl: 'https://github.com/anurag2796/tiger_research_buddy',
    branch: '7e39237',
    problem: 'Generic RAG lacks structural connection, hardware constraints awareness, and verifiable knowledge retrieval for complex research papers.',
    constraints: ['Jetson Orin deployment constraints'],
    contributions: [
      'Built a hybrid RAG flow that expands a query, retrieves from both a vector store and a constructed knowledge graph, merges contexts and generates with Ollama or Gemini.',
      'Implemented RIT-focused research crawling, paper download and a vision crawler.',
      'Iterated document extraction into a VLM-validated DeepDistiller pipeline.',
      'Treated NVIDIA Jetson Orin as a first-class deployment target, adding hardware-aware processing, CUDA-library setup, profiles, path handling and a deployment playbook.'
    ],
    architecture: 'Hybrid RAG combining vector retrieval and knowledge-graph traversal, VLM-assisted document extraction, edge local inference.',
    decisions: [
      { decision: 'Jetson Orin target', rationale: 'Proves adaptation to a constrained edge environment for local-first discovery.', tradeoff: 'Requires hardware-aware processing and CUDA-library setup not needed for cloud deployments.' },
      { decision: 'Hybrid RAG over pure vector', rationale: 'Combining vector retrieval with knowledge-graph traversal allows structural connection and verifiable retrieval.', tradeoff: 'Higher complexity in ingestion and maintaining both graph and vector indexes.' }
    ],
    evaluation: 'Operational loop with failure documentation, classification, and regression tests. Successfully tested on constrained edge environment (Jetson Orin).',
    evidence: [
      { label: 'Crawling Pipeline', value: 'RIT-focused research crawling', kind: 'implemented' },
      { label: 'Deployment', value: 'Jetson Orin hardware', kind: 'implemented' }
    ],
    limitations: [
      'Retrieval and answer quality have not been quantified with a held-out benchmark',
      'Not open source (proprietary license)',
      'Some functionality remains on separate development branches',
      'No CI'
    ],
    lessons: [
      'Operational loop discipline (document failure, classify, fix, regression test) is crucial for complex ML pipelines.',
      'Treating edge hardware as a first-class target requires dedicated profiles and deployment playbooks, not just an arm64 build.'
    ],
    nextSteps: [
      'Unify conversational memory and hybrid retrieval changes across development branches.',
      'Build a held-out evaluation set for faculty lookup and multi-hop graph questions to compute MRR/NDCG.',
      'Add CI and one-command demo data, and move datasets out of Git.'
    ]
  },
  {
    slug: 'leafmd',
    title: 'LeafMD',
    oneLine: 'An offline plant-disease detection pipeline investigating the gap between controlled PlantVillage images and real PlantDoc field conditions through curriculum learning, augmentation, pseudo-labeling and edge-oriented export.',
    role: 'Developer',
    status: 'prototype',
    scope: ['Computer Vision', 'Domain Shift'],
    dates: '2026',
    technologies: ['Python', 'FastAPI', 'YOLO11n', 'YOLO26n'],
    repoUrl: 'https://github.com/anurag2796/leafMD',
    branch: '1e93a2c',
    problem: 'Excellent in-domain accuracy on laboratory PlantVillage images does not establish usefulness in real PlantDoc field conditions.',
    constraints: ['Edge-oriented export limits'],
    contributions: [
      'Structured the project as an installable leafmd package with CLI, trainer, dataset/configuration layer, exporter, model registry and FastAPI inference surface.',
      'Implemented a dedicated domain-gap evaluator, curriculum training, pseudo-labeling, custom augmentation, CLAHE, test-time augmentation and grid search.',
      'Compared YOLO11n with a newer NMS-free YOLO26n path.'
    ],
    architecture: 'Installable package with CLI, trainer, dataset/configuration layer, exporter, model registry and FastAPI inference surface.',
    decisions: [],
    evaluation: 'Evaluated cross-domain resilience between PlantVillage and PlantDoc using domain-gap evaluator.',
    evidence: [
      { label: 'Domain Gap Evaluator', value: 'Implemented', kind: 'implemented' },
      { label: 'Export Targets', value: 'INT8, CoreML/iOS', kind: 'implemented', caveat: 'Export target only, not demonstrated physical deployment' }
    ],
    limitations: [
      'No committed mAP, accuracy, per-class, latency, model-size or domain-gap outputs',
      'iOS is an export target only, not a demonstrated physical deployment',
      'No CI and thin tests',
      'Complete work lives on a non-default branch'
    ],
    lessons: [],
    nextSteps: []
  },
  {
    slug: 'smart-betting-system',
    title: 'Smart Betting System',
    oneLine: 'A virtual-money football forecasting pipeline that converts XGBoost probabilities into market-relative edge, risk-controlled Kelly positions, settlement and portfolio analytics.',
    role: 'Developer',
    status: 'prototype',
    scope: ['Forecasting', 'Risk Control'],
    dates: '2026',
    technologies: ['Python', 'XGBoost', 'FastAPI', 'SQLAlchemy', 'Alembic', 'Docker', 'React', 'JSX', 'CSS'],
    repoUrl: 'https://github.com/anurag2796/smart-betting-system',
    branch: '731101e',
    problem: 'Quantitative evaluation of whether predicted probabilities beat a priced market using an automated, risk-controlled pipeline.',
    constraints: ['Virtual money simulation only'],
    contributions: [
      'Built ingestion, feature engineering, XGBoost prediction, market-edge calculation, eligibility filters, Kelly position sizing, scheduled virtual placement, settlement and analytics.',
      'Implemented FastAPI routes, SQLAlchemy persistence, migrations, Docker packaging, operational scripts and a React dashboard.',
      'Added bankroll protection independent of the model\'s recommendation.'
    ],
    architecture: 'Ingestion, prediction, position sizing, virtual placement and settlement pipeline, supported by FastAPI, SQLAlchemy and React.',
    decisions: [],
    evaluation: 'Virtual-money decision pipeline. No real wagers placed.',
    evidence: [
      { label: 'Training Corpus', value: '>16,000 matches', kind: 'reported', caveat: 'Dataset size stated in project context; no training manifest inspected'  },
      { label: 'Execution', value: 'Virtual money only', kind: 'scope' }
    ],
    limitations: [
      'Virtual money only, no bookmaker connection',
      'No committed held-out backtest or realized ROI artifacts',
      'No committed calibration or Brier score artifacts',
      'Kelly sizing unsafe to interpret without calibrated probabilities'
    ],
    lessons: [],
    nextSteps: []
  },
  {
    slug: 'crimecastnyc',
    title: 'CrimeCastNYC',
    oneLine: 'A compact ETL and analytics pipeline for two decades of NYPD 911 data, using Parquet, a partitioned PostgreSQL star schema, vectorized Apriori and classical predictive models.',
    role: 'Developer',
    status: 'prototype',
    scope: ['ETL', 'Analytics', 'Coursework'],
    dates: '2026',
    technologies: ['Pandas', 'PostgreSQL', 'Parquet', 'Python'],
    repoUrl: 'https://github.com/anurag2796/crimeCastNYC',
    branch: '7414e89',
    problem: 'Processing and analyzing two decades of NYPD 911 data to find patterns and predict incident volumes.',
    constraints: [],
    contributions: [
      'Implemented API download, pandas-based cleaning, and loading into a PostgreSQL star schema.',
      'Wrote a vectorized Apriori algorithm and tested it against the MLxtend baseline.',
      'Added logistic regression for priority classification and ridge regression for precinct/hour volume.',
      'Generated time-series, heatmap and prediction visualizations.'
    ],
    architecture: 'Pandas ETL pipeline feeding a partitioned PostgreSQL star schema with Parquet intermediates.',
    decisions: [],
    evaluation: 'End-to-end stage runner for reproducible execution.',
    evidence: [
      { label: 'Database Schema', value: 'Star Schema', kind: 'implemented' },
      { label: 'Processing', value: 'Pandas and PostgreSQL', kind: 'implemented', caveat: 'Pandas used, NOT Spark' }
    ],
    limitations: [
      'Executed path uses Pandas, NOT Spark',
      'Coursework project',
      'No tests, CI, or migrations',
      'No committed analytical outputs or model metrics'
    ],
    lessons: [],
    nextSteps: []
  },
  {
    slug: 'hybrid-ml-scheduler',
    title: 'Hybrid ML Scheduler',
    oneLine: 'A live heterogeneous-compute scheduling simulator comparing heuristics, Random Forest and DQN policies against a brute-force Oracle, with online retraining and WebSocket observability.',
    role: 'Developer',
    status: 'prototype',
    scope: ['Systems Simulation', 'Scheduling'],
    dates: '2026',
    technologies: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'WebSocket', 'React', 'Random Forest', 'DQN'],
    repoUrl: 'https://github.com/anurag2796/hybrid-ml-scheduler',
    branch: 'fae1b14',
    problem: 'Evaluating dynamic scheduling policies (ML vs. heuristics) for heterogeneous compute tasks.',
    constraints: ['Simulated environment only'],
    contributions: [
      'Implemented Round Robin, Random, Greedy, Random Forest, DQN and brute-force Oracle schedulers.',
      'Built a layered FastAPI service, repository abstraction, PostgreSQL/Redis integration, WebSocket streaming and React visualizations.',
      'Persisted Oracle outcomes as ground truth and retrained the Random Forest every fifty tasks.'
    ],
    architecture: 'Layered FastAPI service with PostgreSQL/Redis persistence, WebSocket streaming, and modular scheduling API.',
    decisions: [],
    evaluation: 'Ran all strategies over identical synthetic tasks inside the simulator, measuring regret against the brute-force Oracle.',
    evidence: [
      { label: 'Scheduling Policies', value: 'Implemented 6 policies including Oracle', kind: 'implemented' },
      { label: 'Environment', value: 'Simulator', kind: 'scope', caveat: 'Simulator, not real hardware' }
    ],
    limitations: [
      'SIMULATOR only, not a real hardware scheduler',
      'Energy and cost are modeled using fixed assumptions',
      'Oracle optimality bounded by grid resolution and model assumptions'
    ],
    lessons: [],
    nextSteps: []
  },
  {
    slug: 'faminesight',
    title: 'FamineSight',
    oneLine: 'An audited humanitarian-ML prototype combining conflict, food-price, weather, vegetation, displacement and food-security data into predictive, clustering and anomaly-analysis workflows.',
    role: 'Developer',
    status: 'prototype',
    scope: ['Humanitarian ML', 'Research Prototype'],
    dates: '2026',
    technologies: ['Python', 'XGBoost', 'Random Forest', 'K-Means', 'HDBSCAN', 'FastAPI', 'Streamlit', 'Docker'],
    repoUrl: 'https://github.com/anurag2796/FamineSight',
    branch: 'ed9ffef',
    problem: 'Integrating sparse, heterogeneous data sources to predict and analyze humanitarian risk and food security.',
    constraints: [],
    contributions: [
      'Created fetchers for IPC, ACLED, WFP, CHIRPS, NDVI, UNHCR, Somalia shapefiles and FSNAU-related mortality inputs.',
      'Built preprocessing, Random Forest/XGBoost classification, K-Means/HDBSCAN clustering, association mining and anomaly detection.',
      'Added FastAPI routes, Pydantic schemas, API-key security, model registry and a Streamlit dashboard.'
    ],
    architecture: 'API and dashboard over models trained on combined heterogeneous humanitarian data sources.',
    decisions: [],
    evaluation: 'Preserved an internal audit documenting integration difficulties and integration state.',
    evidence: [
      { label: 'Integration', value: 'Multiple data sources fetched', kind: 'implemented' }
    ],
    limitations: [
      'NOT production-ready',
      'False-negative calc bug exists (wrong confusion-matrix index)',
      'Backend model-path mismatches and missing XGBoost artifact can block startup',
      'Prediction request features, scaler dimensions and model dimensions disagree'
    ],
    lessons: [],
    nextSteps: []
  },
  {
    slug: 'heatwaves-reproduction',
    title: 'Heatwaves Reproduction',
    oneLine: 'A transparent R reproduction of a 42-year heatwave-and-viticulture study, with an automated 35-check verification framework and explicit reporting of matches and divergences.',
    role: 'Developer',
    status: 'reproduction',
    scope: ['Reproduction', 'Data Science'],
    dates: '2026',
    technologies: ['R', 'Markdown'],
    repoUrl: 'https://github.com/anurag2796/heatwaves-reproduction',
    branch: 'a57d18b',
    problem: 'Reproducing a complex 42-year Cabernet Sauvignon heatwave analysis from original literature.',
    constraints: [],
    contributions: [
      'Implemented data cleaning, growing-degree-day phenology, weather-feature engineering, Ward.D2 hierarchical clustering, Random Forest validation, mixed-effects modeling, Tukey post-hoc analysis, figures and an automated verification report.',
      'Refactored shared R utilities and standardized terminology and graphics.',
      'Switched to unconditional linear mixed models with block-level random intercepts to align with the source methodology.'
    ],
    architecture: 'R-based eight-stage pipeline with generated figures and outputs.',
    decisions: [],
    evaluation: 'The supplied review reports 33 of 35 analytical checks passing (94%). The underlying verification report has not been independently inspected for this website.',
    evidence: [
      { label: 'Reported analytical checks', value: '33/35', kind: 'reported', sourceUrl: '/evidence/heatwaves-review.json', caveat: 'From the supplied review; underlying report not independently inspected' },
      { label: 'Reported RF TER', value: '6.98%', kind: 'reported', sourceUrl: '/evidence/heatwaves-review.json', caveat: 'Review reports a mismatch with the paper’s 1.35%' },
      { label: 'Reported harvest shift', value: '−12.94 days', kind: 'reported', sourceUrl: '/evidence/heatwaves-review.json' }
    ],
    limitations: [
      'Reproduction of another study, not original science',
      'Verification tests are analytical checks, not conventional unit tests',
      'Generalizability inherits the source study\'s limited geography and domain'
    ],
    lessons: [],
    nextSteps: []
  },
  {
    slug: 'executorch-maxpool-fix',
    title: 'ExecuTorch Contribution',
    oneLine: 'Diagnosed and prepared a fix for an ExecuTorch max-pooling backward bug that reused stale gradient memory; validated the correction on macOS arm64 and a Snapdragon 845 handset.',
    role: 'Contributor',
    status: 'complete',
    scope: ['Open Source Contribution', 'Debugging'],
    dates: '2026',
    technologies: ['C++'],
    repoUrl: 'https://github.com/anurag2796/executorch',
    branch: '08de8bab5',
    problem: 'ExecuTorch max-pooling backward bug reused stale gradient memory causing NaN loss.',
    constraints: ['Upstream C++ codebase'],
    contributions: [
      'Diagnosed and prepared upstream fix for the max-pooling backward bug (#21686).',
      'Added a zero-initialization before the portable kernel\'s accumulation.',
      'Isolated behavior with identical flags and a single-file change.',
      'Tested a small Conv2d→MaxPool2d→Linear model and five unaffected model controls.'
    ],
    architecture: 'Single-file C++ runtime kernel patch.',
    decisions: [
      { decision: 'Zero-initialize gradient memory', rationale: 'Prevents scatter-add accumulation into stale arena memory.', tradeoff: 'The recorded whole-step median changed from 239.94 ms to 240.09 ms on one handset. This is not an isolated kernel benchmark or a statistically established overhead.' }
    ],
    evaluation: 'Loss on test CNN moved from 2.309544 to 0.003952 with no NaNs. Validated on macOS arm64 and Snapdragon 845.',
    evidence: [
      { label: 'NaN steps', value: '291 → 0 / 300', kind: 'measured', sourceUrl: evidenceUrls.kernel, caveat: 'Fixed-batch CNN training, ExecuTorch 1.3.1, one Snapdragon 845 handset; also checked on macOS arm64.' },
      { label: 'Final handset loss', value: researchEvidence.kernel.device_results.after.last_loss.toFixed(8), kind: 'measured', sourceUrl: evidenceUrls.kernel, caveat: '300 SGD steps on one fixed batch. Not held-out accuracy.' },
      { label: 'Unaffected controls', value: '5 byte-identical curves', kind: 'measured', sourceUrl: evidenceUrls.kernel },
      { label: 'Upstream status', value: 'Closed, unmerged', kind: 'observed', sourceUrl: 'https://github.com/pytorch/executorch/pull/21687', caveat: 'Status checked 29 September 2026; local patch validated separately.' },
    ],
    limitations: [
      'Fork contribution',
      'PR #21687 closed without merging on 15 September 2026; the result is a local patch and upstream submission'
    ],
    lessons: [
      'Zero-initialization patterns in C++ kernels are critical when recycling arena memory across operations.',
      'Testing across hardware targets (macOS arm64 and Snapdragon 845) is necessary to ensure portable kernel correctness.'
    ],
    nextSteps: [
      'Track any future upstream resolution separately from the validated local patch.',
      'Expand validation beyond one handset and one runtime version.'
    ]
  },
  {
    slug: 'dart',
    title: 'dART',
    oneLine: 'An experimental ART-1 neural network modeled as cooperating Scala/Akka actors, exploring asynchronous message passing as an alternative to synchronized tensor execution.',
    role: 'Developer',
    status: 'prototype',
    scope: ['Experiment', 'Neural Algorithms'],
    dates: '2025',
    technologies: ['Scala', 'Akka', 'NumPy'],
    repoUrl: 'https://github.com/anurag2796/dART',
    branch: '4276544',
    problem: 'Exploring whether actor semantics can represent neural dynamics and address asynchronous updates, rather than implementing another tensor model.',
    constraints: [],
    contributions: [
      'Implemented shunting-neuron components, inhibitory fields, F1/F2 layers, orienting subsystem and ART network coordination.',
      'Modeled components as Akka actors communicating asynchronously.',
      'Added a transaction manager, stability tests, console rendering and simple demonstrations.'
    ],
    architecture: 'Asynchronous actor system implementing ART-1.',
    decisions: [],
    evaluation: 'No performance results or benchmarks yet.',
    evidence: [
      { label: 'Architecture', value: 'Asynchronous actor system', kind: 'implemented' }
    ],
    limitations: [
      'Early prototype',
      'No benchmark results establishing advantages over NumPy/PyTorch',
      'No CI'
    ],
    lessons: [],
    nextSteps: []
  }
];
