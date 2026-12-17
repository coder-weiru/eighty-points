/**
 * The game and hand state machine. See docs/design/engine.md "Hand lifecycle".
 *
 * decide(state, action) validates an action and returns the events it causes.
 * apply(state, event) folds one event into the state and never fails.
 * The state is always replay(config, events).
 */
import { cardPoints, parseCard, pointsIn, sameFace, type Card, type CardId, type Rank, type Suit } from './cards.js';
import { classify, decompose, splitPairs, type Part, type Play } from './combos.js';
import { effSuit, strength, type HandContext } from './context.js';
import { validateFollow } from './follow.js';
import { advance, DEFAULT_MUST_PLAY, dragTo } from './levels.js';
import { opponentsTotal, outcome, bottomMultiplier } from './scoring.js';
import { drawSeat, shuffle, type Seat } from './shuffle.js';
import { trickWinner } from './trick.js';

// ---------------------------------------------------------------------------
// Basics

export type Team = 0 | 1;
export const SEATS: readonly Seat[] = [0, 1, 2, 3];
export const teamOf = (seat: Seat): Team => (seat % 2) as Team;
export const nextSeat = (seat: Seat): Seat => ((seat + 1) % 4) as Seat;
export const partnerOf = (seat: Seat): Seat => ((seat + 2) % 4) as Seat;

export type RulesConfig = {
  warningLimit: 0 | 1 | 2;
  mustPlayLevels: Rank[];
  dragging: boolean;
  bottomMultiplierCap: 2 | 4 | 8;
  poorManThreshold: number;
};

export const DEFAULT_CONFIG: RulesConfig = {
  warningLimit: 1,
  mustPlayLevels: [...DEFAULT_MUST_PLAY],
  dragging: true,
  bottomMultiplierCap: 8,
  poorManThreshold: 20,
};

export const DRAWN_CARDS = 100;
export const BOTTOM_SIZE = 8;
export const HAND_SIZE = 25;

// ---------------------------------------------------------------------------
// State

export type TeamState = { level: Rank; played: Rank[] };
export type Declaration = { seat: Seat; cardIds: CardId[]; locked: boolean };
export type SeatPlay = { seat: Seat; cardIds: CardId[] };

export type HandPhase = 'drawing' | 'finalCall' | 'bottom' | 'playing' | 'warningDecision';

export type HandState = {
  number: number;
  phase: HandPhase;
  redeal: boolean;
  level: Rank | null;
  kingSuit: Suit | null;
  hostSeat: Seat | null;
  seed: string;
  deck: CardId[];
  firstDrawSeat: Seat;
  drawn: number;
  /** Cards in each seat's hand now. */
  hands: [CardId[], CardId[], CardId[], CardId[]];
  /** The 25 cards each seat drew (for the poor man's rule). */
  dealt: [CardId[], CardId[], CardId[], CardId[]];
  bottom: CardId[];
  buried: CardId[];
  declaration: Declaration | null;
  declaredSeats: Seat[];
  pendingOverturn: { seat: Seat; cardIds: CardId[] } | null;
  /**
   * A single call that a pair overturned while its caller had no matching card. The caller may still
   * strengthen at the last call with a matching card drawn later, which wins the suit back.
   */
  openStrengthen?: { seat: Seat; cardIds: CardId[] } | null;
  finalCallPassed: Seat[];
  turn: Seat | null;
  trick: SeatPlay[];
  tricksPlayed: number;
  opponentsPoints: number;
  /**
   * Point cards (5, 10, K) the non-host side has won this hand, laid face up in front of the first
   * player on that side to win points (SPEC: Playing tricks).
   */
  pointPile: PointPile;
  lastTrick: { winner: Seat; plays: SeatPlay[] } | null;
  warnings: [number, number];
  pendingWarningLoss: Team | null;
};

export type PointPile = { seat: Seat | null; cardIds: CardId[] };

export type HandResult = {
  reason: 'played' | 'warning';
  hostSeat: Seat;
  hostTeam: Team;
  opponentsPoints: number;
  bottomPoints: number;
  multiplier: number;
  hostTeamKeeps: boolean;
  steps: number;
  levels: [Rank, Rank];
  played: [Rank[], Rank[]];
  dragged: boolean;
  nextHost: Seat;
  winner: Team | null;
  buried: CardId[];
};

export type GamePhase = 'waiting' | 'hand' | 'redealPending' | 'scored' | 'over';

