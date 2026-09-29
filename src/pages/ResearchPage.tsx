import { Link } from 'react-router';
import { Seo } from '../components/Seo';

const THEMES = [
  {
    title: 'Federated Optimization & System Correctness',
    description:
      'Designing federated-learning algorithms (FedAvg, FedProx, FedAdam, FedYogi, DeComFL) and verifying them end-to-end against established frameworks. Cross-validating custom implementations against Flower at float32-scale equivalence.',
    projectLink: '/work/fedlearn-platform',
  },
  {
    title: 'Privacy, Robust Aggregation & Threat Modeling',
    description:
      'Implementing central differential privacy with a from-scratch Rényi DP accountant (validated against Opacus across 154 sampling orders), Byzantine-robust aggregators (coordinate-wise median, trimmed mean, Krum, Bulyan), and Secure Aggregation protocols.',
    projectLink: '/work/fedlearn-platform',
  },
  {
    title: 'On-Device & Heterogeneous Training',
    description:
      'Running native training on Apple Silicon, NVIDIA/x86, Jetson ARM64, and physical Android handsets via ExecuTorch. Diagnosing runtime kernel bugs that cause silent convergence failures on mobile hardware.',
    projectLink: '/work/executorch-maxpool-fix',
  },
  {
    title: 'Reproducible Empirical Methodology & Negative Results',
    description:
      'Building seeded, provenance-rich benchmark infrastructure. Transparently documenting failures, corrections, and mismatches — including DP utility collapse, reversed tuning conclusions, and reproduction divergences.',
    projectLink: '/work/heatwaves-reproduction',
  },
];

export function ResearchPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <Seo
        title="Research"
        description="Research themes in federated learning, privacy-preserving computation, on-device training, and reproducible empirical methodology."
        path="/research"
      />
      <h1
        className="font-display text-3xl font-bold tracking-tight mb-4"
        style={{ color: 'var(--text)' }}
      >
        Research
      </h1>
      <p className="mb-12 text-sm leading-relaxed" style={{ color: 'var(--muted-custom)', maxWidth: 'var(--prose-width)' }}>
        My research connects machine-learning theory to working distributed
        infrastructure. I focus on federated learning, privacy-preserving
        computation, and empirical rigor across heterogeneous hardware.
      </p>

      <div className="space-y-6">
        {THEMES.map((theme) => (
          <div
            key={theme.title}
            className="rounded-md p-6"
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-custom)',
            }}
          >
            <h3 className="font-display font-semibold mb-3" style={{ color: 'var(--text)' }}>
              {theme.title}
            </h3>
            <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--muted-custom)' }}>
              {theme.description}
            </p>
            <Link
              to={theme.projectLink}
              className="text-sm underline underline-offset-2"
              style={{ color: 'var(--accent-teal)' }}
            >
              View related work →
            </Link>
          </div>
        ))}
      </div>

      <div
        className="mt-10 border-l-2 pl-4 py-1 text-sm italic"
        style={{
          borderColor: 'var(--accent-teal)',
          color: 'var(--muted-custom)',
        }}
      >
        In all my work, corrections and negative results are retained rather
        than hidden. I believe transparent documentation of what didn't work is
        as valuable as reporting what did.
      </div>
    </div>
  );
}
