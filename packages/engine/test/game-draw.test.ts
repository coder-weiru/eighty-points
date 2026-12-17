import { describe, expect, it } from 'vitest';
import { initialGame, parseCard, redealAgreed, suitFromBottom, viewFor, type GameState, type Seat } from '../src/index.js';
import { act, ids, refused, SEED } from './game-helpers.js';

function drawAll(s: GameState): GameState {
  while (s.hand!.drawn < 100 && !s.hand!.pendingOverturn) s = act(s, { type: 'drawNext' }).state;
  return s;
}

describe('Draw and first host (SPEC: Dealing and choosing the first host)', () => {
  it('draws 25 cards to each seat, then opens the last call', () => {
    const s = drawAll(act(initialGame(), { type: 'startHand', seed: SEED }).state);
    expect(s.hand!.hands.map((x) => x.length)).toEqual([25, 25, 25, 25]);
    expect(s.hand!.phase).toBe('finalCall');
  });

  it('has no host during the first draw until someone declares', () => {
    const s = drawAll(act(initialGame(), { type: 'startHand', seed: SEED }).state);
    expect(s.hand!.hostSeat).toBeNull();
  });

  it('makes the first player to draw a 2 the host when nobody declares in the first hand', () => {
    let s = act(initialGame(), { type: 'startHand', seed: SEED }).state;
    const deck = s.hand!.deck;
    const first = s.hand!.firstDrawSeat;
    const i = deck.findIndex((id) => { const c = parseCard(id); return c.kind === 'normal' && c.rank === 2; });
    s = drawAll(s);
    for (let k = 0; k < 4; k++) s = act(s, { type: 'pass', seat: ((first + k) % 4) as 0 | 1 | 2 | 3 }).state;
    expect(s.hand!.hostSeat).toBe((first + i) % 4);
  });

  it('picks the first drawer from the seed, like a dice roll', () => {
    const a = act(initialGame(), { type: 'startHand', seed: '01' + SEED.slice(2) }).state;
    const b = act(initialGame(), { type: 'startHand', seed: '02' + SEED.slice(2) }).state;
    expect(a.hand!.firstDrawSeat).toBe(1);
    expect(b.hand!.firstDrawSeat).toBe(2);
  });
});

