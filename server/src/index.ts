// Command-line entry: the API on PORT (3001), as used by `pnpm dev`. Set CLEARWELL_STATIC to also serve a built client.
import { startServer } from './app';

const srv = await startServer({
  port: Number(process.env.PORT ?? 3001),
  staticDir: process.env.CLEARWELL_STATIC,
  secure: process.env.CLEARWELL_SECURE === '1',
});
console.log(`Clearwell server listening on ${srv.url}`);

const shutdown = () => { void srv.close().then(() => process.exit(0)); };
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
