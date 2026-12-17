// How the app reaches the plant: a server (remote.ts), or a simulation in this tab (local.ts) in standalone builds.
import * as local from './local';
import * as remote from './remote';

export type { Link, Session } from './remote';

const impl: typeof remote = import.meta.env.VITE_STANDALONE === '1' ? local : remote;
export const { fetchSession, login, logout, changePassword, usePlant, postCommand } = impl;
