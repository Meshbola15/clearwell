// Connection to the Clearwell server: sign-in, live state over SSE, commands over POST.
import { useEffect, useState } from 'react';
import type { Command, CommandResult, PlantState, User } from '../../shared/types';

export type Link = 'connecting' | 'live' | 'lost';
export interface Session { user: User; expires: number }

const post = (url: string, body: unknown) =>
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

/** The current session, or null when signed out. Throws if the server cannot be reached. */
export async function fetchSession(): Promise<Session | null> {
  const res = await fetch('/api/me');
  if (res.status === 401) return null;
  if (!res.ok) throw new Error('Server error ' + res.status);
  const j = (await res.json()) as { user: User; expires: number };
  return { user: j.user, expires: j.expires };
}

export async function login(username: string, password: string): Promise<{ session?: Session; error?: string }> {
  try {
    const res = await post('/api/login', { username, password });
    const j = (await res.json()) as { ok: boolean; user?: User; expires?: number; error?: string };
    if (!j.ok || !j.user || !j.expires) return { error: j.error ?? 'Could not sign in.' };
    return { session: { user: j.user, expires: j.expires } };
  } catch {
    return { error: 'Cannot reach the plant server. Check that it is running.' };
  }
}

export async function logout() {
  try { await post('/api/logout', {}); } catch { /* signed out locally either way */ }
}

/** Returns '' on success, or why it failed. */
export async function changePassword(current: string, next: string): Promise<string> {
  try {
    const res = await post('/api/password', { current, next });
    const j = (await res.json()) as { ok: boolean; error?: string };
    return j.ok ? '' : j.error ?? 'Could not change the password.';
  } catch {
    return 'Cannot reach the plant server.';
  }
}

/** Subscribes to the plant state. EventSource reconnects by itself after a drop. */
export function usePlant(onSignedOut: () => void) {
  const [state, setState] = useState<PlantState | null>(null);
  const [link, setLink] = useState<Link>('connecting');
  useEffect(() => {
    const es = new EventSource('/api/events');
    es.onmessage = (e) => {
      setState(JSON.parse(e.data) as PlantState);
      setLink('live');
    };
    es.onerror = () => {
      setLink((l) => (l === 'connecting' ? l : 'lost'));
      // The stream also ends when the session expires: find out which it was.
      fetchSession().then((s) => { if (!s) { es.close(); onSignedOut(); } }, () => {});
    };
    return () => es.close();
  }, [onSignedOut]);
  return { state, link };
}

export async function postCommand(c: Command): Promise<CommandResult & { signedOut?: boolean }> {
  try {
    const res = await post('/api/command', c);
    if (res.status === 401) return { ok: false, error: 'Your session has ended. Please sign in again.', signedOut: true };
    return (await res.json()) as CommandResult;
  } catch {
    return { ok: false, error: 'Cannot reach the plant server. Check that it is running.' };
  }
}
