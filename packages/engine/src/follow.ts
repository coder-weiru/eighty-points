/** Following rules. See SPEC.md "Following rules". */
import type { Card } from './cards.js';
import { longestRun, pairCount, type Play } from './combos.js';
import { effSuit, type EffSuit, type HandContext } from './context.js';

export type RuleResult = { ok: true } | { ok: false; code: string; message: string };

const OK: RuleResult = { ok: true };
const SUIT_NAMES: Record<EffSuit, string> = {
  S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs', KING: 'King cards',
};

function fail(code: string, message: string): RuleResult {
  return { ok: false, code, message };
}

/**
 * Checks a follower's cards against the lead.
 * `hand` is the follower's whole hand before playing; `played` must be a subset of it.
 */
export function validateFollow(
  hand: readonly Card[],
  lead: Play,
  played: readonly Card[],
  ctx: HandContext,
): RuleResult {
  const n = lead.cards.length;
  if (played.length !== n) return fail('WRONG_COUNT', `Play ${n} card${n === 1 ? '' : 's'}.`);

  const handIds = new Set(hand.map((c) => c.id));
  if (!played.every((c) => handIds.has(c.id))) return fail('NOT_IN_HAND', 'That card is not in your hand.');
  if (new Set(played.map((c) => c.id)).size !== played.length) return fail('DUPLICATE', 'A card was played twice.');

  const suit = lead.effSuit;
  const inSuit = (c: Card) => effSuit(c, ctx) === suit;
  const held = hand.filter(inSuit);
  const followed = played.filter(inSuit);
  const name = SUIT_NAMES[suit];

  // Follow suit: as many led-suit cards as possible, up to n.
  if (followed.length < Math.min(n, held.length)) return fail('MUST_FOLLOW', `You must follow ${name}.`);

  // Consecutive pairs: a follower holding a run must play it, up to the lead's length.
  const leadRun = Math.max(...lead.parts.map((p) => p.pairs));
  if (leadRun >= 2) {
    const need = Math.min(leadRun, longestRun(held, ctx));
    if (need >= 2 && longestRun(followed, ctx) < need) {
      return fail('MUST_PLAY_RUN', `You must play your consecutive pairs in ${name}.`);
    }
  }

  // Pairs: as many pairs of the led suit as the lead has, while they last.
  const leadPairs = lead.parts.reduce((sum, p) => sum + p.pairs, 0);
  if (leadPairs > 0) {
    const need = Math.min(leadPairs, pairCount(held));
    if (pairCount(followed) < need) return fail('MUST_PLAY_PAIR', `You must play your pairs in ${name}.`);
  }

  return OK;
}