describe('Declaring the King suit (SPEC: Declaring the King suit)', () => {
  // Start a hand, then give seats chosen cards by rewriting hands (decide checks hands only).
  function withHands(hands: string[][]): GameState {
    const s = act(initialGame(), { type: 'startHand', seed: SEED }).state;
    const h = s.hand!;
    return { ...s, hand: { ...h, level: 2, hands: hands.map((x) => ids(...x)) as typeof h.hands } };
  }

  it('declares with one level card and sets the King suit', () => {
    const s = act(withHands([['H2'], [], [], []]), { type: 'declare', seat: 0, cardIds: ids('H2') }).state;
    expect(s.hand!.kingSuit).toBe('H');
    expect(s.hand!.declaration).toMatchObject({ seat: 0, locked: false });
  });

  it('refuses jokers, other ranks, and a second declaration by the same player', () => {
    const s = withHands([['BJK', 'H3', 'H2', 'D2'], [], [], []]);
    expect(refused(s, { type: 'declare', seat: 0, cardIds: ids('BJK') })).toBe('JOKER');
    expect(refused(s, { type: 'declare', seat: 0, cardIds: ids('H3') })).toBe('NOT_LEVEL');
    const after = act(s, { type: 'declare', seat: 0, cardIds: ids('H2') }).state;
    expect(refused(after, { type: 'declare', seat: 0, cardIds: ids('D2') })).toBe('ALREADY_DECLARED');
  });

  it('overturns a single with a pair at once when the declarer cannot strengthen', () => {
    let s = withHands([['H2'], ['D2', "D2'"], ['S2', "S2'"], []]);
    s = act(s, { type: 'declare', seat: 0, cardIds: ids('H2') }).state;
    s = act(s, { type: 'declare', seat: 1, cardIds: ids('D2', "D2'") }).state;
    expect(s.hand!.pendingOverturn).toBeNull();
    expect(s.hand!.kingSuit).toBe('D');
    expect(s.hand!.declaration).toMatchObject({ seat: 1, locked: true });
    expect(refused(s, { type: 'declare', seat: 2, cardIds: ids('S2', "S2'") })).toBe('LOCKED');
  });

  it('does not ask a player who already declared to pass the last call', () => {
    let s = act(initialGame(), { type: 'startHand', seed: SEED }).state;
    // Draw until someone holds a 2, then let them declare it.
    let declarer = -1;
    while (s.hand!.drawn < 100) {
      s = act(s, { type: 'drawNext' }).state;
      if (declarer < 0) {
        const seat = s.hand!.hands.findIndex((h) => h.some((id) => { const c = parseCard(id); return c.kind === 'normal' && c.rank === 2; }));
        if (seat >= 0) {
          const id = s.hand!.hands[seat]!.find((x) => { const c = parseCard(x); return c.kind === 'normal' && c.rank === 2; })!;
          s = act(s, { type: 'declare', seat: seat as 0 | 1 | 2 | 3, cardIds: [id] }).state;
          declarer = seat;
        }
      }
      if (s.hand!.pendingOverturn) break;
    }
    expect(s.hand!.phase).toBe('finalCall');
    expect(s.hand!.finalCallPassed).toEqual([declarer]);
    expect(refused(s, { type: 'pass', seat: declarer as 0 | 1 | 2 | 3 })).toBe('ALREADY_PASSED');
    for (const seat of [0, 1, 2, 3].filter((x) => x !== declarer)) s = act(s, { type: 'pass', seat: seat as 0 | 1 | 2 | 3 }).state;
    expect(s.hand!.phase).toBe('bottom');
    expect(s.hand!.hostSeat).toBe(declarer);
    expect(s.hand!.hands[declarer]).toHaveLength(33);
  });

  it('keeps the first declarer as host of the first hand when a pair overturns the suit', () => {
    let s = withHands([['H2'], ['D2', "D2'"], [], []]);
    s = act(s, { type: 'declare', seat: 0, cardIds: ids('H2') }).state;
    expect(s.hand!.hostSeat).toBe(0);
    s = act(s, { type: 'declare', seat: 1, cardIds: ids('D2', "D2'") }).state;
    expect(s.hand!.kingSuit).toBe('D');
    expect(s.hand!.hostSeat).toBe(0);
  });

  it('asks a declarer who holds the identical card, and overturns if they let it go', () => {
    let s = withHands([['H2', "H2'"], ['D2', "D2'"], [], []]);
    s = act(s, { type: 'declare', seat: 0, cardIds: ids('H2') }).state;
    s = act(s, { type: 'declare', seat: 1, cardIds: ids('D2', "D2'") }).state;
    expect(s.hand!.pendingOverturn?.seat).toBe(1);
    expect(refused(s, { type: 'drawNext' })).toBe('WAITING');
    s = act(s, { type: 'pass', seat: 0 }).state;
    expect(s.hand!.kingSuit).toBe('D');
    expect(s.hand!.declaration).toMatchObject({ seat: 1, locked: true });
  });

  it('lets the declarer strengthen with the identical card and keep the call', () => {
    let s = withHands([['H2', "H2'"], ['D2', "D2'"], [], []]);
    s = act(s, { type: 'declare', seat: 0, cardIds: ids('H2') }).state;
    s = act(s, { type: 'declare', seat: 1, cardIds: ids('D2', "D2'") }).state;
    s = act(s, { type: 'strengthen', seat: 0, cardId: ids("H2'")[0]! }).state;
    expect(s.hand!.kingSuit).toBe('H');
    expect(s.hand!.declaration).toMatchObject({ seat: 0, locked: true });
    expect(s.hand!.pendingOverturn).toBeNull();
  });

  describe('late strengthen after an overturn', () => {
    /** Seat 0 calls ♥2, seat 1 overturns with ♦2 pairs, then seat 0 gets the second ♥2 (or not) and the draw ends. */
    function overturnThenEnd(drawTwin: boolean): GameState {
      let s = withHands([['H2'], ['D2', "D2'"], [], []]);
      s = act(s, { type: 'declare', seat: 0, cardIds: ids('H2') }).state;
      s = act(s, { type: 'declare', seat: 1, cardIds: ids('D2', "D2'") }).state;
      expect(s.hand!.pendingOverturn).toBeNull();
      expect(s.hand!.openStrengthen).toMatchObject({ seat: 0 });
      const h = s.hand!;
      const hands = h.hands.map((x) => [...x]) as typeof h.hands;
      if (drawTwin) hands[0].push(ids("H2'")[0]!);
      s = { ...s, hand: { ...h, hands, drawn: 99 } };
      return act(s, { type: 'drawNext' }).state;
    }

    it('waits at the last call for the caller, who wins the suit back with a card drawn later', () => {
      let s = overturnThenEnd(true);
      expect(s.hand!.phase).toBe('finalCall');
      expect(viewFor(s, 0).prompt).toBe('strengthen');
      expect(viewFor(s, 1).prompt).toBeUndefined();
      s = act(s, { type: 'strengthen', seat: 0, cardId: ids("H2'")[0]! }).state;
      expect(s.hand!.kingSuit).toBe('H');
      expect(s.hand!.declaration).toMatchObject({ seat: 0, locked: true });
      expect(s.hand!.declaration!.cardIds).toHaveLength(2);
      expect(s.hand!.phase).toBe('bottom');
    });

    it('keeps the overturn if the caller passes', () => {
      let s = overturnThenEnd(true);
      expect(refused(s, { type: 'pass', seat: 1 })).toBe('ALREADY_PASSED');
      s = act(s, { type: 'pass', seat: 0 }).state;
      expect(s.hand!.kingSuit).toBe('D');
      expect(s.hand!.declaration).toMatchObject({ seat: 1 });
      expect(s.hand!.phase).toBe('bottom');
    });

    it('hands out the bottom at once when the caller never got the matching card', () => {
      const s = overturnThenEnd(false);
      expect(s.hand!.phase).toBe('bottom');
      expect(s.hand!.kingSuit).toBe('D');
    });
  });

  it('never overturns a pair', () => {
    let s = withHands([['H2', "H2'"], ['D2', "D2'"], [], []]);
    s = act(s, { type: 'declare', seat: 0, cardIds: ids('H2', "H2'") }).state;
    expect(refused(s, { type: 'declare', seat: 1, cardIds: ids('D2', "D2'") })).toBe('LOCKED');
  });
});

