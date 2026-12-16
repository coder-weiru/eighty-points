/** How the game screen is laid out for a window size. Pure, so it can be tested. */
import { CARD_H } from './cardSize';

export type GameLayout = {
  /** Table on the left, hand and buttons on the right. */
  landscape: boolean;
  /** Card size in the hand. */
  handScale: number;
  /** Largest table diameter. */
  tableMax: number;
  /** Width of the table column in landscape. */
  tableColumn: number;
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function gameLayout(width: number, height: number): GameLayout {
  const landscape = width > height * 1.15;
  if (landscape) {
    // The table keeps its upright size; the freed width goes to two bigger rows of cards, sized to the height
    // left after the status and buttons.
    const tableColumn = Math.round(clamp(height * 1.05, 330, width * 0.48));
    const handScale = clamp((height - 170) / (2 * (CARD_H + 22)), 1, 1.9);
    return { landscape, handScale: Math.round(handScale * 100) / 100, tableMax: 290 * clamp(height / 600, 1, 1.4), tableColumn };
  }
  // Upright: phones keep today's size; tablets get bigger cards and a bigger table.
  const handScale = clamp(width / 420, 1, 1.55);
  return { landscape, handScale: Math.round(handScale * 100) / 100, tableMax: 290 * clamp(width / 500, 1, 1.5), tableColumn: width };
}
