import { researchEvidence, evidenceUrls } from '../content/researchEvidence';

export function ExecuTorchDebugger() {
  const record = researchEvidence.kernel;
  const device = record.device_results;
  const rows = [
    ['Initial loss', device.before.first_loss.toFixed(5), device.after.first_loss.toFixed(5)],
    ['Final loss', 'NaN', device.after.last_loss.toFixed(8)],
    ['NaN steps / 300', `${device.before.nan_steps} / 300`, `${device.after.nan_steps} / 300`],
    ['Median step time', `${device.latency_median_ms.before.toFixed(2)} ms`, `${device.latency_median_ms.after.toFixed(2)} ms`],
  ];
  return (
    <div className="kernel-evidence">
      <p className="text-sm">Recorded 6 August 2026 · ExecuTorch 1.3.1 · Snapdragon 845 / Android 10</p>
      <h3>A reused buffer silently corrupted gradients.</h3>
      <p>The backward kernel accumulates gradients into a recycled buffer. Clearing that buffer before accumulation restores training in the tested models.</p>
      <pre aria-label="Essential line from the kernel patch"><code>{'memset(grad_input.mutable_data_ptr(), 0, grad_input.nbytes());'}</code></pre>
      <p className="text-sm">Exact initialization line from the local patch; surrounding dispatch code omitted.</p>
      <div className="overflow-x-auto">
        <table className="result-table">
          <caption>Fixed-batch CNN training: measured before and after the patch</caption>
          <thead><tr><th scope="col">Measurement</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
          <tbody>{rows.map(([label, before, after]) => <tr key={label}><th scope="row">{label}</th><td>{before}</td><td>{after}</td></tr>)}</tbody>
        </table>
      </div>
      <p>Five unaffected model controls retained byte-identical loss curves on the handset. The same correction was checked on macOS arm64.</p>
      <p className="text-sm">{record.scope}</p>
      <p className="text-sm">Upstream PR #21687 was closed without merging on 15 September 2026. This is a validated local patch and an upstream submission.</p>
      <div className="flex flex-wrap gap-5 text-sm">
        <a className="text-link" href={evidenceUrls.kernel} target="_blank" rel="noopener noreferrer">Inspect measurements</a>
        <a className="text-link" href="https://github.com/pytorch/executorch/pull/21687" target="_blank" rel="noopener noreferrer">Read upstream discussion</a>
      </div>
    </div>
  );
}
