/** Seeded shuffle and the draw order. See ADR 0011. The engine never creates randomness. */
import { fullDeck, type Card } from './cards.js';

export type Seat = 0 | 1 | 2 | 3;

/** xoshiro128** seeded from 16 bytes. Deterministic for a given seed. */
function rng(seed: Uint8Array): () => number {
  if (seed.length < 16) throw new Error('Seed must be at least 16 bytes.');
  const view = new DataView(seed.buffer, seed.byteOffset, 16);
  let a = view.getUint32(0), b = view.getUint32(4), c = view.getUint32(8), d = view.getUint32(12);
  if ((a | b | c | d) === 0) a = 1;
  const rotl = (x: number, k: number) => (x << k) | (x >>> (32 - k));
  return () => {
    const result = Math.imul(rotl(Math.imul(b, 5), 7), 9) >>> 0;
    const t = b << 9;
    c ^= a; d ^= b; b ^= c; a ^= d; c ^= t; d = rotl(d, 11);
    return result / 4294967296;
  };
}

/** Fisher-Yates over the 108-card deck. */
export function shuffle(seed: Uint8Array): Card[] {
  const deck = fullDeck();
  const next = rng(seed);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  return deck;
}

/** Seat that draws card i of the 100 drawn cards, counter-clockwise from `first`. */
export function drawSeat(i: number, first: Seat): Seat {
  return ((first + i) % 4) as Seat;
}

/** Splits a shuffled deck into four 25-card hands and the 8-card bottom. */
export function deal(deck: readonly Card[], first: Seat): { hands: [Card[], Card[], Card[], Card[]]; bottom: Card[] } {
  const hands: [Card[], Card[], Card[], Card[]] = [[], [], [], []];
  for (let i = 0; i < 100; i++) hands[drawSeat(i, first)].push(deck[i]!);
  return { hands, bottom: deck.slice(100) };
}
