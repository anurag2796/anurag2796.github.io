import React, { useState } from 'react';

const timelineEvents = [
  {
    id: 'fedavg',
    title: 'Custom FedAvg Validation',
    hypothesis: 'Custom aggregation and trajectories match reference implementations.',
    run: 'Cross-validated Custom FedAvg against Flower.',
    finding: 'Float32-scale equivalence confirmed.',
    negative: false,
    details: 'Custom FedAvg, FedProx, FedAdam/FedYogi, and DeComFL strategies were implemented from scratch. To ensure correctness, they were cross-validated against the standard Flower framework, confirming equivalence at the float32 scale.'
  },
  {
    id: 'rdp',
    title: 'RDP Accountant Verification',
    hypothesis: 'Custom pure-Python RDP accountant tracks privacy loss accurately.',
    run: 'Validated against Opacus across 154 sampling orders.',
    finding: 'Implementation verified correct.',
    negative: false,
    details: 'A central differential privacy adapter and pure-Python RDP accountant were built from scratch and checked against Opacus over 154 orders, ensuring mathematically sound privacy guarantees.'
  },
  {
    id: 'dp-utility',
    title: 'DP Utility at Realistic Cohort Sizes',
    hypothesis: 'Differential privacy maintains acceptable utility at real-world cohort scales.',
    run: 'DP utility test conducted at realistic cohort sizes.',
    finding: 'Utility collapsed.',
    correction: 'NEGATIVE RESULT preserved. DP is not marketed as having successful utility.',
    negative: true,
    details: 'Testing revealed that differential privacy utility collapsed at the tested realistic cohort sizes. This negative result is preserved in the research record as a credible finding rather than fabricating a successful outcome.'
  },
  {
    id: 'tuning',
    title: 'First-Order vs Zeroth-Order Tuning',
    hypothesis: 'Zeroth-order outperformed first-order methods (initial finding).',
    run: 'Harness seeding fixed and both arms properly tuned.',
    finding: 'Initial tuning conclusion was reversed.',
    correction: 'Conclusion updated and retracted the unsupported claim.',
    negative: false,
    details: 'An initial conclusion favoring zeroth-order methods was reversed after identifying and fixing a harness seeding issue. The platform\'s rigorous reproducible harnesses allowed for tuning both arms correctly, highlighting a willingness to retract unsupported conclusions.'
  },
  {
    id: 'byzantine',
    title: 'Byzantine Aggregators Implemented',
    hypothesis: 'Robust aggregation defends against adversarial clients.',
    run: 'Implemented Krum, Bulyan, trimmed mean, and coordinate-wise median.',
    finding: 'Defenses successfully integrated into the platform.',
    negative: false,
    details: 'Added multiple Byzantine defenses to the custom PyTorch/gRPC runtime. The platform supports robust aggregation configurations and verifiable secure aggregation paths.'
  },
  {
    id: 'simulator',
    title: '5,000-Client Simulator Benchmark',
    hypothesis: 'The coordinator can handle a large number of in-process clients.',
    run: 'Simulator scaled up to 5,000 clients.',
    finding: 'Coordinator scale verified (simulator only).',
    correction: 'Note: This represents simulator capacity, not real networked distributed device capacity.',
    negative: false,
    details: 'The in-process simulator and production coordinator share the same strategy objects. Measurement confirmed scaling up to 5,000 in-process clients.'
  },
  {
    id: 'security',
    title: 'Security Defects Handled',
    hypothesis: 'Security boundaries hold under testing.',
    run: 'Security hardening, boundary and regression testing.',
    finding: 'Security defects found and closed via numbered tickets.',
    correction: 'Fixed authorization, token-boundary, and resource-exhaustion issues.',
    negative: false,
    details: 'Closed security defects through documented regression tests. Secure aggregation progressed from internal implementation to externally reachable production flows, handling cohort freeze and dropout.'
  }
];

export const ExperimentTimeline: React.FC = () => {
  const [expanded, setExpanded] = useState<string | null>(null);

  const toggle = (id: string) => {
    setExpanded(expanded === id ? null : id);
  };

  return (
    <div className="w-full space-y-4">
      {timelineEvents.map((event) => (
        <div 
          key={event.id}
          className="border rounded p-4 transition-opacity duration-150"
          style={{ 
            borderColor: event.negative ? '#ef4444' : 'var(--border-custom)', 
            backgroundColor: 'var(--surface)',
            color: 'var(--text)'
          }}
        >
          <button 
            onClick={() => toggle(event.id)}
            className="w-full text-left flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-teal-500 rounded p-1"
            aria-expanded={expanded === event.id}
            aria-controls={`content-${event.id}`}
          >
            <h3 className="text-xl font-bold flex items-center gap-2 m-0">
              {event.negative && (
                <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded border border-red-200">
                  NEGATIVE RESULT
                </span>
              )}
              {event.title}
            </h3>
            <span style={{ color: 'var(--muted-custom)' }}>
              {expanded === event.id ? '▼' : '▶'}
            </span>
          </button>
          
          <div 
            id={`content-${event.id}`}
            hidden={expanded !== event.id}
            className={`mt-4 space-y-2 transition-opacity duration-150 ${expanded === event.id ? 'opacity-100' : 'opacity-0'}`}
          >
            <p><strong>Hypothesis:</strong> {event.hypothesis}</p>
            <p><strong>Run:</strong> {event.run}</p>
            <p><strong>Finding:</strong> {event.finding}</p>
            {event.correction && (
              <p className="font-semibold" style={{ color: event.negative ? '#ef4444' : 'var(--accent-teal)' }}>
                <strong>Correction / Caveat:</strong> {event.correction}
              </p>
            )}
            <p className="mt-2 pt-2 border-t" style={{ borderColor: 'var(--border-custom)', color: 'var(--muted-custom)' }}>
              {event.details}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