export type GameState = {
  config: RulesConfig;
  phase: GamePhase;
  teams: [TeamState, TeamState];
  /** Host for the next hand; null before the first hand. */
  nextHost: Seat | null;
  handsStarted: number;
  hand: HandState | null;
  lastResult: HandResult | null;
  winner: Team | null;
  /** Hands won by each team so far (the medal tally). Missing on states saved before it existed. */
  handsWon?: [number, number];
  /** A poor man's rebellion waiting for the other players to see the cards and agree. */
  redealClaim?: RedealClaim | null;
};

export type RedealClaim = { seat: Seat; cardIds: CardId[]; points: number; agreed: Seat[] };

/** Everyone but the rebel has agreed (or the claim came from before the reveal), so the redeal may start. */
export function redealAgreed(state: GameState): boolean {
  const c = state.redealClaim;
  if (!c || c.cardIds.length === 0) return true;
  return ([0, 1, 2, 3] as Seat[]).every((s) => s === c.seat || c.agreed.includes(s));
}

function addWin(won: [number, number] | undefined, team: Team): [number, number] {
  const next: [number, number] = won ? [won[0], won[1]] : [0, 0];
  next[team] += 1;
  return next;
}

export function initialGame(config: Partial<RulesConfig> = {}): GameState {
  return {
    config: { ...DEFAULT_CONFIG, ...config },
    phase: 'waiting',
    teams: [{ level: 2, played: [] }, { level: 2, played: [] }],
    nextHost: null,
    handsStarted: 0,
    hand: null,
    lastResult: null,
    winner: null,
  };
}

// ---------------------------------------------------------------------------
// Actions and events

export type Action =
  | { type: 'startHand'; seed: string } // server: a hex seed of 16+ bytes
  | { type: 'drawNext' } // server: the draw timer
  | { type: 'declare'; seat: Seat; cardIds: CardId[] }
  | { type: 'strengthen'; seat: Seat; cardId: CardId }
  | { type: 'pass'; seat: Seat } // declines a strengthen prompt, or passes the last call
  | { type: 'rebel'; seat: Seat }
  | { type: 'agreeRedeal'; seat: Seat } // a player has seen the rebel's cards and agrees to the redeal
  | { type: 'bury'; seat: Seat; cardIds: CardId[] }
  | { type: 'play'; seat: Seat; cardIds: CardId[] }
  | { type: 'forgive'; seat: Seat }
  | { type: 'claim'; seat: Seat };

export type Event =
  | { type: 'HandStarted'; seed: string; firstDrawSeat: Seat; hostSeat: Seat | null; level: Rank | null; redeal: boolean }
  | { type: 'CardDrawn'; seat: Seat; cardId: CardId }
  | { type: 'HostAssigned'; seat: Seat; level: Rank }
  | { type: 'Declared'; seat: Seat; cardIds: CardId[] }
  | { type: 'OverturnRequested'; seat: Seat; cardIds: CardId[] }
  /** A pair overturned the call at once: the caller held no matching card to strengthen with. */
  | { type: 'Overturned'; seat: Seat; cardIds: CardId[] }
  | { type: 'Strengthened'; seat: Seat; cardId: CardId }
  | { type: 'StrengthenPassed'; seat: Seat }
  | { type: 'FinalCallPassed'; seat: Seat }
  | { type: 'BottomRevealed'; kingSuit: Suit }
  | { type: 'BottomTaken'; seat: Seat }
  /** A rebel shows their 25 dealt cards (missing on games recorded before the reveal). */
  | { type: 'RedealCalled'; seat: Seat; cardIds?: CardId[]; points?: number }
  | { type: 'RedealAgreed'; seat: Seat }
  | { type: 'Buried'; seat: Seat; cardIds: CardId[] }
  | { type: 'ThrowFailed'; seat: Seat; attempted: CardId[]; forced: CardId[] }
  | { type: 'WarningIssued'; team: Team }
  | { type: 'CardsPlayed'; seat: Seat; cardIds: CardId[] }
  | { type: 'TrickWon'; seat: Seat; points: number }
  | { type: 'WarningLossPending'; team: Team }
  | { type: 'WarningForgiven'; team: Team }
  | { type: 'HandScored'; result: HandResult }
  | { type: 'GameWon'; team: Team };

export type RuleError = { code: string; message: string };
export type Decision = { ok: true; events: Event[] } | { ok: false; error: RuleError };

// ---------------------------------------------------------------------------
// Helpers

const card = (id: CardId): Card => parseCard(id);
const cards = (ids: readonly CardId[]): Card[] => ids.map(card);

export function handContext(hand: HandState): HandContext {
  return { level: hand.level ?? 2, kingSuit: hand.kingSuit };
}

function hexToBytes(hex: string): Uint8Array {
  if (!/^[0-9a-f]{32,}$/i.test(hex) || hex.length % 2 !== 0) throw new Error('Seed must be hex, 16 bytes or more.');
  return Uint8Array.from(hex.match(/../g)!.map((b) => parseInt(b, 16)));
}