describe('Last call and the bottom (SPEC: The bottom)', () => {
  it('reveals the bottom when nobody declares, then gives it to the host', () => {
    let s = act(initialGame(), { type: 'startHand', seed: SEED }).state;
    while (s.hand!.drawn < 100) s = act(s, { type: 'drawNext' }).state;
    for (const seat of [0, 1, 2, 3] as const) s = act(s, { type: 'pass', seat }).state;
    const h = s.hand!;
    expect(h.phase).toBe('bottom');
    expect(h.kingSuit).toBe(suitFromBottom(h.bottom, 2));
    expect(h.hands[h.hostSeat!]).toHaveLength(33);
  });

  it('gives each player one turn in the last call: a late declaration does not reopen it', () => {
    let s = act(initialGame(), { type: 'startHand', seed: SEED }).state;
    while (s.hand!.drawn < 100) s = act(s, { type: 'drawNext' }).state;
    const h = s.hand!;
    s = { ...s, hand: { ...h, level: 2, declaration: null, hands: [ids('D2'), ids('H2'), [], []] as typeof h.hands } };
    s = act(s, { type: 'pass', seat: 0 }).state;
    s = act(s, { type: 'declare', seat: 1, cardIds: ids('H2') }).state;
    expect(s.hand!.phase).toBe('finalCall');
    expect(refused(s, { type: 'declare', seat: 0, cardIds: ids('D2') })).toBe('ALREADY_PASSED');
    expect(refused(s, { type: 'pass', seat: 1 })).toBe('ALREADY_PASSED');
    s = act(s, { type: 'pass', seat: 2 }).state;
    s = act(s, { type: 'pass', seat: 3 }).state;
    expect(s.hand!.phase).toBe('bottom');
    expect(s.hand!.kingSuit).toBe('H');
  });

  it('sets the suit from the first level card in the bottom, else the highest card', () => {
    expect(suitFromBottom(ids('H9', 'D2', 'C2', 'SA', 'H3', 'H4', 'H5', 'H6'), 2)).toBe('D');
    expect(suitFromBottom(ids('H9', 'DK', 'CA', "SA'", 'BJK', 'H4', 'H5', 'H6'), 2)).toBe('C');
  });

  it('only lets the host bury exactly 8 of their cards', () => {
    let s = act(initialGame(), { type: 'startHand', seed: SEED }).state;
    while (s.hand!.drawn < 100) s = act(s, { type: 'drawNext' }).state;
    for (const seat of [0, 1, 2, 3] as const) s = act(s, { type: 'pass', seat }).state;
    const host = s.hand!.hostSeat!;
    const other = ((host + 1) % 4) as 0 | 1 | 2 | 3;
    expect(refused(s, { type: 'bury', seat: other, cardIds: s.hand!.hands[other].slice(0, 8) })).toBe('NOT_HOST');
    expect(refused(s, { type: 'bury', seat: host, cardIds: s.hand!.hands[host].slice(0, 7) })).toBe('BURY_EIGHT');
    s = act(s, { type: 'bury', seat: host, cardIds: s.hand!.hands[host].slice(0, 8) }).state;
    expect(s.hand!.hands[host]).toHaveLength(25);
    expect(s.hand!.turn).toBe(host);
  });
});

