import { build } from 'vite';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const output = fileURLToPath(new URL('../node_modules/.cache/portfolio-tests/evidence.test.mjs', import.meta.url));

await build({
  configFile: false,
  publicDir: false,
  logLevel: 'error',
  esbuild: { jsx: 'automatic' },
  build: {
    ssr: 'tests/evidence.test.tsx',
    outDir: 'node_modules/.cache/portfolio-tests',
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: 'evidence.test.mjs' } },
  },
});
const result = spawnSync(process.execPath, ['--test', output], {
  stdio: 'inherit',
  cwd: fileURLToPath(new URL('..', import.meta.url)),
});
process.exit(result.status ?? 1);