function without(list: readonly CardId[], remove: readonly CardId[]): CardId[] {
  const gone = new Set(remove);
  return list.filter((id) => !gone.has(id));
}

function holdsAll(hand: readonly CardId[], ids: readonly CardId[]): boolean {
  const set = new Set(hand);
  return new Set(ids).size === ids.length && ids.every((id) => set.has(id));
}

const err = (code: string, message: string): Decision => ({ ok: false, error: { code, message } });

function mapHand(state: GameState, f: (hand: HandState) => HandState): GameState {
  return state.hand ? { ...state, hand: f(state.hand) } : state;
}

function setSeat<T>(tuple: [T, T, T, T], seat: Seat, value: T): [T, T, T, T] {
  const copy = [...tuple] as [T, T, T, T];
  copy[seat] = value;
  return copy;
}

// ---------------------------------------------------------------------------
// apply

export function apply(state: GameState, event: Event): GameState {
  switch (event.type) {
    case 'HandStarted': {
      const deck = shuffle(hexToBytes(event.seed)).map((c) => c.id);
      const hand: HandState = {
        number: state.handsStarted + 1,
        phase: 'drawing',
        redeal: event.redeal,
        level: event.level,
        kingSuit: null,
        hostSeat: event.hostSeat,
        seed: event.seed,
        deck,
        firstDrawSeat: event.firstDrawSeat,
        drawn: 0,
        hands: [[], [], [], []],
        dealt: [[], [], [], []],
        bottom: deck.slice(DRAWN_CARDS),
        buried: [],
        declaration: null,
        declaredSeats: [],
        pendingOverturn: null,
        finalCallPassed: [],
        turn: null,
        trick: [],
        tricksPlayed: 0,
        opponentsPoints: 0,
        pointPile: { seat: null, cardIds: [] },
        lastTrick: null,
        warnings: [0, 0],
        pendingWarningLoss: null,
      };
      return { ...state, phase: 'hand', handsStarted: state.handsStarted + 1, hand, redealClaim: null };
    }
    case 'CardDrawn':
      return mapHand(state, (h) => {
        const drawn = h.drawn + 1;
        return {
          ...h,
          drawn,
          hands: setSeat(h.hands, event.seat, [...h.hands[event.seat], event.cardId]),
          dealt: setSeat(h.dealt, event.seat, [...h.dealt[event.seat], event.cardId]),
          phase: drawn === DRAWN_CARDS ? 'finalCall' : h.phase,
          // A player who already declared has nothing left to do in the last call, so their turn counts as used.
          finalCallPassed: drawn === DRAWN_CARDS ? [...h.declaredSeats] : h.finalCallPassed,
        };
      });
    case 'HostAssigned':
      return mapHand(state, (h) => ({ ...h, hostSeat: event.seat, level: h.level ?? event.level }));
    case 'Declared': {
      const first = card(event.cardIds[0]!);
      return mapHand(state, (h) => ({
        ...h,
        declaration: { seat: event.seat, cardIds: event.cardIds, locked: event.cardIds.length === 2 },
        declaredSeats: [...h.declaredSeats, event.seat],
        kingSuit: first.kind === 'normal' ? first.suit : h.kingSuit,
        finalCallPassed: usedTurn(h, event.seat),
      }));
    }
    case 'OverturnRequested':
      return mapHand(state, (h) => ({
        ...h,
        pendingOverturn: { seat: event.seat, cardIds: event.cardIds },
        declaredSeats: [...h.declaredSeats, event.seat],
        finalCallPassed: usedTurn(h, event.seat),
      }));
    case 'Overturned': {
      const first = card(event.cardIds[0]!);
      return mapHand(state, (h) => ({
        ...h,
        declaration: { seat: event.seat, cardIds: event.cardIds, locked: true },
        kingSuit: first.kind === 'normal' ? first.suit : h.kingSuit,
        declaredSeats: [...h.declaredSeats, event.seat],
        finalCallPassed: usedTurn(h, event.seat),
        openStrengthen: h.declaration && !h.declaration.locked && h.declaration.cardIds.length === 1
          ? { seat: h.declaration.seat, cardIds: [...h.declaration.cardIds] }
          : null,
      }));
    }
    case 'Strengthened':
      return mapHand(state, (h) => {
        if (!h.pendingOverturn && h.openStrengthen) {
          // A late strengthen: the caller's pair wins the suit back from the overturn.
          const c = card(event.cardId);
          return {
            ...h,
            declaration: { seat: h.openStrengthen.seat, cardIds: [...h.openStrengthen.cardIds, event.cardId], locked: true },
            kingSuit: c.kind === 'normal' ? c.suit : h.kingSuit,
            openStrengthen: null,
          };
        }
        return {
          ...h,
          declaration: h.declaration && { ...h.declaration, cardIds: [...h.declaration.cardIds, event.cardId], locked: true },
          pendingOverturn: null,
        };
      });
    case 'StrengthenPassed':
      return mapHand(state, (h) => {
        if (!h.pendingOverturn) return { ...h, openStrengthen: null };
        const first = card(h.pendingOverturn.cardIds[0]!);
        return {
          ...h,
          declaration: { seat: h.pendingOverturn.seat, cardIds: h.pendingOverturn.cardIds, locked: true },
          kingSuit: first.kind === 'normal' ? first.suit : h.kingSuit,
          pendingOverturn: null,
        };
      });
    case 'FinalCallPassed':
      return mapHand(state, (h) => ({ ...h, finalCallPassed: [...h.finalCallPassed, event.seat] }));
    case 'BottomRevealed':
      return mapHand(state, (h) => ({ ...h, kingSuit: event.kingSuit }));
    case 'BottomTaken':
      return mapHand(state, (h) => ({
        ...h,
        phase: 'bottom',
        hands: setSeat(h.hands, event.seat, [...h.hands[event.seat], ...h.bottom]),
      }));
    case 'RedealCalled':
      return { ...state, phase: 'redealPending', redealClaim: { seat: event.seat, cardIds: [...(event.cardIds ?? [])], points: event.points ?? 0, agreed: [] } };
    case 'RedealAgreed':
      return state.redealClaim ? { ...state, redealClaim: { ...state.redealClaim, agreed: [...state.redealClaim.agreed, event.seat] } } : state;
    case 'Buried':
      return mapHand(state, (h) => ({
        ...h,
        phase: 'playing',
        buried: event.cardIds,
        hands: setSeat(h.hands, event.seat, without(h.hands[event.seat], event.cardIds)),
        turn: event.seat,
        trick: [],
      }));
    case 'ThrowFailed':
      return state;
    case 'WarningIssued':
      return mapHand(state, (h) => {
        const warnings = [...h.warnings] as [number, number];
        warnings[event.team]++;
        return { ...h, warnings };
      });
    case 'CardsPlayed':
      return mapHand(state, (h) => {
        const trick = [...h.trick, { seat: event.seat, cardIds: event.cardIds }];
        return {
          ...h,
          trick,
          hands: setSeat(h.hands, event.seat, without(h.hands[event.seat], event.cardIds)),
          turn: trick.length < 4 ? nextSeat(event.seat) : null,
        };
      });
    case 'TrickWon':
      return mapHand(state, (h) => {
        const hostTeam = h.hostSeat === null ? null : teamOf(h.hostSeat);
        const forOpponents = hostTeam !== null && teamOf(event.seat) !== hostTeam;
        const won = forOpponents ? h.trick.flatMap((p) => p.cardIds).filter((id) => cardPoints(parseCard(id)) > 0) : [];
        const pointPile = won.length
          ? { seat: h.pointPile.seat ?? event.seat, cardIds: [...h.pointPile.cardIds, ...won] }
          : h.pointPile;
        return {
          ...h,
          pointPile,
          lastTrick: { winner: event.seat, plays: h.trick },
          trick: [],
          tricksPlayed: h.tricksPlayed + 1,
          opponentsPoints: h.opponentsPoints + (forOpponents ? event.points : 0),
          turn: event.seat,
        };
      });
    case 'WarningLossPending':
      return mapHand(state, (h) => ({ ...h, phase: 'warningDecision', pendingWarningLoss: event.team }));
    case 'WarningForgiven':
      return mapHand(state, (h) => ({ ...h, phase: 'playing', pendingWarningLoss: null }));
    case 'HandScored': {
      const r = event.result;
      return {
        ...state,
        phase: 'scored',
        teams: [
          { level: r.levels[0], played: r.played[0] },
          { level: r.levels[1], played: r.played[1] },
        ],
        nextHost: r.nextHost,
        lastResult: r,
        handsWon: addWin(state.handsWon, r.hostTeamKeeps ? r.hostTeam : ((1 - r.hostTeam) as Team)),
      };
    }
    case 'GameWon':
      return { ...state, phase: 'over', winner: event.team };
  }
}

