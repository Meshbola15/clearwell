// Builds what the desktop app runs: the client into build/client and the server, with Express, into one file.
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const here = import.meta.dirname, root = path.resolve(here, '..');
const out = path.join(here, 'build');
rmSync(out, { recursive: true, force: true });

// The client. VITE_SHOW_DEMO lists the demo accounts on the sign-in page, since the app is a self-contained demo.
execFileSync('pnpm', ['--dir', path.join(root, 'client'), 'exec', 'vite', 'build', '--outDir', path.join(out, 'client'), '--emptyOutDir'], {
  stdio: 'inherit', env: { ...process.env, VITE_SHOW_DEMO: '1' },
});

// The server, as an ES module. Express is CommonJS, so give the bundle a real `require` for Node's built-ins.
await build({
  entryPoints: [path.join(root, 'server/src/app.ts')],
  outfile: path.join(out, 'server.mjs'),
  bundle: true, platform: 'node', format: 'esm', target: 'node22', sourcemap: 'linked', legalComments: 'none',
  banner: { js: "import { createRequire as __cwRequire } from 'node:module'; const require = __cwRequire(import.meta.url);" },
  logLevel: 'info',
});
