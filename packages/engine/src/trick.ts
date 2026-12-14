/** Deciding who wins a trick. See SPEC.md "Who wins a trick". */
import type { Card } from './cards.js';
import { classify, shapeOf, type Play } from './combos.js';
import type { HandContext } from './context.js';

/** The top of a play's largest part decides comparisons, including for throws. */
function topOf(play: Play): number {
  return play.parts[0]!.top;
}

/**
 * Returns the index of the winning play: 0 is the lead, 1 to 3 the followers in order.
 * A follower wins only with the same shape as the lead, either higher in the led suit
 * or with King cards when the lead was a plain suit. On equal strength the earlier play wins.
 */
export function trickWinner(plays: readonly (readonly Card[])[], ctx: HandContext): number {
  const lead = classify(plays[0] ?? [], ctx);
  if (!lead) throw new Error('The lead must be one effective suit.');
  const shape = shapeOf(lead);
  let best = lead;
  let bestIndex = 0;

  for (let i = 1; i < plays.length; i++) {
    const play = classify(plays[i]!, ctx);
    if (!play || shapeOf(play) !== shape) continue;
    if (beats(play, best, lead)) {
      best = play;
      bestIndex = i;
    }
  }
  return bestIndex;
}

function beats(play: Play, best: Play, lead: Play): boolean {
  if (play.effSuit === lead.effSuit) {
    return best.effSuit === lead.effSuit && topOf(play) > topOf(best);
  }
  if (play.effSuit === 'KING') {
    return best.effSuit !== 'KING' || topOf(play) > topOf(best);
  }
  return false;
}

/** The winning combination of a trick, used for the bottom multiplier and dragging. */
export function winningPlay(plays: readonly (readonly Card[])[], ctx: HandContext): Play {
  const play = classify(plays[trickWinner(plays, ctx)]!, ctx);
  if (!play) throw new Error('Unreachable: a winning play is always one effective suit.');
  return play;
}
