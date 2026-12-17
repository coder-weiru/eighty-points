/** What one seat may see. Never includes other hands, the undealt stack, the seed, or the bottom (until scored). */
import type { CardId, Rank, Suit } from './cards.js';
import { lateStrengthenCard, teamOf, type GamePhase, type GameState, type HandPhase, type HandResult, type PointPile, type RedealClaim, type RulesConfig, type SeatPlay, type Team } from './game.js';
import type { Seat } from './shuffle.js';

export type SeatView = {
  seat: Seat;
  phase: GamePhase;
  config: RulesConfig;
  teams: { level: Rank; played: Rank[] }[];
  winner: Team | null;
  hand: CardId[];
  /** A rebel's cards, face up for everyone, until all have agreed to the redeal. */
  redealClaim?: RedealClaim;
  table?: {
    number: number;
    phase: HandPhase;
    redeal: boolean;
    level: Rank | null;
    kingSuit: Suit | null;
    hostSeat: Seat | null;
    cardCounts: number[];
    drawn: number;
    declaration: { seat: Seat; cardIds: CardId[]; locked: boolean } | null;
    /** Set when someone tries to overturn: the declarer must answer. */
    pendingOverturn: { seat: Seat; cardIds: CardId[] } | null;
    /** A single call a pair overturned; its caller may still strengthen at the last call. */
    openStrengthen?: { seat: Seat; cardIds: CardId[] } | null;
    finalCallPassed: Seat[];
    turn: Seat | null;
    trick: SeatPlay[];
    /**
     * The trick just finished, only until the winner leads the next one: tricks are turned
     * face down once collected, so players must remember them (SPEC: Playing tricks).
     */
    lastTrick: { winner: Seat; plays: SeatPlay[] } | null;
    /** The non-host side's trick points so far (the bottom is added at the end). */
    opponentsPoints: number | null;
    /** The point cards the non-host side has won, face up by the first of them to score. */
    pointPile: PointPile;
    warnings: [number, number];
    pendingWarningLoss: Team | null;
    /** The 8 bottom cards: only to the host, only while burying. */
    bottom?: CardId[];
  };
  lastResult: HandResult | null;
  /** Hands won by each team so far. */
  handsWon: [number, number];
  /** What this seat is being asked to do right now, if anything. */
  prompt?: 'strengthen' | 'finalCall' | 'bury' | 'play' | 'forgiveOrClaim';
};

export function viewFor(state: GameState, seat: Seat): SeatView {
  const h = state.hand;
  const view: SeatView = {
    seat,
    phase: state.phase,
    config: state.config,
    teams: state.teams.map((t) => ({ level: t.level, played: [...t.played] })),
    winner: state.winner,
    hand: h ? [...h.hands[seat]] : [],
    lastResult: state.lastResult,
    handsWon: state.handsWon ? [state.handsWon[0], state.handsWon[1]] : [0, 0],
    ...(state.phase === 'redealPending' && state.redealClaim && state.redealClaim.cardIds.length > 0 ? { redealClaim: { ...state.redealClaim, cardIds: [...state.redealClaim.cardIds], agreed: [...state.redealClaim.agreed] } } : {}),
  };
  if (!h) return view;
  view.table = {
    number: h.number,
    phase: h.phase,
    redeal: h.redeal,
    level: h.level,
    kingSuit: h.kingSuit,
    hostSeat: h.hostSeat,
    cardCounts: h.hands.map((x) => x.length),
    drawn: h.drawn,
    declaration: h.declaration,
    pendingOverturn: h.pendingOverturn,
    openStrengthen: h.openStrengthen ?? null,
    finalCallPassed: [...h.finalCallPassed],
    turn: h.turn,
    trick: h.trick,
    lastTrick: h.trick.length === 0 ? h.lastTrick : null,
    opponentsPoints: h.opponentsPoints,
    pointPile: { seat: h.pointPile.seat, cardIds: [...h.pointPile.cardIds] },
    warnings: h.warnings,
    pendingWarningLoss: h.pendingWarningLoss,
  };
  if (state.phase !== 'hand') return view;
  if (h.phase === 'bottom' && seat === h.hostSeat) view.table.bottom = [...h.bottom];

  if (h.pendingOverturn && h.declaration?.seat === seat) view.prompt = 'strengthen';
  else if (h.phase === 'finalCall' && h.openStrengthen?.seat === seat && lateStrengthenCard(h)) view.prompt = 'strengthen';
  else if (h.phase === 'finalCall' && !h.pendingOverturn && !h.declaration?.locked && !h.finalCallPassed.includes(seat)) view.prompt = 'finalCall';
  else if (h.phase === 'bottom' && seat === h.hostSeat) view.prompt = 'bury';
  else if (h.phase === 'playing' && h.turn === seat) view.prompt = 'play';
  else if (h.phase === 'warningDecision' && h.pendingWarningLoss !== null && teamOf(seat) !== h.pendingWarningLoss) {
    view.prompt = 'forgiveOrClaim';
  }
  return view;
}
