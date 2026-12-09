import { evidenceUrls } from '../content/researchEvidence';

const experiments = [
  { title: 'FedAvg checked against Flower', finding: '200 weighted aggregation trials produced a maximum absolute difference of 2.384185791015625e-7, below the 1e-6 tolerance. Selected trajectories were also compared.', scope: 'FedAvg only. These results do not establish equivalence for every strategy or deployment configuration.', source: evidenceUrls.flower },
  { title: 'Three physical computers trained together', finding: 'A small CNN completed 10 FedAvg rounds across an Apple M4 Max, Jetson AGX Orin, and RTX 4060 laptop, with zero dropped clients.', scope: 'One seed, IID CIFAR-10 partitions, one LAN, development transport. The phone did not participate in this run.', source: evidenceUrls.cluster },
  { title: 'Simulator scale kept separate from device scale', finding: 'Recorded runs reached 5,000 configured clients on an in-process CPU simulator, with 10% participation per round.', scope: 'Tiny 8→4 linear model, 20 rounds, three seeds. This does not establish the capacity of a real networked deployment.', source: evidenceUrls.simulator },
  { title: 'A negative differential-privacy result', finding: 'In the eight-client SST-2 experiment, final accuracy fell from 57.9% without DP to 48.7–49.2% for ε = 1, 4, 8.', scope: 'One seed, 10 rounds, tiny Qwen2 from scratch, 26,112 adapter/head coordinates. The result is specific to the tested configuration.', source: evidenceUrls.privacy },
];

export function ExperimentTimeline() {
  return <div className="space-y-3">{experiments.map(experiment => (
    <details className="research-note" key={experiment.title}>
      <summary className="cursor-pointer font-medium">{experiment.title}</summary>
      <p>{experiment.finding}</p><p className="text-sm" style={{ color: 'var(--muted-custom)' }}>{experiment.scope}</p>
      <a className="text-link" href={experiment.source} target="_blank" rel="noopener noreferrer">Inspect the recorded experiment</a>
    </details>
  ))}</div>;
}
