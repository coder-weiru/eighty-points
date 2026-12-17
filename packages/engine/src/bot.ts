/** The bot that fills empty seats: declares on a long suit, wins points, and feeds points to its partner. */
import { cardPoints, parseCard, pointsIn, sameFace, type Card, type CardId } from './cards.js';
import { classify, decompose, longestRun, splitPairs } from './combos.js';
import { effSuit, runIndex, strength, type HandContext } from './context.js';
import { handContext, lateStrengthenCard, type Action, type GameState } from './game.js';
import type { Seat } from './shuffle.js';
import { trickWinner } from './trick.js';

export type BotOptions = {
  /** The original lowest-card bot: never declares, always leads and follows low. Kept to measure the smart bot against. */
  basic?: boolean;
};

/** Returns a legal action for this seat right now, or null if it has nothing to do. */
export function botAction(state: GameState, seat: Seat, opts: BotOptions = {}): Action | null {
  const claim = state.redealClaim;
  if (state.phase === 'redealPending' && claim && claim.cardIds.length > 0) {
    // A bot checks the rebel's cards (the engine already did) and agrees.
    return seat !== claim.seat && !claim.agreed.includes(seat) ? { type: 'agreeRedeal', seat } : null;
  }
  const h = state.hand;
  if (!h || state.phase !== 'hand') return null;
  const ctx = handContext(h);
  const hand = h.hands[seat].map(parseCard);
  const byStrength = (a: Card, b: Card) => strength(a, ctx) - strength(b, ctx);

  if (h.pendingOverturn) {
    if (h.declaration?.seat !== seat) return null;
    if (!opts.basic) {
      const called = parseCard(h.declaration.cardIds[0]!);
      const twin = hand.find((c) => c.id !== called.id && sameFace(c, called));
      if (twin) return { type: 'strengthen', seat, cardId: twin.id };
    }
    return { type: 'pass', seat };
  }
  const late = h.phase === 'finalCall' && h.openStrengthen?.seat === seat ? lateStrengthenCard(h) : null;
  if (late) return opts.basic ? { type: 'pass', seat } : { type: 'strengthen', seat, cardId: late };
  if (h.phase === 'drawing' || h.phase === 'finalCall') {
    const call = opts.basic ? null : chooseDeclare(state, seat);
    if (call) return { type: 'declare', seat, cardIds: call };
    return h.phase === 'finalCall' && !h.finalCallPassed.includes(seat) ? { type: 'pass', seat } : null;
  }
  if (h.phase === 'bottom') {
    if (seat !== h.hostSeat) return null;
    const bury = opts.basic ? [...hand].sort(byStrength).sort((a, b) => Number(isKing(a, ctx)) - Number(isKing(b, ctx))).slice(0, 8) : chooseBury(hand, ctx);
    return { type: 'bury', seat, cardIds: bury.map((c) => c.id) };
  }
  if (h.phase === 'warningDecision') {
    return h.pendingWarningLoss !== null && seat % 2 !== h.pendingWarningLoss ? { type: 'claim', seat } : null;
  }
  if (h.phase !== 'playing' || h.turn !== seat) return null;

  if (h.trick.length === 0) {
    const card = opts.basic ? [...hand].sort(byStrength)[0]! : chooseLead(hand, ctx);
    return { type: 'play', seat, cardIds: Array.isArray(card) ? card.map((c) => c.id) : [card.id] };
  }

  const plays = h.trick.map((p) => p.cardIds.map(parseCard));
  const lead = classify(plays[0]!, ctx)!;
  const n = lead.cards.length;
  const winner = h.trick[trickWinner(plays, ctx)]!.seat;
  const partnerWinning = !opts.basic && winner === ((seat + 2) % 4);
  const trickPoints = pointsIn(plays.flat());
  const last = h.trick.length === 3;
  const held = hand.filter((c) => effSuit(c, ctx) === lead.effSuit).sort(byStrength);
  // Fillers: points to a winning partner, otherwise the cards that cost least to lose.
  const fillOrder = (cs: Card[]): Card[] =>
    opts.basic ? cs : partnerWinning ? [...cs].sort((a, b) => cardPoints(b) - cardPoints(a) || cost(a, ctx) - cost(b, ctx)) : [...cs].sort((a, b) => cost(a, ctx) - cost(b, ctx));
  const others = fillOrder(hand.filter((c) => effSuit(c, ctx) !== lead.effSuit).sort(byStrength));

  if (n === 1 && !opts.basic) {
    const wins = (c: Card) => trickWinner([...plays, [c]], ctx) === plays.length;
    const pick = (c: Card): Action => ({ type: 'play', seat, cardIds: [c.id] });
    if (held.length > 0) {
      if (partnerWinning && (last || partnerSafe(plays, ctx))) return pick(fillOrder(held)[0]!);
      const winners = held.filter(wins);
      if (winners.length > 0 && !partnerWinning && (last || trickPoints > 0 || isTop(winners[winners.length - 1]!, ctx))) {
        return pick(last ? winners[0]! : winners[winners.length - 1]!);
      }
      return pick([...held].sort((a, b) => cost(a, ctx) - cost(b, ctx))[0]!);
    }
    if (!partnerWinning && (trickPoints >= 10 || (last && trickPoints > 0))) {
      const trump = hand.filter((c) => isKing(c, ctx) && wins(c)).sort(byStrength)[0];
      if (trump) return pick(trump);
    }
    return pick(others[0]!);
  }

  if (held.length <= n) return { type: 'play', seat, cardIds: [...held, ...others.slice(0, n - held.length)].map((c) => c.id) };

  const chosen: Card[] = [];
  const take = (cs: readonly Card[]) => {
    for (const c of cs) if (chosen.length < n && !chosen.includes(c)) chosen.push(c);
  };
  // Consecutive pairs first, then pairs, then singles.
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
  take(fillOrder(held));
  return { type: 'play', seat, cardIds: chosen.map((c) => c.id) };
}

