// Standalone backend: the plant runs in this tab and everything is kept in localStorage, with no server.
// Sign-in only picks who you are in the demo. Anyone can edit their own localStorage, so it protects nothing.
import { useEffect, useState } from 'react';
import { SEED } from '../../shared/accounts';
import { Plant } from '../../shared/plant';
import type { Command, CommandResult, PlantState, User } from '../../shared/types';
import type { Link, Session } from './remote';

const DEMO_PASSWORD = 'clearwell';
const SESSION_MS = 12 * 3600 * 1000;
const PLANT_KEY = 'clearwell.plant', SESSION_KEY = 'clearwell.session', PASSWORDS_KEY = 'clearwell.passwords';

/** localStorage throws when storage is blocked; the demo then just forgets on reload. */
const memory = new Map<string, string>();
const read = (key: string): string | null => {
  try { return localStorage.getItem(key) ?? memory.get(key) ?? null; } catch { return memory.get(key) ?? null; }
};
const write = (key: string, text: string) => {
  try { localStorage.setItem(key, text); memory.delete(key); } catch { memory.set(key, text); }
};
const remove = (key: string) => {
  memory.delete(key);
  try { localStorage.removeItem(key); } catch { /* nothing stored */ }
};
const readJson = <T,>(key: string): T | null => {
  try { return JSON.parse(read(key) ?? 'null') as T | null; } catch { return null; }
};

// Changed passwords are stored hashed, in case someone types one they use elsewhere.
type Passwords = Record<string, { salt: string; hash: string }>;
const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
async function hashPw(pw: string, salt: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 600_000 }, key, 256)));
}
async function matches(user: User, pw: string) {
  const own = readJson<Passwords>(PASSWORDS_KEY)?.[user.id];
  return own ? (await hashPw(pw, own.salt)) === own.hash : pw === DEMO_PASSWORD;
}

function currentSession(): Session | null {
  const s = readJson<{ id: string; expires: number }>(SESSION_KEY);
  const user = SEED.find((u) => u.id === s?.id);
  return s && user && s.expires > Date.now() ? { user, expires: s.expires } : null;
}

export async function fetchSession(): Promise<Session | null> { return currentSession(); }

export async function login(username: string, password: string): Promise<{ session?: Session; error?: string }> {
  const user = SEED.find((u) => u.username === username.trim().toLowerCase());
  if (!user || !(await matches(user, password))) return { error: 'Wrong username or password.' };
  const expires = Date.now() + SESSION_MS;
  write(SESSION_KEY, JSON.stringify({ id: user.id, expires }));
  return { session: { user, expires } };
}

export async function logout() { remove(SESSION_KEY); }

/** Returns '' on success, or why it failed. */
export async function changePassword(current: string, next: string): Promise<string> {
  const user = currentSession()?.user;
  if (!user) return 'Please sign in.';
  if (!(await matches(user, current))) return 'Your current password is wrong.';
  if (next.length < 8) return 'The new password needs at least 8 characters.';
  if (next === current) return 'Pick a password you have not used here before.';
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await hashPw(next, salt);
  write(PASSWORDS_KEY, JSON.stringify({ ...readJson<Passwords>(PASSWORDS_KEY), [user.id]: { salt, hash } }));
  return '';
}

let shared: Plant | null = null;
const getPlant = () => (shared ??= new Plant({ load: () => read(PLANT_KEY), save: (text) => write(PLANT_KEY, text) }));

/** Runs the plant while someone is signed in. App.tsx ends the session when it expires. */
export function usePlant() {
  const [state, setState] = useState<PlantState | null>(null);
  useEffect(() => {
    const plant = getPlant();
    // The plant changes its state in place, so React needs a copy to see each change.
    const show = (s: PlantState) => setState(structuredClone(s));
    const unsubscribe = plant.subscribe(show);
    const save = () => plant.saveNow();
    window.addEventListener('pagehide', save);
    plant.start();
    const first = setTimeout(() => show(plant.state), 0);
    return () => {
      clearTimeout(first);
      window.removeEventListener('pagehide', save);
      unsubscribe();
      plant.stop();
    };
  }, []);
  const link: Link = state ? 'live' : 'connecting';
  return { state, link };
}

export async function postCommand(c: Command): Promise<CommandResult & { signedOut?: boolean }> {
  const user = currentSession()?.user;
  if (!user) return { ok: false, error: 'Your session has ended. Please sign in again.', signedOut: true };
  try {
    return await getPlant().run(c, user);
  } catch (err) {
    console.error('Command failed', c.type, err);
    return { ok: false, error: 'The command failed.' };
  }
}
