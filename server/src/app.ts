// HTTP API for the Clearwell plant simulation, startable from code (the desktop app) or the CLI (index.ts).
//   POST /api/login      { username, password } -> sets the session cookie
//   POST /api/logout     clears it
//   GET  /api/me         the signed-in user
//   POST /api/password   { current, next }
//   GET  /api/state      current plant state                       (signed in)
//   GET  /api/events     Server-Sent Events: state on every change (signed in)
//   POST /api/command    run a Command                             (signed in)
import path from 'node:path';
import fs from 'node:fs';
import type { AddressInfo } from 'node:net';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { Command, User } from '../../shared/types';
import { Auth, COOKIE, DATA_DIR } from './auth';
import { Plant } from '../../shared/plant';
import { fileStore } from './fileStore';

export interface ServerOptions {
  port: number;
  /** Interface to listen on. The desktop app uses 127.0.0.1 so nothing else on the network can reach it. */
  host?: string;
  /** Built client (client/dist) to serve alongside the API, for a single-process app. */
  staticDir?: string;
  /** Mark cookies Secure when served over HTTPS (behind a TLS proxy). */
  secure?: boolean;
}

export interface RunningServer { port: number; url: string; close: () => Promise<void> }

export async function startServer(opt: ServerOptions): Promise<RunningServer> {
  const SECURE = !!opt.secure;
  const auth = await Auth.open();
  const plant = new Plant(fileStore(path.join(DATA_DIR, 'plant-state.json')));
  plant.start();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  /** Browsers cannot send a JSON POST to another site without a CORS preflight, which we never allow. */
  const jsonOnly = (req: Request, res: Response, next: NextFunction) => {
    if (!req.is('application/json')) { res.status(415).json({ ok: false, error: 'Send JSON.' }); return; }
    next();
  };

  const setSession = (res: Response, token: string, maxAgeMs: number) => {
    res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'strict', secure: SECURE, path: '/', maxAge: maxAgeMs });
  };

  app.get('/api/health', (_req, res) => { res.json({ ok: true }); });

  app.post('/api/login', jsonOnly, async (req, res) => {
    const { username, password } = (req.body ?? {}) as { username?: unknown; password?: unknown };
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
      res.status(400).json({ ok: false, error: 'Enter your username and password.' });
      return;
    }
    const r = await auth.login(username, password);
    if (!r.user) { res.status(401).json({ ok: false, error: r.error }); return; }
    const s = auth.issue(r.user);
    setSession(res, s.token, s.expires - Date.now());
    res.json({ ok: true, user: r.user, expires: s.expires });
  });

  app.post('/api/logout', jsonOnly, (_req, res) => {
    res.clearCookie(COOKIE, { path: '/' });
    res.json({ ok: true });
  });

  app.get('/api/me', auth.require, (_req, res) => { res.json({ ok: true, user: res.locals.user, expires: res.locals.expires }); });

  app.post('/api/password', jsonOnly, auth.require, async (req, res) => {
    const { current, next } = (req.body ?? {}) as { current?: unknown; next?: unknown };
    if (typeof current !== 'string' || typeof next !== 'string') { res.status(400).json({ ok: false, error: 'Fill in both passwords.' }); return; }
    const user = res.locals.user as User;
    const err = await auth.changePassword(user.id, current, next);
    if (err) { res.status(400).json({ ok: false, error: err }); return; }
    // Other sessions of this user are now invalid; give this one a fresh token.
    const s = auth.issue(user);
    setSession(res, s.token, s.expires - Date.now());
    res.json({ ok: true, expires: s.expires });
  });

  app.get('/api/state', auth.require, (_req, res) => { res.json(plant.state); });

  app.get('/api/events', auth.require, (req, res) => {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    });
    const send = (s: unknown) => res.write('data: ' + JSON.stringify(s) + '\n\n');
    send(plant.state);
    const unsubscribe = plant.subscribe(send);
    // Comment line every 20 s keeps proxies from closing an idle stream.
    const ping = setInterval(() => res.write(': ping\n\n'), 20000);
    // End the stream when the session expires; the client then finds it is signed out.
    const expiry = setTimeout(() => res.end(), Math.max(0, (res.locals.expires as number) - Date.now()));
    req.on('close', () => { clearInterval(ping); clearTimeout(expiry); unsubscribe(); });
  });

  app.post('/api/command', jsonOnly, auth.require, async (req, res) => {
    const body = req.body as Command | undefined;
    if (!body || typeof body.type !== 'string') {
      res.status(400).json({ ok: false, error: 'Missing command.' });
      return;
    }
    try {
      const result = await plant.run(body, res.locals.user as User);
      res.status(result.ok ? 200 : 409).json(result);
    } catch (err) {
      console.error('Command failed', body.type, err);
      res.status(500).json({ ok: false, error: 'The command failed on the server.' });
    }
  });

  if (opt.staticDir && fs.existsSync(path.join(opt.staticDir, 'index.html'))) {
    const dir = path.resolve(opt.staticDir);
    app.use(express.static(dir, { index: 'index.html', maxAge: '1h' }));
    // Anything that is not the API or a file is the single-page app.
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) { next(); return; }
      res.sendFile(path.join(dir, 'index.html'));
    });
}

const server = await new Promise<import('node:http').Server>((resolve, reject) => {
  const s = app.listen(opt.port, opt.host ?? '0.0.0.0', () => resolve(s));
  s.once('error', reject);
});
const port = (server.address() as AddressInfo).port;
const shown = opt.host && opt.host !== '0.0.0.0' ? opt.host : 'localhost';
return {
  port, url: `http://${shown}:${port}`,
  close: () => new Promise<void>((resolve) => {
    plant.stop();
    server.closeAllConnections();
    server.close(() => resolve());
  }),
};
}
