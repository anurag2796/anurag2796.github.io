import { Link } from 'react-router';
import { Seo } from '../components/Seo';

const THEMES = [
  {
    icon: '🔗',
    title: 'Federated Optimization & System Correctness',
    description: 'Implementing federated-learning strategies and testing their behavior. Recorded FedAvg checks cover weighted aggregation and selected training trajectories against Flower.',
    metric: { value: '200', label: 'aggregation trials verified' },
    projectLink: '/work/fedlearn-platform',
  },
  {
    icon: '🔒',
    title: 'Privacy, Robust Aggregation & Threat Modeling',
    description: 'Central differential privacy with a from-scratch Rényi DP accountant, Byzantine-robust aggregators, and Secure Aggregation protocols.',
    metric: { value: '5', label: 'robust aggregation strategies' },
    projectLink: '/work/fedlearn-platform',
  },
  {
    icon: '📱',
    title: 'On-Device & Heterogeneous Training',
    description: 'Running native training on Apple Silicon, NVIDIA/x86, Jetson ARM64, and physical Android handsets via ExecuTorch. Diagnosing runtime kernel bugs.',
    metric: { value: '291→0', label: 'NaN steps after kernel fix' },
    projectLink: '/work/executorch-maxpool-fix',
  },
  {
    icon: '📊',
    title: 'Reproducible Empirical Methodology',
    description: 'Building seeded, provenance-rich benchmark infrastructure. Transparently documenting failures, corrections, and mismatches.',
    metric: { value: '33/35', label: 'analytical checks passing' },
    projectLink: '/work/heatwaves-reproduction',
  },
];

export function ResearchPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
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
        infrastructure. I focus on federated learning, privacy,
        and empirical rigor across heterogeneous hardware.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {THEMES.map((theme) => (
          <div
            key={theme.title}
            className="research-theme-card p-6 rounded-xl flex flex-col"
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border-custom)',
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent-teal)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-custom)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">{theme.icon}</span>
              <h3 className="font-display font-semibold text-base" style={{ color: 'var(--text)' }}>
                {theme.title}
              </h3>
            </div>
            <p className="text-sm leading-relaxed flex-1" style={{ color: 'var(--muted-custom)' }}>
              {theme.description}
            </p>
            <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--border-custom)' }}>
              <div className="font-mono text-2xl font-bold" style={{ color: 'var(--accent-teal)' }}>
                {theme.metric.value}
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--muted-custom)' }}>
                {theme.metric.label}
              </div>
            </div>
            <Link
              to={theme.projectLink}
              className="text-sm underline mt-3"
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
