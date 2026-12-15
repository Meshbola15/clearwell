import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** "Stop P-101? Raw water drops by 20.4 ML/d." → ["Stop P-101?", "Raw water drops by 20.4 ML/d."] */
const splitQuestion = (text: string): [string, string] => {
  const i = text.indexOf('?');
  return i > 0 && i < text.length - 1 ? [text.slice(0, i + 1), text.slice(i + 1).trim()] : [text, ''];
};

interface Props {
  /** Either a title and body, or one question to split at its "?". */
  title?: string;
  body?: ReactNode;
  question?: string;
  children?: ReactNode;
  /** Red for commands that stop, close or take things out of service. */
  danger?: boolean;
  confirmLabel: string;
  confirmCls?: string;
  confirmDis?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  /** For messages with a single OK. */
  hideCancel?: boolean;
}

/**
 * A confirmation dialog over the whole app. Esc and a click on the backdrop cancel; Tab stays inside.
 * Focus starts on Cancel for dangerous commands, so Enter alone never stops a machine.
 */
export default function Modal({ question, children, danger, confirmLabel, confirmCls, confirmDis, onConfirm, onCancel, hideCancel, ...props }: Props) {
  const [qTitle, qBody] = question ? splitQuestion(question) : ['', ''];
  const title = props.title ?? qTitle, body = props.body ?? (qBody || undefined);
  const box = useRef<HTMLDivElement>(null);
  const cancelFn = useRef(onCancel);
  useEffect(() => { cancelFn.current = onCancel; }, [onCancel]);

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    const el = box.current;
    const first = el?.querySelector<HTMLElement>(danger && !hideCancel ? '[data-cancel]' : '[data-autofocus], input, [data-confirm]');
    first?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); cancelFn.current(); return; }
      if (e.key !== 'Tab' || !el) return;
      const f = [...el.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])')];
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
    // Runs once per opening; the latest cancel handler is read through cancelFn.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return createPortal(
    <div className="cw-modal-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div ref={box} className={'cw-modal' + (danger ? ' red' : '')} role="alertdialog" aria-modal="true" aria-labelledby="cw-modal-t" aria-describedby={body ? 'cw-modal-b' : undefined}>
        <div className="cw-modal-h">
          {danger ? (
            <span className="cw-modal-i" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg>
            </span>
          ) : null}
          <h2 id="cw-modal-t">{title}</h2>
        </div>
        {body ? <p id="cw-modal-b">{body}</p> : null}
        {children}
        <div className="cw-modal-a">
          {hideCancel ? null : <button className="cw-ghost" data-cancel onClick={onCancel}>Cancel</button>}
          <button className={confirmCls ?? (danger ? 'cw-danger' : 'cw-primary')} data-confirm disabled={confirmDis} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
