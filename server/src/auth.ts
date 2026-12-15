// Accounts, password hashing, signed session cookies and login throttling.
import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import type { User } from '../../shared/types';

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
export const DATA_DIR = process.env.CLEARWELL_DATA ?? path.resolve(import.meta.dirname, '../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SECRET_FILE = path.join(DATA_DIR, 'secret.key');
export const COOKIE = 'cw_session';
/** A session lasts one 12-hour shift. */
export const SESSION_MS = 12 * 3600 * 1000;
/** Password every demo account gets the first time the server runs. */
export const DEMO_PASSWORD = process.env.CLEARWELL_DEMO_PASSWORD ?? 'clearwell';

interface Account extends User {
  salt: string;
  hash: string;
  /** Sessions issued before this time (ms) are rejected; set when the password changes. */
  since?: number;
}

const SEED: User[] = [
  { id: 'DO', username: 'daniel', name: 'Daniel Osei', short: 'D. Osei', role: 'admin', title: 'Admin · site manager' },
  { id: 'LF', username: 'lena', name: 'Lena Fischer', short: 'L. Fischer', role: 'admin', title: 'Admin · supervisor' },
  { id: 'KA', username: 'kemi', name: 'Kemi Adeyemi', short: 'K. Adeyemi', role: 'tech', title: 'Shift technician' },
  { id: 'RM', username: 'ravi', name: 'Ravi Menon', short: 'R. Menon', role: 'tech', title: 'Shift technician' },
  { id: 'TB', username: 'tunde', name: 'Tunde Bello', short: 'T. Bello', role: 'tech', title: 'Maintenance technician' },
];

const hashPw = async (pw: string, salt: Buffer) => (await scrypt(pw, salt, 64)).toString('hex');
const publicUser = (a: Account): User => ({ id: a.id, username: a.username, name: a.name, short: a.short, role: a.role, title: a.title });

function writeAtomic(file: string, data: string, mode?: number) {
  // A unique temp name, so two processes saving at once cannot trip over each other.
  const tmp = `${file}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, data, { mode });
  fs.renameSync(tmp, file);
}

export class Auth {
  private accounts: Account[] = [];
  private secret: Buffer;
  /** Failed logins per username: count and when the lockout ends. */
  private failures = new Map<string, { n: number; until: number }>();

  private constructor(secret: Buffer) { this.secret = secret; }

  static async open(): Promise<Auth> {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    let secret: Buffer;
    if (process.env.CLEARWELL_SECRET) secret = Buffer.from(process.env.CLEARWELL_SECRET);
    else if (fs.existsSync(SECRET_FILE)) secret = Buffer.from(fs.readFileSync(SECRET_FILE, 'utf8').trim(), 'hex');
    else { secret = randomBytes(32); writeAtomic(SECRET_FILE, secret.toString('hex'), 0o600); }
    const auth = new Auth(secret);
    if (fs.existsSync(USERS_FILE)) auth.accounts = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')) as Account[];
    else {
      for (const u of SEED) {
        const salt = randomBytes(16);
        auth.accounts.push({ ...u, salt: salt.toString('hex'), hash: await hashPw(DEMO_PASSWORD, salt) });
      }
      auth.save();
      console.log(`Created ${SEED.length} demo accounts (${SEED.map((u) => u.username).join(', ')}) with password "${DEMO_PASSWORD}".`);
    }
    return auth;
  }

  private save() { writeAtomic(USERS_FILE, JSON.stringify(this.accounts, null, 2), 0o600); }

  private async matches(a: Account, pw: string) {
    const got = Buffer.from(await hashPw(pw, Buffer.from(a.salt, 'hex')), 'hex');
    const want = Buffer.from(a.hash, 'hex');
    return got.length === want.length && timingSafeEqual(got, want);
  }

  /** Check a username and password. Five wrong tries lock the account for a minute. */
  async login(username: string, password: string): Promise<{ user?: User; error?: string }> {
    const key = username.trim().toLowerCase();
    const f = this.failures.get(key);
    if (f && f.until > Date.now()) return { error: 'Too many wrong passwords. Try again in ' + Math.ceil((f.until - Date.now()) / 1000) + ' s.' };
    const a = this.accounts.find((x) => x.username === key);
    // Hash even for unknown users so the response time does not reveal which usernames exist.
    const ok = a ? await this.matches(a, password) : (await hashPw(password, randomBytes(16)), false);
    if (!a || !ok) {
      const n = (f && f.until <= Date.now() && f.n >= 5 ? 0 : f?.n ?? 0) + 1;
      this.failures.set(key, { n, until: n >= 5 ? Date.now() + 60_000 : 0 });
      return { error: 'Wrong username or password.' };
    }
    this.failures.delete(key);
    return { user: publicUser(a) };
  }

  async changePassword(userId: string, current: string, next: string): Promise<string> {
    const a = this.accounts.find((x) => x.id === userId);
    if (!a) return 'Unknown user.';
    if (!(await this.matches(a, current))) return 'Your current password is wrong.';
    if (next.length < 8) return 'The new password needs at least 8 characters.';
    if (next === current) return 'Pick a password you have not used here before.';
    const salt = randomBytes(16);
    a.salt = salt.toString('hex');
    a.hash = await hashPw(next, salt);
    // Sessions signed before this moment stop working.
    a.since = Date.now();
    this.save();
    return '';
  }

  /** Session token: userId.expiry.issuedAt.signature */
  issue(user: User): { token: string; expires: number } {
    const expires = Date.now() + SESSION_MS, body = user.id + '.' + expires + '.' + Date.now();
    return { token: body + '.' + this.sign(body), expires };
  }

  private sign(body: string) { return createHmac('sha256', this.secret).update(body).digest('base64url'); }

  verify(token: string | undefined): { user: User; expires: number } | null {
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length !== 4) return null;
    const [id, exp, iat, sig] = parts, body = id + '.' + exp + '.' + iat;
    const want = Buffer.from(this.sign(body)), got = Buffer.from(sig);
    if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
    const expires = Number(exp), issued = Number(iat);
    if (!(expires > Date.now())) return null;
    const a = this.accounts.find((x) => x.id === id);
    if (!a || (a.since && issued < a.since)) return null;
    return { user: publicUser(a), expires };
  }

  /** Express middleware: puts the signed-in user on res.locals, or answers 401. */
  require = (req: Request, res: Response, next: NextFunction) => {
    const s = this.verify(readCookie(req, COOKIE));
    if (!s) { res.status(401).json({ ok: false, error: 'Please sign in.' }); return; }
    res.locals.user = s.user;
    res.locals.expires = s.expires;
    next();
  };
}

export function readCookie(req: Request, name: string): string | undefined {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return undefined;
}
