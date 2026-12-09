import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { HeatwavesReproduction } from '../src/components/HeatwavesReproduction';
import { ExecuTorchDebugger } from '../src/components/ExecuTorchDebugger';
import { projects } from '../src/content/projects';

test('the reproduction summary shows the reported total, not a subset numerator', () => {
  const text = renderToStaticMarkup(<HeatwavesReproduction />).replace(/<[^>]+>/g, '');
  assert.match(text, /33\s*\/\s*35/);
  assert.doesNotMatch(text, /13\s*\/\s*35/);
});

test('the kernel comparison reports the failing final loss as NaN and omits unsupported intermediate values', () => {
  const text = renderToStaticMarkup(<ExecuTorchDebugger />).replace(/<[^>]+>/g, '');
  assert.doesNotMatch(text, /1\.8423|0\.9817|2\.3095 \(no convergence\)/);
  assert.match(text, /Final loss.*NaN/);
});

test('every displayed measured result has an inspectable evidence source', () => {
  for (const project of projects) {
    for (const item of project.evidence.filter(e => e.kind === 'measured')) {
      assert.ok(item.sourceUrl, `${project.slug}: ${item.label} lacks a source`);
      if (item.sourceUrl.startsWith('/evidence/')) {
        const record = JSON.parse(readFileSync(`public${item.sourceUrl}`, 'utf8'));
        assert.match(record.source.sha256, /^[a-f0-9]{64}$/);
        assert.ok(record.scope, `${project.slug}: ${item.label} lacks experiment scope`);
      } else {
        assert.equal(new URL(item.sourceUrl).protocol, 'https:');
      }
    }
  }
});
