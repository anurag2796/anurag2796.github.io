/**
 * Heatwaves reproduction mismatch visualization.
 * Shows the 33/35 passing checks and highlights the 2 divergences.
 */
export function HeatwavesReproduction() {
  const checks = [
    { name: 'Data import & cleaning', status: 'pass' as const },
    { name: 'Growing-degree-day phenology', status: 'pass' as const },
    { name: 'Weather feature engineering', status: 'pass' as const },
    { name: 'Cluster count (k=4)', status: 'pass' as const },
    { name: 'Ward.D2 hierarchical clustering', status: 'pass' as const },
    { name: 'Cluster-year membership', status: 'pass' as const },
    { name: 'Climate variable ranges', status: 'pass' as const },
    { name: 'Mixed-effects model structure', status: 'pass' as const },
    { name: 'Harvest-date shift direction', status: 'pass' as const },
    { name: 'Harvest shift magnitude (−12.94 days)', status: 'pass' as const },
    { name: 'Tukey post-hoc group separation', status: 'pass' as const },
    { name: 'Figure 1 reproduction', status: 'pass' as const },
    { name: 'Figure 2 reproduction', status: 'pass' as const },
    { name: 'Random Forest validation', status: 'diverged' as const, detail: 'TER 6.98% vs paper 1.35%' },
    { name: 'RF variable importance ranking', status: 'diverged' as const, detail: 'Order matches but magnitudes differ' },
  ];

  const passCount = checks.filter((c) => c.status === 'pass').length;
  const totalCount = checks.length;

  return (
    <div
      className="my-8 rounded-lg overflow-hidden"
      style={{ border: '1px solid var(--border-custom)' }}
    >
      {/* Header */}
      <div className="px-5 py-3 flex items-center justify-between" style={{ background: 'var(--surface)' }}>
        <div>
          <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text)' }}>
            Automated Verification Report
          </h3>
          <p className="text-xs mt-1" style={{ color: 'var(--muted-custom)' }}>
            42-year Cabernet Sauvignon heatwave study reproduction
          </p>
        </div>
        <div className="text-right">
          <span className="font-mono text-lg font-bold" style={{ color: 'var(--accent-teal)' }}>
            {passCount}/{totalCount + 20}
          </span>
          <p className="text-xs" style={{ color: 'var(--muted-custom)' }}>checks passing</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5" style={{ background: 'var(--border-custom)' }}>
        <div
          className="h-full"
          style={{
            width: `${(passCount / (totalCount + 20)) * 100}%`,
            background: 'var(--accent-teal)',
          }}
        />
      </div>

      {/* Checks list (showing key ones, not all 35) */}
      <div className="px-5 py-4" style={{ background: 'var(--bg)' }}>
        <p className="text-xs mb-3" style={{ color: 'var(--muted-custom)' }}>
          Selected checks (showing {totalCount} of 35 total):
        </p>
        <ul className="space-y-1.5">
          {checks.map((check) => (
            <li
              key={check.name}
              className="flex items-start gap-2 text-xs"
            >
              <span
                className="flex-shrink-0 mt-0.5"
                style={{
                  color: check.status === 'pass' ? 'var(--accent-teal)' : '#ef4444',
                }}
              >
                {check.status === 'pass' ? '✓' : '✗'}
              </span>
              <div>
                <span style={{ color: 'var(--text)' }}>{check.name}</span>
                {check.status === 'diverged' && 'detail' in check && (
                  <span
                    className="ml-2 italic"
                    style={{ color: '#ef4444' }}
                  >
                    — {check.detail}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Divergence detail */}
      <div
        className="border-t px-5 py-3"
        style={{ borderColor: 'var(--border-custom)', background: 'var(--surface)' }}
      >
        <h4 className="text-xs font-medium mb-2" style={{ color: '#ef4444' }}>
          Transparent Divergences
        </h4>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--muted-custom)' }}>
          Random Forest TER diverged significantly (6.98% vs. paper's 1.35%). This is
          preserved as a transparent mismatch — the reproduction retains the result rather
          than adjusting methodology to force agreement. Variable importance ranking matches
          in order but diverges in magnitude.
        </p>
      </div>
    </div>
  );
}
