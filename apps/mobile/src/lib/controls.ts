/** Which buttons a seat should see, and a one-line status, from its view. The server still checks every move. */
import { parseCard, pointsIn, sameFace, type CardId, type HandResult, type Seat, type SeatView } from '@eighty-points/engine';
import { declareOptions } from './declare';

export type Controls = {
  declare: CardId[][];
  strengthenWith: CardId | null;
  strengthenPrompt: boolean;
  lastCall: boolean;
  rebel: boolean;
  /** Someone rebelled: I've seen their cards and can agree to the redeal. */
  agreeRedeal: boolean;
  bury: boolean;
  play: boolean;
  forgiveOrClaim: boolean;
  nextHand: boolean;
  status: string;
};

export function controlsFor(game: SeatView, me: Seat, nameOf: (s: Seat) => string): Controls {
  const t = game.table;
  const c: Controls = {
    declare: [], strengthenWith: null, strengthenPrompt: false, lastCall: false, rebel: false, agreeRedeal: false,
    bury: false, play: false, forgiveOrClaim: false, nextHand: false, status: '',
  };
  if (game.phase === 'over') {
    c.status = game.winner === me % 2 ? 'Your team won the game!' : 'The other team won the game.';
    return c;
  }
  if (game.phase === 'scored') {
    c.nextHand = true;
    c.status = 'Hand over.';
    return c;
  }
  if (game.phase === 'redealPending') {
    const r = game.redealClaim;
    c.agreeRedeal = !!r && r.seat !== me && !r.agreed.includes(me);
    c.status = !r
      ? 'Redealing…'
      : r.seat === me
        ? 'Your cards are on the table. Waiting for the others to agree.'
        : c.agreeRedeal
          ? `${nameOf(r.seat)} rebels with ${r.points} points. Check the cards and agree.`
          : 'Waiting for everyone to agree to the redeal.';
    return c;
  }
  if (!t) return c;

  const level = t.level ?? game.teams[me % 2]!.level;
  const drawingPhase = t.phase === 'drawing' || t.phase === 'finalCall';
  if (drawingPhase && !t.pendingOverturn && !t.declaration?.locked && t.declaration?.seat !== me) {
    const usedLastCall = t.phase === 'finalCall' && t.finalCallPassed.includes(me);
    if (!usedLastCall) c.declare = declareOptions(game.hand, level, t.declaration !== null);
  }
  const strengthening = t.pendingOverturn ? t.declaration : t.openStrengthen;
  if (game.prompt === 'strengthen' && strengthening) {
    c.strengthenPrompt = true;
    const declared = parseCard(strengthening.cardIds[0]!);
    c.strengthenWith = game.hand.find((id) => id !== declared.id && sameFace(parseCard(id), declared)) ?? null;
  }
  c.lastCall = game.prompt === 'finalCall';
  if ((t.phase === 'finalCall' || t.phase === 'bottom') && game.hand.length <= 25) {
    c.rebel = pointsIn(game.hand.map(parseCard)) < game.config.poorManThreshold;
  }
  c.bury = game.prompt === 'bury';
  c.play = game.prompt === 'play';
  c.forgiveOrClaim = game.prompt === 'forgiveOrClaim';

  if (t.pendingOverturn) {
    c.status = c.strengthenPrompt
      ? `${nameOf(t.pendingOverturn.seat)} wants to overturn your call.`
      : `Waiting for ${nameOf(t.declaration!.seat)} to answer an overturn.`;
  } else if (t.phase === 'drawing') {
    c.status = c.declare.length > 0 ? `You can call! Tap ${t.declaration ? 'Pair to overturn' : 'Declare'}. (${t.drawn}/100)` : `Drawing… ${t.drawn}/100`;
  }
  else if (t.phase === 'finalCall' && c.strengthenPrompt) c.status = 'Your call was overturned. Show your matching card to win it back, or pass.';
  else if (t.phase === 'finalCall' && t.openStrengthen && t.declaration?.locked) c.status = `Waiting for ${nameOf(t.openStrengthen.seat)} to strengthen or pass.`;
  else if (t.phase === 'finalCall') c.status = c.lastCall ? 'Last call: declare or pass.' : 'Waiting for the last call.';
  else if (t.phase === 'bottom') c.status = c.bury ? 'You took the 8 bottom cards (glowing). Pick any 8 cards to bury, then play.' : `${nameOf(t.hostSeat!)} took the 8 bottom cards and is burying 8.`;
  else if (t.phase === 'warningDecision') c.status = c.forgiveOrClaim ? 'The other team broke a rule. Forgive or take the win?' : 'Waiting for the other team to decide.';
  else if (t.phase === 'playing') c.status = c.play ? 'Your turn.' : `${nameOf(t.turn!)}'s turn.`;
  return c;
}

export function resultHeadline(r: HandResult, me: Seat): string {
  if (r.reason === 'warning') return 'Hand lost on a warning';
  const ourHost = r.hostTeam === me % 2;
  if (ourHost) return r.hostTeamKeeps ? 'Your team keeps the table' : 'The other team takes the table';
  return r.hostTeamKeeps ? 'The other team keeps the table' : 'Your team takes the table';
}
