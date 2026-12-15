import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import type { Command, CommandResult, PlantState } from '../../shared/types';
import { fetchSession, logout, postCommand, usePlant, type Session } from './api';
import LoginPage from './LoginPage';
import Shell from './Shell';
import { buildView } from './view/buildView';
import { initialUi, type Ctx, type UiPatch, type UiState } from './view/ui';

/** Refusals of these commands are shown next to the control that sent them. */
const SHOWN_IN_PLACE = new Set<Command['type']>(['eq', 'stage', 'mode', 'allAuto', 'target', 'confirm', 'override', 'estopReset', 'seq', 'snPing', 'snRestart', 'woStatus', 'limits', 'woNew', 'rpExport']);
/** Work order edits are sent one at a time so "finish" never overtakes the last reading typed. */
const ORDERED = new Set<Command['type']>(['woVal', 'woStep', 'woIso', 'woStatus', 'woNote']);

const toastStyle = { position: 'fixed', left: '50%', bottom: 24, transform: 'translateX(-50%)', zIndex: 50, display: 'flex', alignItems: 'center', gap: 14, maxWidth: 'min(560px, calc(100vw - 32px))', padding: '12px 14px 12px 18px', borderRadius: 16, background: '#1C1C1E', color: '#FFFFFF', fontSize: 14.5, boxShadow: '0 8px 24px rgba(0,0,0,.18)' } as const;

/** Decides between the sign-in page and the plant. */
export default function App() {
  // undefined while checking for an existing session.
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [notice, setNotice] = useState('');
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let stop = false, timer = 0;
    const check = () => fetchSession().then(
      (s) => { if (!stop) { setOffline(false); setSession(s); } },
      () => { if (!stop) { setOffline(true); timer = window.setTimeout(check, 3000); } },
    );
    void check();
    return () => { stop = true; clearTimeout(timer); };
  }, []);

  const signOut = useCallback(() => {
    void logout();
    if (document.fullscreenElement) void document.exitFullscreen();
    setNotice('');
    setSession(null);
  }, []);
  const expired = useCallback(() => {
    setNotice('Your session ended. Sign in again to carry on.');
    setSession(null);
  }, []);

  if (session === undefined) {
    return (
      <div className="cw-boot">
        <span className="cw-dot cw-live" style={{ background: offline ? '#E5395C' : '#2BB8E0' }} />
        {offline ? 'Cannot reach the plant server. Retrying…' : 'Connecting to Kestrel Bend WTW…'}
      </div>
    );
  }
  if (!session) return <LoginPage notice={notice} onSignedIn={(s) => { setNotice(''); setSession(s); }} />;
  return <PlantApp key={session.user.id} session={session} onSignOut={signOut} onExpired={expired} />;
}

/** Mutable, non-rendering state of this tab: newest values for handlers, the command queue, the e-stop hold. */
class Live {
  S: PlantState | null = null;
  U: UiState;
  hold = { timer: null as number | null, fired: false };
  private chain: Promise<unknown> = Promise.resolve();
  constructor(U: UiState) { this.U = U; }
  sync(S: PlantState | null, U: UiState) { this.S = S; this.U = U; }
  latest = () => ({ S: this.S as PlantState, U: this.U });
  send(c: Command) {
    if (!ORDERED.has(c.type)) return postCommand(c);
    const p = this.chain.then(() => postCommand(c), () => postCommand(c));
    this.chain = p;
    return p;
  }
}

function PlantApp({ session, onSignOut, onExpired }: { session: Session; onSignOut: () => void; onExpired: () => void }) {
  const { state: S, link } = usePlant(onExpired);
  const [U, setU] = useState<UiState>(initialUi);
  const [live] = useState(() => new Live(U));
  useLayoutEffect(() => { live.sync(S, U); }, [live, S, U]);

  const set = useCallback((p: UiPatch) => setU((u) => ({ ...u, ...(typeof p === 'function' ? p(u) : p) })), []);

  useEffect(() => {
    const onFs = () => set({ fullscreen: !!document.fullscreenElement });
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, [set]);

  // Sign out on this tab when the session runs out, even if nothing else happens.
  useEffect(() => {
    const t = window.setTimeout(onExpired, Math.max(0, session.expires - Date.now()));
    return () => clearTimeout(t);
  }, [session.expires, onExpired]);

  const cmd = useCallback((c: Command): Promise<CommandResult> => live.send(c).then((r) => {
    if (r.signedOut) onExpired();
    else if (!r.ok && !SHOWN_IN_PLACE.has(c.type)) set({ err: r.error ?? 'The command was refused.' });
    return r;
  }), [live, set, onExpired]);

  const V = useMemo(() => {
    if (!S) return null;
    const ctx: Ctx = { user: session.user, signOut: onSignOut, S, U, set, cmd, hold: live.hold, latest: live.latest };
    return buildView(ctx);
  }, [session.user, onSignOut, S, U, set, cmd, live]);

  if (!V) {
    return (
      <div className="cw-boot">
        <span className="cw-dot cw-live" style={{ background: link === 'lost' ? '#E5395C' : '#2BB8E0' }} />
        {link === 'lost' ? 'Cannot reach the plant server. Retrying…' : 'Loading Kestrel Bend WTW…'}
      </div>
    );
  }

  return (
    <>
      <Shell V={V} />
      {link === 'lost' ? (
        <div role="status" style={{ ...toastStyle, bottom: U.err ? 92 : 24, background: '#8F1736' }}>
          Lost the live connection to the plant. Values are frozen until it reconnects.
        </div>
      ) : null}
      {U.err ? (
        <div role="alert" style={toastStyle}>
          <span style={{ flex: 1 }}>{U.err}</span>
          <button className="cw-ghost sm" onClick={() => set({ err: null })}>OK</button>
        </div>
      ) : null}
    </>
  );
}
