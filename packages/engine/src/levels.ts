/** Level movement: must-play levels, winning the game, dragging. See SPEC.md. */
import type { Rank, Suit } from './cards.js';
import type { Play } from './combos.js';

export const DEFAULT_MUST_PLAY: readonly Rank[] = [5, 10, 11, 13, 14];

export type Advance = { level: Rank; wonGame: boolean };

/**
 * Moves a team up `steps` levels, one at a time.
 * Stops on a must-play level the team has not played yet.
 * Moving up from A wins the game (A is must-play, so the team has played it by then).
 */
export function advance(
  from: Rank,
  steps: number,
  played: ReadonlySet<Rank>,
  mustPlay: readonly Rank[] = DEFAULT_MUST_PLAY,
): Advance {
  let level = from;
  for (let i = 0; i < steps; i++) {
    if (level === 14) return { level, wonGame: true };
    level = (level + 1) as Rank;
    if (mustPlay.includes(level) && !played.has(level)) break;
  }
  return { level, wonGame: false };
}

/**
 * Dragging: the host team playing J (or A) for the first time loses the hand, and the
 * opponents took the last trick with the King-suit J (or A). Returns the new level, or null.
 */
export function dragTo(input: {
  hostLevel: Rank;
  firstTimeAtLevel: boolean;
  opponentsWonHand: boolean;
  opponentsWonLastTrick: boolean;
  lastTrickWinningPlay: Play;
  kingSuit: Suit | null;
}): Rank | null {
  const target = input.hostLevel === 11 ? 2 : input.hostLevel === 14 ? 11 : null;
  if (target === null) return null;
  if (!input.firstTimeAtLevel || !input.opponentsWonHand || !input.opponentsWonLastTrick) return null;
  const usedKingLevelCard = input.lastTrickWinningPlay.cards.some(
    (c) => c.kind === 'normal' && c.rank === input.hostLevel && c.suit === input.kingSuit,
  );
  return usedKingLevelCard ? target : null;
}