export function replay(events: readonly Event[], config: Partial<RulesConfig> = {}): GameState {
  return events.reduce(apply, initialGame(config));
}

// ---------------------------------------------------------------------------
// decide

export function decide(state: GameState, action: Action): Decision {
  const out: Event[] = [];
  let s = state;
  const emit = (e: Event) => {
    out.push(e);
    s = apply(s, e);
  };
  const result = (): Decision => ({ ok: true, events: out });

  if (state.phase === 'over') return err('GAME_OVER', 'The game is over.');

  if (action.type === 'startHand') {
    if (!['waiting', 'scored', 'redealPending'].includes(state.phase)) return err('HAND_IN_PROGRESS', 'A hand is in progress.');
    let bytes: Uint8Array;
    try {
      bytes = hexToBytes(action.seed);
    } catch {
      return err('BAD_SEED', 'Bad seed.');
    }
    const redeal = state.phase === 'redealPending';
    if (redeal && !redealAgreed(state)) return err('WAITING_AGREE', 'Everyone has to see the cards and agree before the redeal.');
    const hostSeat = redeal ? null : state.nextHost;
    const level = redeal ? null : hostSeat === null ? 2 : state.teams[teamOf(hostSeat)].level;
    const firstDrawSeat = hostSeat ?? ((bytes[0]! % 4) as Seat);
    emit({ type: 'HandStarted', seed: action.seed, firstDrawSeat, hostSeat, level, redeal });
    return result();
  }

  if (action.type === 'agreeRedeal') {
    const c = state.redealClaim;
    if (state.phase !== 'redealPending' || !c) return err('NOT_NOW', 'Nobody is asking for a redeal.');
    if (action.seat === c.seat) return err('NOT_NOW', 'The others agree to your redeal.');
    if (c.agreed.includes(action.seat)) return err('ALREADY_PASSED', 'You have already agreed.');
    emit({ type: 'RedealAgreed', seat: action.seat });
    return result();
  }

  const h = s.hand;
  if (!h || s.phase !== 'hand') return err('NO_HAND', 'No hand is in progress.');

  switch (action.type) {
    case 'drawNext': {
      if (h.phase !== 'drawing') return err('NOT_DRAWING', 'The draw is over.');
      if (h.pendingOverturn) return err('WAITING', 'Waiting for the declarer to answer.');
      const seat = drawSeat(h.drawn, h.firstDrawSeat);
      const cardId = h.deck[h.drawn]!;
      emit({ type: 'CardDrawn', seat, cardId });
      if (s.hand!.drawn === DRAWN_CARDS && !lateStrengthenCard(s.hand!) && (s.hand!.declaration?.locked || s.hand!.finalCallPassed.length === 4)) finishDraw(s, emit);
      return result();
    }

    case 'declare': {
      if (h.phase !== 'drawing' && h.phase !== 'finalCall') return err('NOT_NOW', 'You can only declare during the draw.');
      if (h.pendingOverturn) return err('WAITING', 'Waiting for the declarer to answer.');
      if (h.phase === 'finalCall' && h.finalCallPassed.includes(action.seat)) {
        return err('ALREADY_PASSED', 'You have had your one turn in the last call.');
      }
      const ids = action.cardIds;
      if (ids.length !== 1 && ids.length !== 2) return err('BAD_DECLARE', 'Declare with one or two cards.');
      if (!holdsAll(h.hands[action.seat], ids)) return err('NOT_IN_HAND', 'That card is not in your hand.');
      if (h.declaredSeats.includes(action.seat)) return err('ALREADY_DECLARED', 'You have already declared this hand.');
      const cs = cards(ids);
      if (cs.some((c) => c.kind === 'joker')) return err('JOKER', 'Jokers cannot declare.');
      if (ids.length === 2 && !sameFace(cs[0]!, cs[1]!)) return err('NOT_A_PAIR', 'Two cards must be identical.');
      const announcing = h.redeal && h.hostSeat === null;
      const level = announcing ? s.teams[teamOf(action.seat)].level : h.level!;
      if (cs.some((c) => c.kind !== 'normal' || c.rank !== level)) return err('NOT_LEVEL', 'Declare with a card of the current level.');

      if (!h.declaration) {
        // First hand: the first to declare hosts and takes the bottom, even if a pair later overturns the suit.
        // In a redeal nobody hosts yet, so the first to announce hosts at their own team's level.
        if (h.hostSeat === null) emit({ type: 'HostAssigned', seat: action.seat, level });
        emit({ type: 'Declared', seat: action.seat, cardIds: ids });
        if (h.phase === 'finalCall' && ids.length === 2) finishDraw(s, emit);
        return result();
      }
      if (h.declaration.locked) return err('LOCKED', 'The King suit is set by a pair and cannot be overturned.');
      if (ids.length !== 2) return err('NEED_PAIR', 'Overturning needs a pair of level cards.');
      // The overturn stands at once, unless the caller holds the identical card and so may strengthen.
      const called = card(h.declaration.cardIds[0]!);
      const canStrengthen = h.hands[h.declaration.seat].some((id) => id !== called.id && sameFace(card(id), called));
      if (canStrengthen) {
        emit({ type: 'OverturnRequested', seat: action.seat, cardIds: ids });
      } else {
        emit({ type: 'Overturned', seat: action.seat, cardIds: ids });
        finishLastCallIfDone(s, emit);
      }
      return result();
    }

    case 'strengthen': {
      const p = h.pendingOverturn;
      if (!p && h.openStrengthen?.seat === action.seat && h.phase === 'finalCall') {
        const twin = lateStrengthenCard(h);
        if (!twin) return err('NOT_MATCHING', 'You hold no matching card.');
        const called = card(h.openStrengthen.cardIds[0]!);
        if (action.cardId === called.id || !h.hands[action.seat].includes(action.cardId) || !sameFace(card(action.cardId), called)) {
          return err('NOT_MATCHING', 'Strengthen with the identical card.');
        }
        emit({ type: 'Strengthened', seat: action.seat, cardId: action.cardId });
        finishLastCallIfDone(s, emit);
        return result();
      }
      if (!p || !h.declaration || h.declaration.seat !== action.seat) return err('NOT_NOW', 'Nothing to strengthen.');
      if (!h.hands[action.seat].includes(action.cardId)) return err('NOT_IN_HAND', 'That card is not in your hand.');
      const declared = card(h.declaration.cardIds[0]!);
      if (action.cardId === declared.id || !sameFace(card(action.cardId), declared)) {
        return err('NOT_MATCHING', 'Strengthen with the identical card.');
      }
      emit({ type: 'Strengthened', seat: action.seat, cardId: action.cardId });
      finishLastCallIfDone(s, emit);
      return result();
    }

    case 'pass': {
      if (h.pendingOverturn) {
        if (h.declaration?.seat !== action.seat) return err('NOT_YOU', 'Waiting for the declarer to answer.');
        emit({ type: 'StrengthenPassed', seat: action.seat });
        finishLastCallIfDone(s, emit);
        return result();
      }
      if (h.phase === 'finalCall' && h.openStrengthen?.seat === action.seat && lateStrengthenCard(h)) {
        emit({ type: 'StrengthenPassed', seat: action.seat });
        finishLastCallIfDone(s, emit);
        return result();
      }
      if (h.phase !== 'finalCall') return err('NOT_NOW', 'Nothing to pass.');
      if (h.finalCallPassed.includes(action.seat)) return err('ALREADY_PASSED', 'You have already passed.');
      emit({ type: 'FinalCallPassed', seat: action.seat });
      finishLastCallIfDone(s, emit);
      return result();
    }

    case 'rebel': {
      if (h.phase !== 'finalCall' && h.phase !== 'bottom') return err('NOT_NOW', 'You can rebel after the draw, before the bottom is buried.');
      const points = pointsIn(cards(h.dealt[action.seat]));
      if (points >= s.config.poorManThreshold) {
        return err('NOT_POOR', `You can rebel only with under ${s.config.poorManThreshold} points.`);
      }
      // The rebel lays their dealt cards face up so everyone can check the claim.
      emit({ type: 'RedealCalled', seat: action.seat, cardIds: [...h.dealt[action.seat]], points });
      return result();
    }

    case 'bury': {
      if (h.phase !== 'bottom') return err('NOT_NOW', 'Not time to bury.');
      if (action.seat !== h.hostSeat) return err('NOT_HOST', 'Only the host buries.');
      if (action.cardIds.length !== BOTTOM_SIZE) return err('BURY_EIGHT', 'Bury exactly 8 cards.');
      if (!holdsAll(h.hands[action.seat], action.cardIds)) return err('NOT_IN_HAND', 'That card is not in your hand.');
      emit({ type: 'Buried', seat: action.seat, cardIds: action.cardIds });
      return result();
    }

    case 'play':
      return decidePlay(() => s, action.seat, action.cardIds, emit, result);

    case 'forgive':
    case 'claim': {
      if (h.phase !== 'warningDecision' || h.pendingWarningLoss === null) return err('NOT_NOW', 'Nothing to decide.');
      if (teamOf(action.seat) === h.pendingWarningLoss) return err('NOT_YOU', 'The other team decides.');
      if (action.type === 'forgive') {
        emit({ type: 'WarningForgiven', team: h.pendingWarningLoss });
      } else {
        scoreHand(s, emit, 'warning');
      }
      return result();
    }
  }
}

