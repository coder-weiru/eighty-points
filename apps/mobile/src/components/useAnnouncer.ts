import { FIGURES } from '@eighty-points/protocol';
import type { TableView } from '@eighty-points/protocol';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PublicEvent } from '@eighty-points/protocol';
import { playLine, QUICK_LINES } from '../lib/announce';
import { announcement, nudgeLine, NUDGE_AFTER_MS, NUDGE_TIMES, type CallState } from '../lib/announce';
import { buzz } from '../lib/buzz';
import { VOICES } from '../lib/voices';
import { getLang, tr } from '../lib/lang';

const speechLang = () => (getLang() === 'zh' ? 'zh-CN' : 'en-US');

export type SpokenLine = { seat: 0 | 1 | 2 | 3; text: string; id: number };
export type Say = (seat: 0 | 1 | 2 | 3, text: string) => void;

/**
 * One voice for the table: `say` shows the line in a speech bubble by the speaker (until the next line)
 * and reads it aloud in the voice of their figure, unless muted.
 */
export function useSpeech(table: TableView, muted: boolean): { speech: SpokenLine | null; say: Say } {
  const [speech, setSpeech] = useState<SpokenLine | null>(null);
  const ref = useRef({ table, muted, n: 0 });
  ref.current.table = table;
  ref.current.muted = muted;
  const say = useCallback<Say>((seat, text) => {
    ref.current.n += 1;
    setSpeech({ seat, text, id: ref.current.n });
    if (ref.current.muted) return;
    const figure = ref.current.table.seats[seat]?.figure ?? FIGURES[seat]!;
    Speech.stop();
    Speech.speak(text, { ...VOICES[figure], volume: 1, language: speechLang() });
  }, []);
  return { speech, say };
}

/** Says each play out loud: "Pair of Kings!", "Tractor!", "Cut in!". */
export function usePlayCalls(table: TableView, last: PublicEvent | null, say: Say) {
  const t = table.game?.table ?? null;
  useEffect(() => {
    if (!t || last?.type !== 'CardsPlayed' || last.seat === undefined || !last.cardIds) return;
    const trick = t.trick.length > 0 ? t.trick : (t.lastTrick?.plays ?? []);
    const lead = trick[0]?.cardIds ?? last.cardIds;
    say(last.seat, playLine(last.cardIds, lead, t.level, t.kingSuit, getLang()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last]);
}

/** A quick line a player picked: shown and read out on every phone. */
export function useQuickLines(said: { seat: 0 | 1 | 2 | 3; line: number; n: number } | null, say: Say) {
  useEffect(() => {
    if (!said || !QUICK_LINES[said.line]) return;
    say(said.seat, tr(QUICK_LINES[said.line]!));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [said?.n]);
}

/** Calls out declarations, overturns and strengthens aloud, in the voice of the caller's figure. */
export function useAnnouncer(table: TableView, say: Say) {
  const t = table.game?.table ?? null;
  const call: CallState = t ? { declaration: t.declaration, pendingOverturn: t.pendingOverturn } : null;
  const key = JSON.stringify(call);
  const prev = useRef<CallState>(call);
  useEffect(() => {
    const said = announcement(prev.current, call);
    prev.current = call;
    if (said) say(said.seat, tr(said.text));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/**
 * When the table has been waiting on one human player for 20 seconds, the player before them teases them out
 * loud, up to three times. Every phone at the table hears it; bots are never nudged.
 */
export function useNudges(table: TableView, say: Say, world: string, festive: boolean) {
  const t = table.game?.table ?? null;
  const waitingOn =
    table.status !== 'playing' || !t ? null
      : t.pendingOverturn && t.declaration ? t.declaration.seat
        : t.phase === 'bottom' ? t.hostSeat
          : t.phase === 'playing' ? t.turn
            : null;
  const seat = waitingOn !== null ? table.seats[waitingOn] : undefined;
  const key = waitingOn === null || !seat || seat.bot ? null : JSON.stringify([waitingOn, t!.phase, t!.cardCounts, t!.pendingOverturn?.seat ?? null]);
  const settings = useRef({ world, festive });
  settings.current = { world, festive };
  useEffect(() => {
    if (key === null || waitingOn === null) return;
    const name = table.seats[waitingOn]?.name ?? 'friend';
    const speakerSeat = ((waitingOn + 3) % 4) as 0 | 1 | 2 | 3;
    const speaker = table.seats[speakerSeat];
    const start = Math.floor(Math.random() * 100);
    let count = 0;
    const timer = setInterval(() => {
      count += 1;
      if (count > NUDGE_TIMES) return clearInterval(timer);
      // The slow player's own phone buzzes even when muted.
      if (waitingOn === table.you) buzz('nudge');
      say(speakerSeat, tr(nudgeLine(name, start + count, settings.current.world, settings.current.festive, speaker?.name ?? 'Your friend')));
    }, NUDGE_AFTER_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
