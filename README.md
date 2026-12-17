# Clearwell

**Water Operations Workspace** — Every shift. Every asset. Every drop.

Clearwell brings plant monitoring, maintenance, water quality, and shift handovers into one connected view. This interactive demo uses a fictional team at the simulated Kestrel Bend Water Treatment Works.

The overview links to practical workflows for shift operators, maintenance technicians, water quality officers, distribution technicians, and supervisors: reviewing changing water quality, resolving a pump vibration fault, investigating a suspected leak, and handing unresolved work to the next shift. These are guided entry points into existing screens, not separate scenario simulations.

The blue identity combines a water drop, a wave, and a reservoir line. Its editable vector mark is in `client/public/clearwell-mark.svg`; the matching desktop icon is `desktop/assets/icon.png`. The same mark appears on sign-in, in the sidebar, and as the favicon.

Plant readings and equipment are simulated. Real plant monitoring and control require verified hardware integrations.

## Run it

```sh
pnpm setup   # once: installs root, server and client dependencies
pnpm dev     # server on :3001, client on http://localhost:5173
```

`pnpm typecheck`, `pnpm lint` and `pnpm build` check and build both halves.

## Run it without the server

```sh
pnpm dev:standalone     # client only, on http://localhost:5173
pnpm build:standalone   # static site in client/dist
```

In this mode the plant simulation (`shared/plant.ts`, the same code the server runs) runs inside the browser tab. Plant state, the session and password changes are kept in that browser's `localStorage`, so every visitor has their own private plant and nothing is shared between people or devices. Use one tab at a time: two tabs each run their own simulation and the last one to save wins. Sign-in is part of the demo here, not real access control. Clear the site's data to start fresh.

The network map tiles and web fonts still load from the internet.

## Deploy to Render

`render.yaml` describes a static site built with `build:standalone`. Push the repository, then in Render choose **New → Blueprint** and select it.

## Signing in

The first time the server starts it creates five accounts, all with the password `clearwell`:

| Username | Person | Role |
| --- | --- | --- |
| `daniel` | Daniel Osei | Admin · site manager |
| `lena` | Lena Fischer | Admin · supervisor |
| `kemi` | Kemi Adeyemi | Shift technician |
| `ravi` | Ravi Menon | Shift technician |
| `tunde` | Tunde Bello | Maintenance technician |

Change a password in **Settings → Account**. Admins can run plant-wide control, transfer power and reset the simulation; technicians can do everything else and propose alarm limits.

Sessions are signed HttpOnly cookies that last 12 hours. Five wrong passwords lock a username for a minute, and changing a password signs out that person's other sessions.

Server environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3001` | API port |
| `CLEARWELL_DATA` | `server/data` | Where accounts, the session secret and plant state are kept |
| `CLEARWELL_DEMO_PASSWORD` | `clearwell` | Password given to the demo accounts on first run |
| `CLEARWELL_SECRET` | generated into `data/secret.key` | Key that signs session cookies |
| `CLEARWELL_SECURE` | unset | Set to `1` behind HTTPS so cookies are marked Secure |

Delete `server/data/users.json` to recreate the demo accounts.

## Desktop app

`desktop/` wraps the whole app in Electron, with the plant server running inside it, so it works offline with nothing else running.

```sh
pnpm desktop        # build and open it in a window
pnpm desktop:dist   # package it: desktop/release/Clearwell-1.0.0-arm64.dmg and a .zip
```

- The server listens only on `127.0.0.1`, on a port the system picks, so nothing else on the network can reach it.
- Accounts, the session key and the plant state live in `~/Library/Application Support/Clearwell/data` (Help → Show Data Folder). Delete that folder to start fresh.
- The sign-in page lists the demo accounts, since the app is a self-contained demo.
- Quitting saves the plant state. The plant keeps running while the app is open with no windows, like other Mac apps.
- The app is not code-signed. The first time, open it with right-click → Open, or macOS will say it cannot check it for malware.
- `desktop/build.mjs` builds the client and bundles the server (`server/src/app.ts`, with Express) into one file with esbuild.


## Layout

| Folder | What it holds |
| --- | --- |
| `shared/` | Plant catalog (machines, sensors, work orders, zones, chemicals), the flow `model()`, `interlock()` rules and all shared types, including the `Command` union. `plant.ts` owns the plant state, runs the 2-second simulation tick and executes every command, enforcing interlocks and admin-only actions. Imported by both sides. |
| `server/` | Express + TypeScript. `src/app.ts` is the API, `src/auth.ts` the accounts, and `src/fileStore.ts` saves the plant state to disk. |
| `client/` | React + Vite. `src/view/` turns plant state plus this tab's UI state into what the pages render. `src/Shell.tsx` and `src/pages/*` are the screens. |

## API

- `POST /api/login`, `POST /api/logout`, `GET /api/me`, `POST /api/password`: sessions and passwords.
- `GET /api/state`: the full plant state. This and the routes below need a session.
- `GET /api/events`: Server-Sent Events, sending the full state on every change.
- `POST /api/command`: body is a `Command` from `shared/types.ts`. Returns `{ ok, error?, result? }`, with status 409 when a command is refused.

## Notes

- Plant state is saved to `server/data/plant-state.json` and survives restarts. Admins can reset it in Settings.
- Who sends a command comes from the session cookie, never from the request body.
- The screens in `client/src/Shell.tsx` and `client/src/pages/` were converted from the design export (`Main.dc.html`) and are ordinary source now.