/**
 * In the last call each seat gets exactly one turn (pass, declare or overturn).
 * A declaration or overturn there uses up that seat's turn; earlier passes stand.
 */
function usedTurn(h: HandState, seat: Seat): Seat[] {
  return h.phase === 'finalCall' && !h.finalCallPassed.includes(seat) ? [...h.finalCallPassed, seat] : h.finalCallPassed;
}

function finishLastCallIfDone(s: GameState, emit: (e: Event) => void): void {
  const h = s.hand!;
  if (h.phase === 'finalCall' && !h.pendingOverturn && !lateStrengthenCard(h) && (h.declaration?.locked || h.finalCallPassed.length === 4)) finishDraw(s, emit);
}

/**
 * After a pair overturned a single call, the caller's matching card if they now hold one: at the last
 * call they may show it to win the suit back, so the draw waits for them.
 */
export function lateStrengthenCard(h: HandState): CardId | null {
  const o = h.openStrengthen;
  if (!o || h.pendingOverturn) return null;
  const called = card(o.cardIds[0]!);
  return h.hands[o.seat].find((id) => id !== called.id && sameFace(card(id), called)) ?? null;
}

/** Ends the draw: fixes the host and the King suit, then hands the bottom to the host. */
function finishDraw(s: GameState, emit: (e: Event) => void): void {
  let h = s.hand!;
  if (h.hostSeat === null) {
    // Nobody declared in the first hand (or announced in a redeal): the first to draw a 2 hosts,
    // or the first to draw if no 2 was drawn.
    let seat = h.firstDrawSeat;
    if (!h.redeal) {
      const i = h.deck.slice(0, DRAWN_CARDS).findIndex((id) => { const c = card(id); return c.kind === 'normal' && c.rank === 2; });
      if (i >= 0) seat = drawSeat(i, h.firstDrawSeat);
    }
    emit({ type: 'HostAssigned', seat, level: h.level ?? s.teams[teamOf(seat)].level });
    h = { ...h, hostSeat: seat, level: h.level ?? s.teams[teamOf(seat)].level };
  }
  if (!h.declaration) emit({ type: 'BottomRevealed', kingSuit: suitFromBottom(h.bottom, h.level!) });
  emit({ type: 'BottomTaken', seat: h.hostSeat! });
}

