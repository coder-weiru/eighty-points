/** Singles, pairs, consecutive pairs and throws. See SPEC.md "Consecutive pairs" and "Throws". */
import { faceKey, type Card } from './cards.js';
import { effSuit, runIndex, strength, type EffSuit, type HandContext } from './context.js';

export type PartType = 'single' | 'pair' | 'tractor';

export type Part = {
  type: PartType;
  /** Number of pairs: 0 for a single, 1 for a pair, 2+ for consecutive pairs. */
  pairs: number;
  cards: Card[];
  /** Strength of the highest card in the part. */
  top: number;
};

export type Play = {
  effSuit: EffSuit;
  cards: Card[];
  /** Largest parts first. More than one part means a throw. */
  parts: Part[];
};

/** Groups cards into faces that appear twice (pairs) and once (singles). */
export function splitPairs(cards: readonly Card[]): { pairs: Card[][]; singles: Card[] } {
  const byFace = new Map<string, Card[]>();
  for (const c of cards) {
    const k = faceKey(c);
    const list = byFace.get(k);
    if (list) list.push(c);
    else byFace.set(k, [c]);
  }
  const pairs: Card[][] = [];
  const singles: Card[] = [];
  for (const group of byFace.values()) {
    if (group.length === 2) pairs.push(group);
    else singles.push(...group);
  }
  return { pairs, singles };
}

function partTop(cards: readonly Card[], ctx: HandContext): number {
  return Math.max(...cards.map((c) => strength(c, ctx)));
}

function compareParts(a: Part, b: Part): number {
  return b.pairs - a.pairs || b.cards.length - a.cards.length || b.top - a.top;
}

/**
 * Splits cards of one effective suit into parts: the longest consecutive pairs
 * first, then pairs, then singles.
 */
export function decompose(cards: readonly Card[], ctx: HandContext): Part[] {
  const { pairs, singles } = splitPairs(cards);
  const parts: Part[] = [];

  // Pairs that can join a run, grouped by printed suit and sorted by run position.
  const runnable = new Map<string, { idx: number; pair: Card[] }[]>();
  for (const pair of pairs) {
    const first = pair[0]!;
    const idx = runIndex(first, ctx);
    if (idx === null || first.kind !== 'normal') {
      parts.push({ type: 'pair', pairs: 1, cards: pair, top: partTop(pair, ctx) });
      continue;
    }
    const list = runnable.get(first.suit) ?? [];
    list.push({ idx, pair });
    runnable.set(first.suit, list);
  }
  for (const list of runnable.values()) {
    list.sort((a, b) => a.idx - b.idx);
    let run: Card[][] = [];
    let prev = Number.NaN;
    const flush = () => {
      if (run.length === 0) return;
      const flat = run.flat();
      parts.push({
        type: run.length >= 2 ? 'tractor' : 'pair',
        pairs: run.length,
        cards: flat,
        top: partTop(flat, ctx),
      });
      run = [];
    };
    for (const { idx, pair } of list) {
      if (idx !== prev + 1) flush();
      run.push(pair);
      prev = idx;
    }
    flush();
  }
  for (const c of singles) parts.push({ type: 'single', pairs: 0, cards: [c], top: strength(c, ctx) });
  return parts.sort(compareParts);
}

/** Classifies a play. Returns null if the cards are not all one effective suit. */
export function classify(cards: readonly Card[], ctx: HandContext): Play | null {
  if (cards.length === 0) return null;
  const suit = effSuit(cards[0]!, ctx);
  if (!cards.every((c) => effSuit(c, ctx) === suit)) return null;
  return { effSuit: suit, cards: [...cards], parts: decompose(cards, ctx) };
}

/** A play's shape: its parts' sizes, largest first, e.g. "2,1,0" for a tractor, a pair and a single. */
export function shapeOf(play: Play): string {
  return play.parts.map((p) => `${p.type}:${p.pairs}`).join(',');
}

export function isThrow(play: Play): boolean {
  return play.parts.length > 1;
}

/** Longest run of consecutive pairs available in these cards (0 if none, 1 for a lone pair). */
export function longestRun(cards: readonly Card[], ctx: HandContext): number {
  return Math.max(0, ...decompose(cards, ctx).map((p) => p.pairs));
}

export function pairCount(cards: readonly Card[]): number {
  return splitPairs(cards).pairs.length;
}

