import type { KeyboardEvent } from 'react';

/** Makes an SVG group behave like a button: focusable, and Enter or Space clicks it. */
export const keys = (fn: () => void) => ({
  role: 'button', tabIndex: 0,
  onClick: fn,
  onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } },
});
