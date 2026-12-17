import { expect } from 'vitest';
import {
  apply, decide, initialGame, botAction, parseCard, pointsIn,
  type Action, type BotOptions, type CardId, type Event, type GameState, type HandState, type RulesConfig, type Seat,
} from '../src/index.js';

export const SEED = '00112233445566778899aabbccddeeff';
export const seedOf = (n: number) => n.toString(16).padStart(32, '0').replace(/^0/, 'a');

/** Applies an action, failing the test on a rule error. Returns the new state and its events. */
export function act(state: GameState, action: Action): { state: GameState; events: Event[] } {
  const d = decide(state, action);
  if (!d.ok) throw new Error(`${action.type} refused: ${d.error.code} ${d.error.message}`);
  return { state: d.events.reduce(apply, state), events: d.events };
}

export function refused(state: GameState, action: Action): string {
  const d = decide(state, action);
  expect(d.ok).toBe(false);
  return d.ok ? 'OK' : d.error.code;
}

/** Ids from short names: "H9" copy 0, "H9'" copy 1. */
export const ids = (...names: string[]): CardId[] =>
  names.map((n) => parseCard(n.endsWith("'") ? `${n.slice(0, -1)}-1` : `${n}-0`).id);

/** A game mid-hand with chosen hands, for rule tests. */
export function handWith(
  patch: Partial<HandState> & { hands: [CardId[], CardId[], CardId[], CardId[]] },
  config: Partial<RulesConfig> = {},
): GameState {
  let s = act(initialGame(config), { type: 'startHand', seed: SEED }).state;
  const h = s.hand!;
  const hand: HandState = {
    ...h,
    level: 2,
    kingSuit: 'S',
    hostSeat: 0,
    drawn: 100,
    phase: 'playing',
    turn: 0,
    dealt: patch.hands,
    ...patch,
  };
  s = { ...s, hand };
  return s;
}

/** Plays a whole hand with bots from a started hand. `optsFor` picks each seat's bot (smart by default). */
export function botHand(state: GameState, optsFor: (seat: Seat) => BotOptions = () => ({})): { state: GameState; events: Event[] } {
  let s = state;
  const events: Event[] = [];
  for (let guard = 0; guard < 2000 && s.phase === 'hand'; guard++) {
    let acted = false;
    for (const seat of [0, 1, 2, 3] as Seat[]) {
      const a = botAction(s, seat, optsFor(seat));
      if (!a) continue;
      const r = act(s, a);
      s = r.state; events.push(...r.events);
      acted = true;
      break;
    }
    if (acted) continue;
    if (s.hand!.phase === 'drawing' && !s.hand!.pendingOverturn) {
      const r = act(s, { type: 'drawNext' });
      s = r.state; events.push(...r.events);
      continue;
    }
    throw new Error(`Stuck in ${s.hand!.phase}`);
  }
  return { state: s, events };
}

export const pts = (cardIds: readonly CardId[]) => pointsIn(cardIds.map(parseCard));
