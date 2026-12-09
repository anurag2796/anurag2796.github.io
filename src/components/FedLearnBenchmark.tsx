import { researchEvidence, evidenceUrls } from '../content/researchEvidence';
import { Cpu, Laptop, Server } from 'lucide-react';

export function FedLearnBenchmark() {
  const run = researchEvidence.cluster;
  const curve = run.results.accuracy_curve;
  const points = curve.map(p => `${48 + (p.round - 1) * 46},${196 - p.accuracy_pct * 2.8}`).join(' ');
  return (
    <figure className="benchmark-figure">
      <figcaption>
        <span className="record-dot" aria-hidden="true" />
        <span>From the research record</span>
        <span className="benchmark-date">28 Jul 2026</span>
      </figcaption>
      <div className="device-topology" aria-label="Three physical training clients: Apple M4 Max, Jetson AGX Orin, and RTX 4060 laptop">
        <div><Laptop aria-hidden="true" /><strong>Apple M4 Max</strong><span>MPS</span></div>
        <div><Cpu aria-hidden="true" /><strong>Jetson AGX Orin</strong><span>CUDA</span></div>
        <div><Server aria-hidden="true" /><strong>RTX 4060</strong><span>CUDA</span></div>
      </div>
      <div className="topology-bus" aria-hidden="true"><span>Model updates over gRPC</span></div>
      <div className="run-summary"><strong>One shared model. Three physical computers.</strong><span>FedAvg · CIFAR-10 · 10 rounds</span></div>
      <svg className="benchmark-chart" viewBox="0 0 510 235" role="img" aria-label="Recorded CIFAR-10 accuracy increased from 28.99 percent in round 1 to 49.91 percent in round 10. Full values available in the table below.">
        {[20, 30, 40, 50].map(tick => <g key={tick}><line x1="48" y1={196-tick*2.8} x2="475" y2={196-tick*2.8} className="chart-grid" /><text x="34" y={200-tick*2.8} textAnchor="end">{tick}%</text></g>)}
        <polyline points={points} fill="none" className="chart-line" strokeWidth="3" />
        {curve.map(p => <circle key={p.round} cx={48+(p.round-1)*46} cy={196-p.accuracy_pct*2.8} r="3.5" className="chart-point" />)}
        <text x="48" y="173">Round 1</text><text x="462" y="173" textAnchor="end">Round 10</text>
        <text x="48" y="214" className="chart-caption">Recorded accuracy · one seed · IID partitions</text>
      </svg>
      <div className="benchmark-foot">
        <span><strong>{run.results.dropouts}</strong> dropped clients</span>
        <a href={evidenceUrls.cluster} target="_blank" rel="noopener noreferrer">Inspect run data <span aria-hidden="true">↗</span></a>
      </div>
      <p className="benchmark-caveat">An integration result on one LAN. Small CNN; development transport without TLS or client token authentication. The phone was tested separately.</p>
      <details className="benchmark-data"><summary>Read the chart as a table</summary><table><caption>Accuracy by training round</caption><thead><tr><th scope="col">Round</th><th scope="col">Accuracy</th></tr></thead><tbody>{curve.map(p => <tr key={p.round}><th scope="row">{p.round}</th><td>{p.accuracy_pct.toFixed(2)}%</td></tr>)}</tbody></table></details>
    </figure>
  );
}
