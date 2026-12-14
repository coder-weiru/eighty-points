/** Scoring a hand. See SPEC.md "Scoring a hand and moving levels" and "The bottom". */
import { pointsIn, type Card } from './cards.js';
import type { Play } from './combos.js';

/** Bottom multiplier from the last trick's winning play: single x2, pair x4, consecutive pairs x8. */
export function bottomMultiplier(winning: Play, cap: 2 | 4 | 8 = 8): number {
  const pairs = Math.max(...winning.parts.map((p) => p.pairs));
  const m = pairs >= 2 ? 8 : pairs === 1 ? 4 : 2;
  return Math.min(m, cap);
}

export type HandScoreInput = {
  /** Points in tricks the opponents won. */
  trickPoints: number;
  bottom: readonly Card[];
  opponentsWonLastTrick: boolean;
  lastTrickWinningPlay: Play;
  cap?: 2 | 4 | 8;
};

export function opponentsTotal(input: HandScoreInput): number {
  if (!input.opponentsWonLastTrick) return input.trickPoints;
  return input.trickPoints + pointsIn(input.bottom) * bottomMultiplier(input.lastTrickWinningPlay, input.cap);
}

export type Outcome = { hostTeamKeeps: boolean; steps: number };

/**
 * The level table. Every 40 points is one step.
 * 0: host +3, 5-35: host +2, 40-75: host +1,
 * 80-115: opponents host +0, 120-155: opponents +1, 160+: opponents +2.
 */
export function outcome(opponentsPoints: number): Outcome {
  if (opponentsPoints <= 0) return { hostTeamKeeps: true, steps: 3 };
  if (opponentsPoints < 40) return { hostTeamKeeps: true, steps: 2 };
  if (opponentsPoints < 80) return { hostTeamKeeps: true, steps: 1 };
  if (opponentsPoints < 120) return { hostTeamKeeps: false, steps: 0 };
  if (opponentsPoints < 160) return { hostTeamKeeps: false, steps: 1 };
  return { hostTeamKeeps: false, steps: 2 };
}