describe("Poor man's rule (SPEC: Special rules)", () => {
  it('allows a redeal under 20 points, where the first announcer hosts at their team level', () => {
    let s = act(initialGame(), { type: 'startHand', seed: SEED }).state;
    while (s.hand!.drawn < 100) s = act(s, { type: 'drawNext' }).state;
    const h = s.hand!;
    const poor = h.dealt.findIndex((d) => d.reduce((sum, id) => sum + (/^[SHDC](5|10|K)-/.test(id) ? (id[1] === '5' ? 5 : 10) : 0), 0) < 20);
    const rich = h.dealt.findIndex((d) => d.reduce((sum, id) => sum + (/^[SHDC](5|10|K)-/.test(id) ? (id[1] === '5' ? 5 : 10) : 0), 0) >= 20);
    expect(refused(s, { type: 'rebel', seat: rich as 0 })).toBe('NOT_POOR');
    if (poor < 0) return; // this seed has no poor hand
    s = act(s, { type: 'rebel', seat: poor as 0 }).state;
    expect(s.phase).toBe('redealPending');
    s = agreeAll(s, poor as 0);
    s = act(s, { type: 'startHand', seed: 'ff' + SEED.slice(2) }).state;
    expect(s.hand!.redeal).toBe(true);
    expect(s.hand!.hostSeat).toBeNull();
  });

  it('shows the rebel\'s cards to everyone and waits for the other three to agree', () => {
    let s = act(initialGame(), { type: 'startHand', seed: SEED }).state;
    while (s.hand!.drawn < 100) s = act(s, { type: 'drawNext' }).state;
    // Give seat 2 a hand with no points at all.
    const all = s.hand!.dealt.flat();
    const plain = all.filter((id) => !/^[SHDC](5|10|K)-/.test(id)).slice(0, 25);
    s = { ...s, hand: { ...s.hand!, dealt: [s.hand!.dealt[0], s.hand!.dealt[1], plain, s.hand!.dealt[3]] } };
    s = act(s, { type: 'rebel', seat: 2 }).state;
    expect(s.redealClaim).toMatchObject({ seat: 2, points: 0, agreed: [] });
    expect(s.redealClaim!.cardIds).toEqual(plain);
    for (const viewer of [0, 1, 3] as const) expect(viewFor(s, viewer).redealClaim?.cardIds).toEqual(plain);
    expect(refused(s, { type: 'startHand', seed: SEED })).toBe('WAITING_AGREE');
    expect(refused(s, { type: 'agreeRedeal', seat: 2 })).toBe('NOT_NOW');
    s = act(s, { type: 'agreeRedeal', seat: 0 }).state;
    expect(refused(s, { type: 'agreeRedeal', seat: 0 })).toBe('ALREADY_PASSED');
    s = act(s, { type: 'agreeRedeal', seat: 1 }).state;
    expect(redealAgreed(s)).toBe(false);
    s = act(s, { type: 'agreeRedeal', seat: 3 }).state;
    expect(redealAgreed(s)).toBe(true);
    s = act(s, { type: 'startHand', seed: SEED }).state;
    expect(s.redealClaim).toBeNull();
    expect(viewFor(s, 0).redealClaim).toBeUndefined();
  });

  it('makes the first announcer in a redeal the host, at their team level', () => {
    let s = act(initialGame(), { type: 'startHand', seed: SEED }).state;
    s = { ...s, phase: 'redealPending', teams: [{ level: 4, played: [] }, { level: 7, played: [] }] };
    s = act(s, { type: 'startHand', seed: SEED }).state;
    s = { ...s, hand: { ...s.hand!, hands: [[], ids('H7'), [], []] } };
    s = act(s, { type: 'declare', seat: 1, cardIds: ids('H7') }).state;
    expect(s.hand!.hostSeat).toBe(1);
    expect(s.hand!.level).toBe(7);
    expect(s.hand!.kingSuit).toBe('H');
  });
});

function agreeAll(s: GameState, rebel: Seat): GameState {
  for (const seat of [0, 1, 2, 3] as Seat[]) if (seat !== rebel) s = act(s, { type: 'agreeRedeal', seat }).state;
  return s;
}
