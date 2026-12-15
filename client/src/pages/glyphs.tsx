import type { PlaceKind } from '../../../shared/catalog';

/** A small symbol for each kind of building, drawn in a 56 x 40 box centred on (0, 0). */
export function Glyph({ kind }: { kind: PlaceKind }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (kind) {
    case 'hospital': case 'health': return <path {...p} d="M0 -9V9M-9 0H9" strokeWidth={3} />;
    case 'care': return <path {...p} d="M0 8C-10 1-10-7-4.5-7-2-7 0-5 0-3 0-5 2-7 4.5-7 10-7 10 1 0 8Z" />;
    case 'school': return <path {...p} d="M-5 9V-9M-5-9H7L4-5 7-1H-5" />;
    case 'church': return <path {...p} d="M-8 9V-1L0-8 8-1V9ZM0-8V-14M-3-11H3" />;
    case 'fire': return <path {...p} d="M0 9C-6 9-8 4-6-1-4 2-3 2-3 0-3-4 0-7 2-10 2-6 7-3 7 2 7 6 4 9 0 9Z" />;
    case 'sport': return <path {...p} d="M-11-2C-7-6-4 2 0-2 4-6 7 2 11-2M-11 5C-7 1-4 9 0 5 4 1 7 9 11 5" />;
    case 'market': return <path {...p} d="M-11-4H11L9-9H-9ZM-11-4C-11 0-5 0-5-4-5 0 1 0 1-4 1 0 7 0 7-4 7 0 11 0 11-4M-9 0V9H9V0" />;
    case 'industry': return <path {...p} d="M-11 9V-2L-5-6V-2L1-6V-2L7-6V-12H10V9Z" />;
    case 'station': return <path {...p} d="M-7 9-3-9M7 9 3-9M-6 4H6M-5 0H5M-4-4H4" />;
  }
}
