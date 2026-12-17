/** Where each card of the hand fan sits, and which card a finger is on. Pure, so it can be tested. */
import { CARD_H, CARD_W } from './cardSize';

export type HandGeometry = {
  rowHeight: number;
  rows: { top: number; left: number; width: number; step: number; cards: { left: number; top: number; rotate: number }[] }[];
};

const PAD = 6;
const ROW_GAP = -6;

/** Lays out n cards, drawn at `scale`, in a curved fan inside a box `width` wide, in two rows above 18 cards. */
export function handLayout(n: number, width: number, scale = 1): HandGeometry {
  const half = Math.ceil(n / 2);
  const sizes = n > 18 ? [half, n - half] : [n];
  const cw = CARD_W * scale;
  const rowHeight = CARD_H * scale + 22;
  return {
    rowHeight,
    rows: sizes.map((m, r) => {
      // Leave room at the ends for the tilt of the outer cards, which grows with the card size.
      const pad = PAD + cw * 0.18;
      const step = m <= 1 ? 0 : Math.min(cw + 2, (width - cw - pad * 2) / (m - 1));
      const mid = (m - 1) / 2;
      const tilt = Math.min(1.6, 24 / Math.max(m, 1));
      const sag = m > 1 ? 10 / (mid * mid || 1) : 0;
      const rowWidth = cw + step * Math.max(0, m - 1);
      return {
        top: ROW_GAP + r * (rowHeight + ROW_GAP),
        left: (width - rowWidth) / 2,
        width: rowWidth,
        step,
        cards: Array.from({ length: m }, (_, i) => {
          const d = i - mid;
          return { left: i * step, top: 16 + sag * d * d, rotate: d * tilt };
        }),
      };
    }),
  };
}

/** The index (in the whole hand) of the card at (x, y), relative to the hand's box, or null if none. */
export function cardAt(geo: HandGeometry, x: number, y: number, raised = 0): number | null {
  // Above the cards: nothing, so a raised card drops again when the pointer heads for the buttons.
  // A tap passes `raised` so the top of a selected (raised) card still counts.
  if (y < geo.rows[0]!.top + 12 - raised) return null;
  let r = 0;
  if (geo.rows.length > 1 && y >= geo.rows[1]!.top + 16) r = 1;
  const row = geo.rows[r]!;
  const m = row.cards.length;
  if (m === 0) return null;
  const rx = x - row.left;
  if (rx < -8 || rx > row.width + 8) return null;
  const i = row.step > 0 ? Math.max(0, Math.min(m - 1, Math.floor(rx / row.step))) : 0;
  return (r === 1 ? geo.rows[0]!.cards.length : 0) + i;
}

/** A flick up: mostly vertical and at least 50 points. */
export const isSwipeUp = (dx: number, dy: number) => dy < -50 && Math.abs(dx) < Math.abs(dy) * 0.6;