const isKing = (c: Card, ctx: HandContext) => effSuit(c, ctx) === 'KING';
const isAce = (c: Card) => c.kind === 'normal' && c.rank === 14;

/** What a card is worth keeping: King cards most, then points, then Aces, then by strength. */
function cost(c: Card, ctx: HandContext): number {
  return (isKing(c, ctx) ? 1000 : 0) + cardPoints(c) * 10 + (isAce(c) ? 30 : 0) + strength(c, ctx);
}

/** A card nobody can beat in its own suit: a plain Ace, or the big joker. */
function isTop(c: Card, ctx: HandContext): boolean {
  return (!isKing(c, ctx) && isAce(c)) || strength(c, ctx) >= 100;
}

/** The partner's winning card is safe enough to feed points to: an Ace, or King cards over a plain lead. */
function partnerSafe(plays: readonly (readonly Card[])[], ctx: HandContext): boolean {
  const best = plays[trickWinner(plays, ctx)]!;
  const lead = classify(plays[0]!, ctx)!;
  return best.some((c) => isTop(c, ctx)) || (lead.effSuit !== 'KING' && best.every((c) => isKing(c, ctx)));
}

/** The lead: a plain Ace, then a high plain pair, then a low card from the shortest plain suit. */
function chooseLead(hand: readonly Card[], ctx: HandContext): Card | Card[] {
  const plain = hand.filter((c) => !isKing(c, ctx));
  const ace = plain.find(isAce);
  if (ace) return ace;
  const pair = splitPairs(plain).pairs.find((p) => p[0]!.kind === 'normal' && p[0]!.rank >= 12);
  if (pair) return [...pair];
  const len = (c: Card) => plain.filter((d) => effSuit(d, ctx) === effSuit(c, ctx)).length;
  const safe = plain.filter((c) => cardPoints(c) === 0);
  const pool = safe.length > 0 ? safe : plain.length > 0 ? plain : [...hand];
  return [...pool].sort((a, b) => len(a) - len(b) || strength(a, ctx) - strength(b, ctx))[0]!;
}

/**
 * Declaring a King suit during the draw: call with a level card when that suit is long enough to lead
 * the hand, and overturn an opponent's single call with a level pair of a clearly better suit.
 * Returns the card ids to declare, or null.
 */
export function chooseDeclare(state: GameState, seat: Seat): CardId[] | null {
  const h = state.hand!;
  if (h.declaredSeats.includes(seat)) return null;
  if (h.phase === 'finalCall' && h.finalCallPassed.includes(seat)) return null;
  const level = h.redeal && h.hostSeat === null ? state.teams[seat % 2]!.level : h.level;
  if (level === null) return null;
  const hand = h.hands[seat].map(parseCard);
  const levelCards = hand.filter((c): c is Card & { kind: 'normal' } => c.kind === 'normal' && c.rank === level);
  if (levelCards.length === 0) return null;
  const score = (suit: string) =>
    hand.filter((c) => c.kind === 'normal' && c.suit === suit && c.rank !== level).length + 2 * levelCards.filter((c) => c.suit === suit).length;

  if (!h.declaration) {
    const best = [...levelCards].sort((a, b) => score(b.suit) - score(a.suit))[0]!;
    const enough = h.phase === 'finalCall' || score(best.suit) >= Math.max(4, Math.ceil(hand.length * 0.3));
    if (!enough) return null;
    const twin = levelCards.find((c) => c.id !== best.id && sameFace(c, best));
    return twin ? [best.id, twin.id] : [best.id];
  }
  if (h.declaration.locked || h.declaration.seat % 2 === seat % 2) return null;
  const current = parseCard(h.declaration.cardIds[0]!);
  const currentScore = current.kind === 'normal' ? score(current.suit) : 0;
  for (const c of [...levelCards].sort((a, b) => score(b.suit) - score(a.suit))) {
    const twin = levelCards.find((d) => d.id !== c.id && sameFace(d, c));
    if (twin && score(c.suit) >= currentScore + 3) return [c.id, twin.id];
  }
  return null;
}

/**
 * The host's 8 cards to bury. Points in the bottom can go to the other side (doubled), so point cards
 * (5, 10, K) stay in hand, and so do King cards, Aces and pairs. Low cards of short plain suits go first,
 * since emptying a suit lets the host cut in with King cards later.
 */
export function chooseBury(hand: readonly Card[], ctx: HandContext): Card[] {
  const suitLen = new Map<string, number>();
  for (const c of hand) suitLen.set(effSuit(c, ctx), (suitLen.get(effSuit(c, ctx)) ?? 0) + 1);
  const twins = new Set(splitPairs(hand).pairs.flat());
  const keep = (c: Card): number => {
    const king = effSuit(c, ctx) === 'KING';
    return (
      (king ? 1000 + strength(c, ctx) : 0) +
      cardPoints(c) * 10 + // 5 → 50, 10 and K → 100
      (twins.has(c) ? 40 : 0) +
      (c.kind === 'normal' && c.rank === 14 ? 60 : 0) +
      strength(c, ctx) +
      (suitLen.get(effSuit(c, ctx)) ?? 0) * 3 // a longer suit is worth keeping; a short one is worth emptying
    );
  };
  return [...hand].sort((a, b) => keep(a) - keep(b)).slice(0, 8);
}