/** No declaration: the first level card in the bottom sets the suit, else the highest card (first on a tie). */
export function suitFromBottom(bottom: readonly CardId[], level: Rank): Suit {
  const normals = cards(bottom).filter((c): c is Extract<Card, { kind: 'normal' }> => c.kind === 'normal');
  const levelCard = normals.find((c) => c.rank === level);
  if (levelCard) return levelCard.suit;
  let best = normals[0];
  for (const c of normals) if (best && c.rank > best.rank) best = c;
  return best?.suit ?? 'S';
}

// ---------------------------------------------------------------------------
// Playing

function decidePlay(
  cur: () => GameState,
  seat: Seat,
  ids: CardId[],
  emit: (e: Event) => void,
  result: () => Decision,
): Decision {
  const s = cur();
  const h = s.hand!;
  if (h.phase !== 'playing') return err('NOT_NOW', 'Not time to play.');
  if (h.turn !== seat) return err('NOT_YOUR_TURN', 'It is not your turn.');
  if (ids.length === 0) return err('EMPTY', 'Choose cards to play.');
  if (!holdsAll(h.hands[seat], ids)) return err('NOT_IN_HAND', 'That card is not in your hand.');
  const ctx = handContext(h);

  if (h.trick.length === 0) {
    const play = classify(cards(ids), ctx);
    if (!play) return err('MIXED_SUITS', 'A lead must be all one suit (or all King cards).');
    if (play.parts.length > 1) {
      const forced = failedThrowPart(h, seat, play, ctx);
      if (forced) {
        const team = teamOf(seat);
        emit({ type: 'ThrowFailed', seat, attempted: ids, forced: forced.cards.map((c) => c.id) });
        emit({ type: 'WarningIssued', team });
        emit({ type: 'CardsPlayed', seat, cardIds: forced.cards.map((c) => c.id) });
        if (cur().hand!.warnings[team] > s.config.warningLimit) emit({ type: 'WarningLossPending', team });
        return result();
      }
    }
    emit({ type: 'CardsPlayed', seat, cardIds: ids });
    return result();
  }

  const lead = classify(cards(h.trick[0]!.cardIds), ctx)!;
  const check = validateFollow(cards(h.hands[seat]), lead, cards(ids), ctx);
  if (!check.ok) return err(check.code, check.message);
  emit({ type: 'CardsPlayed', seat, cardIds: ids });

  const after = cur().hand!;
  if (after.trick.length === 4) {
    const plays = after.trick.map((p) => cards(p.cardIds));
    const winner = after.trick[trickWinner(plays, ctx)]!.seat;
    const points = plays.flat().reduce((sum, c) => sum + cardPoints(c), 0);
    emit({ type: 'TrickWon', seat: winner, points });
    if (cur().hand!.hands.every((hand) => hand.length === 0)) scoreHand(cur(), emit, 'played');
  }
  return result();
}

