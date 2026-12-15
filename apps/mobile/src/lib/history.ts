/** Turns a table's history (finished hands only) into hands and tricks for the history screen and replay. */
import { parseCard, type CardId, type HandResult, type Rank, type Seat, type Suit } from '@eighty-points/engine';
import type { HistoryEvent, TableHistory } from '@eighty-points/protocol';

export type Play = { seat: Seat; cardIds: CardId[] };
export type Trick = { plays: Play[]; winner: Seat; points: number };
export type HandSummary = {
  /** 1-based, counting only hands that were scored (redealt hands are left out). */
  number: number;
  hostSeat: Seat | null;
  level: Rank | null;
  kingSuit: Suit | null;
  /** Who set the King suit and with which cards, if anyone called. */
  call: Play | null;
  tricks: Trick[];
  result: HandResult;
};

const suitOf = (id: CardId): Suit | null => {
  const c = parseCard(id);
  return c.kind === 'normal' ? c.suit : null;
};

export function handsFrom(events: readonly HistoryEvent[]): HandSummary[] {
  const hands: HandSummary[] = [];
  let cur: Omit<HandSummary, 'number' | 'result'> | null = null;
  let plays: Play[] = [];
  for (const e of events) {
    switch (e.type) {
      case 'HandStarted':
        cur = { hostSeat: e.seat ?? null, level: e.level ?? null, kingSuit: null, call: null, tricks: [] };
        plays = [];
        break;
      case 'HostAssigned':
        if (cur) { cur.hostSeat = e.seat ?? cur.hostSeat; cur.level = e.level ?? cur.level; }
        break;
      case 'Declared':
      case 'Overturned':
        if (cur && e.seat !== undefined && e.cardIds?.length) {
          cur.call = { seat: e.seat, cardIds: [...e.cardIds] };
          cur.kingSuit = suitOf(e.cardIds[0]!);
        }
        break;
      case 'Strengthened':
        if (cur?.call && e.cardIds?.length) cur.call = { ...cur.call, cardIds: [...cur.call.cardIds, ...e.cardIds] };
        break;
      case 'BottomRevealed':
        if (cur && e.kingSuit) cur.kingSuit = e.kingSuit;
        break;
      case 'RedealCalled':
        cur = null;
        break;
      case 'CardsPlayed':
        if (cur && e.seat !== undefined && e.cardIds) plays.push({ seat: e.seat, cardIds: [...e.cardIds] });
        break;
      case 'TrickWon':
        if (cur && e.seat !== undefined) cur.tricks.push({ plays, winner: e.seat, points: e.points ?? 0 });
        plays = [];
        break;
      case 'HandScored':
        if (cur && e.result) hands.push({ ...cur, number: hands.length + 1, hostSeat: e.result.hostSeat, result: e.result });
        cur = null;
        break;
      default:
        break;
    }
  }
  return hands;
}

/** Points the non-host team had taken after each trick (before the bottom is added). */
export function runningPoints(hand: HandSummary, upTo: number): number {
  const hostTeam = hand.result.hostTeam;
  return hand.tricks.slice(0, upTo).filter((t) => t.winner % 2 !== hostTeam).reduce((n, t) => n + t.points, 0);
}

/** The export file: the history plus a readable summary of each hand. */
export function exportJson(h: TableHistory): string {
  const name = (s: Seat) => h.seats[s]?.name ?? `Seat ${s + 1}`;
  const hands = handsFrom(h.events).map((x) => ({
    hand: x.number,
    host: name(x.hostSeat ?? x.result.hostSeat),
    level: x.level,
    kingSuit: x.kingSuit,
    call: x.call ? { by: name(x.call.seat), cards: x.call.cardIds } : null,
    opponentsPoints: x.result.opponentsPoints,
    bottom: x.result.buried,
    levelsAfter: x.result.levels,
    tricks: x.tricks.map((t) => ({ winner: name(t.winner), points: t.points, plays: t.plays.map((p) => ({ by: name(p.seat), cards: p.cardIds })) })),
  }));
  return JSON.stringify({ format: 'eighty-points-history', version: 1, exportedAt: new Date().toISOString(), ...h, hands }, null, 2);
}
