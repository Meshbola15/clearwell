import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * A panel that slides in from the right over the page. Esc, the close button and a click on the
 * backdrop close it; Tab stays inside. A confirmation opened from inside it sits on top and
 * handles Esc itself.
 */
export default function SideSheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const closeFn = useRef(onClose);
  useEffect(() => { closeFn.current = onClose; }, [onClose]);

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    const el = box.current;
    el?.querySelector<HTMLElement>('[data-close]')?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('.cw-modal')) return; // a confirmation on top owns the keyboard
      if (e.key === 'Escape') { e.preventDefault(); closeFn.current(); return; }
      if (e.key !== 'Tab' || !el) return;
      const f = [...el.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [tabindex="0"]')];
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      back?.focus?.();
    };
  }, []);

  return createPortal(
    <div className="cw-sheet-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className="cw-sheet" role="dialog" aria-modal="true" aria-label={label}>
        <button className="cw-sheet-x" data-close onClick={onClose} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
}