/**
 * Checks each part of a throw against the other three hands.
 * Returns the part the leader must play if the throw fails: the smallest shape
 * (single before pair before consecutive pairs), then the lowest.
 */
export function failedThrowPart(h: HandState, seat: Seat, play: Play, ctx: HandContext): Part | null {
  const others = ([0, 1, 2, 3] as Seat[]).filter((x) => x !== seat);
  const failing = play.parts.filter((part) =>
    others.some((o) => {
      const held = cards(h.hands[o]).filter((c) => effSuit(c, ctx) === play.effSuit);
      return canBeat(held, part, ctx);
    }),
  );
  if (failing.length === 0) return null;
  return failing.sort((a, b) => a.pairs - b.pairs || a.top - b.top)[0]!;
}

function canBeat(held: readonly Card[], part: Part, ctx: HandContext): boolean {
  if (part.pairs === 0) return held.some((c) => strength(c, ctx) > part.top);
  if (part.pairs === 1) {
    return splitPairs(held).pairs.some((p) => strength(p[0]!, ctx) > part.top);
  }
  return decompose(held, ctx).some((p) => p.pairs >= part.pairs && p.top > part.top);
}

// ---------------------------------------------------------------------------
// Scoring

function scoreHand(s: GameState, emit: (e: Event) => void, reason: 'played' | 'warning'): void {
  const h = s.hand!;
  const host = h.hostSeat!;
  const hostTeam = teamOf(host);
  const opp = (1 - hostTeam) as Team;
  const level = h.level!;
  const ctx = handContext(h);

  const played: [Rank[], Rank[]] = [[...s.teams[0].played], [...s.teams[1].played]];
  const firstTimeAtLevel = !played[hostTeam].includes(level);
  if (firstTimeAtLevel) played[hostTeam].push(level);

  let total: number;
  let bottomPoints = 0;
  let multiplier = 0;
  const lastWinner = h.lastTrick?.winner;
  const oppWonLast = lastWinner !== undefined && teamOf(lastWinner) === opp;
  const lastPlay =
    h.lastTrick && lastWinner !== undefined
      ? classify(cards(h.lastTrick.plays.find((p) => p.seat === lastWinner)!.cardIds), ctx)
      : null;

  if (reason === 'warning') {
    total = h.pendingWarningLoss === hostTeam ? 80 : 40;
  } else {
    total = lastPlay
      ? opponentsTotal({
          trickPoints: h.opponentsPoints,
          bottom: cards(h.buried),
          opponentsWonLastTrick: oppWonLast,
          lastTrickWinningPlay: lastPlay,
          cap: s.config.bottomMultiplierCap,
        })
      : h.opponentsPoints;
    if (oppWonLast && lastPlay) {
      multiplier = bottomMultiplier(lastPlay, s.config.bottomMultiplierCap);
      bottomPoints = pointsIn(cards(h.buried)) * multiplier;
    }
  }

  const o = outcome(total);
  const adv = o.hostTeamKeeps ? hostTeam : opp;
  const levels: [Rank, Rank] = [s.teams[0].level, s.teams[1].level];
  const a = advance(levels[adv], o.steps, new Set(played[adv]), s.config.mustPlayLevels);
  levels[adv] = a.level;

  let dragged = false;
  if (s.config.dragging && reason === 'played' && !o.hostTeamKeeps && lastPlay) {
    const target = dragTo({
      hostLevel: level,
      firstTimeAtLevel,
      opponentsWonHand: true,
      opponentsWonLastTrick: oppWonLast,
      lastTrickWinningPlay: lastPlay,
      kingSuit: h.kingSuit,
    });
    if (target !== null) {
      levels[hostTeam] = target;
      dragged = true;
    }
  }

  const res: HandResult = {
    reason,
    hostSeat: host,
    hostTeam,
    opponentsPoints: total,
    bottomPoints,
    multiplier,
    hostTeamKeeps: o.hostTeamKeeps,
    steps: o.steps,
    levels,
    played,
    dragged,
    nextHost: o.hostTeamKeeps ? partnerOf(host) : nextSeat(host),
    winner: a.wonGame ? adv : null,
    buried: h.buried,
  };
  emit({ type: 'HandScored', result: res });
  if (a.wonGame) emit({ type: 'GameWon', team: adv });
}
