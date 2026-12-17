// The demo accounts, created on first run by the server and by the standalone browser build.
import type { User } from './types';

export const SEED: User[] = [
  { id: 'DO', username: 'daniel', name: 'Daniel Osei', short: 'D. Osei', role: 'admin', title: 'Admin · site manager' },
  { id: 'LF', username: 'lena', name: 'Lena Fischer', short: 'L. Fischer', role: 'admin', title: 'Admin · supervisor' },
  { id: 'KA', username: 'kemi', name: 'Kemi Adeyemi', short: 'K. Adeyemi', role: 'tech', title: 'Shift technician' },
  { id: 'RM', username: 'ravi', name: 'Ravi Menon', short: 'R. Menon', role: 'tech', title: 'Shift technician' },
  { id: 'TB', username: 'tunde', name: 'Tunde Bello', short: 'T. Bello', role: 'tech', title: 'Maintenance technician' },
];
