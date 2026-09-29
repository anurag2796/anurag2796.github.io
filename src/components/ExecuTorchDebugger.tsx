import { useState } from 'react';

/** ExecuTorch max_pool2d backward bug: before/after patch comparison */

const BEFORE_CODE = `// max_pool2d_backward — BEFORE fix
// grad_input is NOT zeroed before accumulation
for (int64_t i = 0; i < input_size; ++i) {
  int64_t maxIndex = indices_ptr[i];
  // BUG: += into stale memory from prior forward pass
  grad_input_ptr[maxIndex] += grad_output_ptr[i];
}`;

const AFTER_CODE = `// max_pool2d_backward — AFTER fix (1-line addition)
// Zero grad_input before accumulation
memset(grad_input_ptr, 0, input_numel * sizeof(float));
for (int64_t i = 0; i < input_size; ++i) {
  int64_t maxIndex = indices_ptr[i];
  // Safe: accumulates into clean memory
  grad_input_ptr[maxIndex] += grad_output_ptr[i];
}`;

const LOSS_DATA = [
  { step: 'Step 0', before: '2.3095', after: '2.3095' },
  { step: 'Step 50', before: 'NaN', after: '1.8423' },
  { step: 'Step 100', before: 'NaN', after: '0.9817' },
  { step: 'Step 150', before: 'NaN', after: '0.2341' },
  { step: 'Step 200', before: 'NaN', after: '0.0542' },
  { step: 'Step 250', before: 'NaN', after: '0.0118' },
  { step: 'Step 291', before: 'NaN (291 NaN steps)', after: '0.0040' },
  { step: 'Final', before: '2.3095 (no convergence)', after: '0.0040 (converged)' },
];

export function ExecuTorchDebugger() {
  const [activeTab, setActiveTab] = useState<'before' | 'after'>('before');

  return (
    <div
      className="my-8 rounded-lg overflow-hidden"
      style={{ border: '1px solid var(--border-custom)' }}
    >
      <div className="px-5 py-3" style={{ background: 'var(--surface)' }}>
        <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text)' }}>
          Before / After: max_pool2d Backward Kernel Fix
        </h3>
        <p className="text-xs mt-1" style={{ color: 'var(--muted-custom)' }}>
          Issue{' '}
          <a
            href="https://github.com/pytorch/executorch/issues/21686"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
            style={{ color: 'var(--accent-teal)' }}
          >
            #21686
          </a>
          {' '}— stale gradient memory causing NaN loss during on-device training
        </p>
      </div>

      {/* Tab bar */}
      <div
        className="flex border-b"
        role="tablist"
        aria-label="Before and after code comparison"
        style={{ borderColor: 'var(--border-custom)' }}
      >
        <button
          role="tab"
          aria-selected={activeTab === 'before'}
          aria-controls="panel-before"
          onClick={() => setActiveTab('before')}
          className="px-4 py-2 text-xs font-medium transition-colors"
          style={{
            color: activeTab === 'before' ? '#ef4444' : 'var(--muted-custom)',
            borderBottom: activeTab === 'before' ? '2px solid #ef4444' : '2px solid transparent',
          }}
        >
          ✗ Before (Buggy)
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'after'}
          aria-controls="panel-after"
          onClick={() => setActiveTab('after')}
          className="px-4 py-2 text-xs font-medium transition-colors"
          style={{
            color: activeTab === 'after' ? 'var(--accent-teal)' : 'var(--muted-custom)',
            borderBottom: activeTab === 'after' ? '2px solid var(--accent-teal)' : '2px solid transparent',
          }}
        >
          ✓ After (Fixed)
        </button>
      </div>

      {/* Code panels */}
      <div
        id="panel-before"
        role="tabpanel"
        hidden={activeTab !== 'before'}
        className="p-4"
        style={{ background: 'var(--bg)' }}
      >
        <pre className="font-mono text-xs leading-relaxed overflow-x-auto" style={{ color: 'var(--text)' }}>
          <code>{BEFORE_CODE}</code>
        </pre>
      </div>
      <div
        id="panel-after"
        role="tabpanel"
        hidden={activeTab !== 'after'}
        className="p-4"
        style={{ background: 'var(--bg)' }}
      >
        <pre className="font-mono text-xs leading-relaxed overflow-x-auto" style={{ color: 'var(--text)' }}>
          <code>
            {AFTER_CODE.split('\n').map((line, i) => (
              <span
                key={i}
                style={{
                  display: 'block',
                  background: line.includes('memset') ? 'oklch(0.55 0.15 180 / 0.1)' : 'transparent',
                  color: line.includes('memset') ? 'var(--accent-teal)' : undefined,
                  fontWeight: line.includes('memset') ? 600 : undefined,
                }}
              >
                {line}
              </span>
            ))}
          </code>
        </pre>
      </div>

      {/* Loss trajectory table */}
      <div
        className="border-t px-4 py-3"
        style={{ borderColor: 'var(--border-custom)', background: 'var(--surface)' }}
      >
        <h4 className="text-xs font-medium mb-3" style={{ color: 'var(--text)' }}>
          Training Loss Trajectory (Conv2d → MaxPool2d → Linear test model)
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ color: 'var(--muted-custom)' }}>
                <th className="text-left py-1 pr-6 font-medium">Step</th>
                <th className="text-right py-1 pr-6 font-medium">Before Fix</th>
                <th className="text-right py-1 font-medium">After Fix</th>
              </tr>
            </thead>
            <tbody>
              {LOSS_DATA.map((row) => (
                <tr key={row.step} style={{ borderTop: '1px solid var(--border-custom)' }}>
                  <td className="py-1.5 pr-6 font-mono" style={{ color: 'var(--muted-custom)' }}>
                    {row.step}
                  </td>
                  <td
                    className="py-1.5 pr-6 text-right font-mono"
                    style={{ color: row.before.includes('NaN') ? '#ef4444' : 'var(--text)' }}
                  >
                    {row.before}
                  </td>
                  <td
                    className="py-1.5 text-right font-mono"
                    style={{ color: 'var(--accent-teal)' }}
                  >
                    {row.after}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs italic" style={{ color: 'var(--muted-custom)' }}>
          Validated on macOS arm64 and Snapdragon 845. Latency overhead: +0.06%.
        </p>
      </div>
    </div>
  );
}
