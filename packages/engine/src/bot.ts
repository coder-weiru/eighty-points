/** A simple legal-play bot, for simulated games in tests and as a stand-in later. Not a strong player. */
import { parseCard, type Card } from './cards.js';
import { classify, decompose, longestRun, splitPairs } from './combos.js';
import { effSuit, runIndex, strength } from './context.js';
import { handContext, type Action, type GameState } from './game.js';
import type { Seat } from './shuffle.js';

/** Returns a legal action for this seat right now, or null if it has nothing to do. */
export function botAction(state: GameState, seat: Seat): Action | null {
  const h = state.hand;
  if (!h || state.phase !== 'hand') return null;
  const ctx = handContext(h);
  const hand = h.hands[seat].map(parseCard);
  const byStrength = (a: Card, b: Card) => strength(a, ctx) - strength(b, ctx);

  if (h.pendingOverturn) return h.declaration?.seat === seat ? { type: 'pass', seat } : null;
  if (h.phase === 'finalCall') return h.finalCallPassed.includes(seat) ? null : { type: 'pass', seat };
  if (h.phase === 'bottom') {
    if (seat !== h.hostSeat) return null;
    // Bury the 8 weakest plain cards (King cards last).
    const sorted = [...hand].sort((a, b) => Number(effSuit(a, ctx) === 'KING') - Number(effSuit(b, ctx) === 'KING') || byStrength(a, b));
    return { type: 'bury', seat, cardIds: sorted.slice(0, 8).map((c) => c.id) };
  }
  if (h.phase === 'warningDecision') {
    return h.pendingWarningLoss !== null && seat % 2 !== h.pendingWarningLoss ? { type: 'claim', seat } : null;
  }
  if (h.phase !== 'playing' || h.turn !== seat) return null;

  if (h.trick.length === 0) {
    const lowest = [...hand].sort(byStrength)[0]!;
    return { type: 'play', seat, cardIds: [lowest.id] };
  }

  const lead = classify(h.trick[0]!.cardIds.map(parseCard), ctx)!;
  const n = lead.cards.length;
  const held = hand.filter((c) => effSuit(c, ctx) === lead.effSuit).sort(byStrength);
  const others = hand.filter((c) => effSuit(c, ctx) !== lead.effSuit).sort(byStrength);
  if (held.length <= n) return { type: 'play', seat, cardIds: [...held, ...others.slice(0, n - held.length)].map((c) => c.id) };

  const chosen: Card[] = [];
  const take = (cs: readonly Card[]) => {
    for (const c of cs) if (chosen.length < n && !chosen.includes(c)) chosen.push(c);
  };
  // Consecutive pairs first, then pairs, then the lowest singles.
  const leadRun = Math.max(...lead.parts.map((p) => p.pairs));
  const need = Math.min(leadRun, longestRun(held, ctx));
  if (leadRun >= 2 && need >= 2) {
    const run = decompose(held, ctx).find((p) => p.pairs >= need)!;
    const sorted = [...run.cards].sort((a, b) => (runIndex(a, ctx) ?? 0) - (runIndex(b, ctx) ?? 0));
    take(sorted.slice(0, need * 2));
  }
  const leadPairs = lead.parts.reduce((sum, p) => sum + p.pairs, 0);
  for (const pair of splitPairs(held.filter((c) => !chosen.includes(c))).pairs) {
    if (splitPairs(chosen).pairs.length >= leadPairs || chosen.length + 2 > n) break;
    take(pair);
  }
  take(held);
  return { type: 'play', seat, cardIds: chosen.map((c) => c.id) };
}

