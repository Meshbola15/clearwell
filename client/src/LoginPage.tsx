import { useState, type FormEvent } from 'react';
import { login, type Session } from './api';
import BrandMark from './BrandMark';

/** Demo accounts, listed on the sign-in page in development builds only. */
const DEMO = [
  { username: 'daniel', name: 'Daniel Osei', role: 'Admin · site manager' },
  { username: 'lena', name: 'Lena Fischer', role: 'Admin · supervisor' },
  { username: 'kemi', name: 'Kemi Adeyemi', role: 'Shift technician' },
  { username: 'ravi', name: 'Ravi Menon', role: 'Shift technician' },
  { username: 'tunde', name: 'Tunde Bello', role: 'Maintenance technician' },
];

export default function LoginPage({ onSignedIn, notice }: { onSignedIn: (s: Session) => void; notice?: string }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) { setError('Enter your username and password.'); return; }
    setBusy(true);
    setError('');
    const r = await login(username.trim(), password);
    setBusy(false);
    if (r.session) onSignedIn(r.session);
    else { setError(r.error ?? 'Could not sign in.'); setPassword(''); }
  };

  return (
    <div className="cw-login">
      <section className="cw-login-brand">
        <div className="cw-login-id">
          <span className="cw-login-logo"><BrandMark size={28} /></span>
          <span className="cw-word">Clearwell</span>
        </div>
        <div className="cw-login-hero">
          <span className="cw-brand-eyebrow">Water operations workspace</span>
          <h2 className="cw-brand-headline">Every shift.<br />Every asset.<br />Every drop.</h2>
          <p className="cw-brand-description">Bring plant monitoring, maintenance, water quality, and shift handovers into one connected view.</p>
        </div>
        <div className="cw-login-plant">
          <PlantLine />
          <span>Kestrel Bend Water Treatment Works · Simulated plant</span>
        </div>
      </section>

      <main className="cw-login-main">
        <form className="cw-login-card" onSubmit={submit} noValidate>
          <div className="cw-login-mobile-logo">
            <BrandMark size={28} />
            <span className="cw-word">Clearwell</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h1 className="cw-h1">Sign in</h1>
            <span className="cw-sub">Explore a simulated water treatment plant with a fictional operations team. Sessions last 12 hours.</span>
          </div>

          {notice && !error ? <div className="cw-toast" style={{ background: '#F4F6FD', color: '#1639B8' }} role="status">{notice}</div> : null}

          <label className="cw-lbl">
            Username
            <input
              className="cw-in" autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus
              value={username} onChange={(e) => setUsername(e.target.value)} aria-invalid={!!error}
            />
          </label>
          <label className="cw-lbl">
            Password
            <span style={{ position: 'relative', display: 'flex' }}>
              <input
                className="cw-in" style={{ paddingRight: 64 }} type={show ? 'text' : 'password'} autoComplete="current-password"
                value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!error}
              />
              <button type="button" className="cw-lnk cw-login-show" onClick={() => setShow((v) => !v)} aria-pressed={show}>
                {show ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>

          {error ? <div className="cw-login-err" role="alert">{error}</div> : null}

          <button type="submit" className="cw-primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>

          {import.meta.env.DEV || import.meta.env.VITE_SHOW_DEMO === '1' ? (
            <div className="cw-login-demo">
              <span>Fictional demo team · password <b style={{ color: '#1C1C1E', fontWeight: 500 }}>clearwell</b> unless changed</span>
              {DEMO.map((d) => (
                <button key={d.username} type="button" onClick={() => { setUsername(d.username); setError(''); }}>
                  {d.name}
                  <small>{d.role}</small>
                </button>
              ))}
            </div>
          ) : null}
        </form>
      </main>
    </div>
  );
}

/** The works as a single process line: river, intake screen, clarifier, filters, clearwell, town. */
function PlantLine() {
  return (
    <svg viewBox="0 0 612 160" role="img" aria-label="Process line from the river through intake, clarifier, filters and clearwell to the town">
      <path className="l" d="M0 98q9-6 18 0t18 0M0 108q9-6 18 0t18 0M0 118q9-6 18 0t18 0" />
      {['M40 112H64', 'M124 112H160', 'M236 112H268', 'M348 112H388', 'M500 112H544'].map((d) => (
        <g key={d}><path className="p" d={d} /><path className="f" d={d} /></g>
      ))}
      <path className="l" d="M540 106l8 6-8 6" style={{ opacity: 1 }} />

      <rect className="w" x="64" y="96" width="60" height="34" />
      <rect className="u" x="64" y="80" width="60" height="50" rx="4" />
      <path className="l" d="M79 87v37M89 87v37M99 87v37M109 87v37" />

      <path className="w" d="M160 94h76v12l-26 24h-24l-26-24z" />
      <path className="m" d="M178 122h40l-8 8h-24z" />
      <path className="u" d="M160 80h76v26l-26 24h-24l-26-24z" />

      {[268, 296, 324].map((x) => (
        <g key={x}>
          <rect className="w" x={x} y="90" width="24" height="22" />
          <rect className="m" x={x} y="112" width="24" height="18" />
          <rect className="u" x={x} y="76" width="24" height="54" rx="3" />
        </g>
      ))}

      <path className="w" d="M388 82q14-5 28 0t28 0 28 0 28 0v48H388z" />
      <rect className="u" x="388" y="64" width="112" height="66" rx="6" />

      <path className="u" d="M556 130v-26h12v26M572 130V92h14v38M590 130v-20h10v20" />
      <path className="l" d="M550 130h56" />

      <text x="18" y="152">River</text>
      <text x="94" y="152">Intake</text>
      <text x="198" y="152">Clarifier</text>
      <text x="308" y="152">Filters</text>
      <text x="444" y="152">Clearwell</text>
      <text x="578" y="152">Town</text>
    </svg>
  );
}
