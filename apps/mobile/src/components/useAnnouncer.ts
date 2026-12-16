import { FIGURES } from '@eighty-points/protocol';
import type { TableView } from '@eighty-points/protocol';
import * as Speech from 'expo-speech';
import { useEffect, useRef } from 'react';
import { announcement, nudgeLine, NUDGE_AFTER_MS, NUDGE_TIMES, type CallState } from '../lib/announce';
import { buzz } from '../lib/buzz';
import { VOICES } from '../lib/voices';
import { getLang, tr } from '../lib/lang';

const speechLang = () => (getLang() === 'zh' ? 'zh-CN' : 'en-US');

/** Calls out declarations, overturns and strengthens aloud, in the voice of the caller's figure. */
export function useAnnouncer(table: TableView, muted: boolean) {
  const t = table.game?.table ?? null;
  const call: CallState = t ? { declaration: t.declaration, pendingOverturn: t.pendingOverturn } : null;
  const key = JSON.stringify(call);
  const prev = useRef<CallState>(call);
  useEffect(() => {
    const said = announcement(prev.current, call);
    prev.current = call;
    if (!said || muted) return;
    const figure = table.seats[said.seat]?.figure ?? FIGURES[said.seat]!;
    Speech.stop();
    Speech.speak(tr(said.text), { ...VOICES[figure], volume: 1, language: speechLang() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/**
 * When the table has been waiting on one human player for 20 seconds, the player before them teases them out
 * loud, up to three times. Every phone at the table hears it; bots are never nudged.
 */
export function useNudges(table: TableView, muted: boolean, world: string, festive: boolean) {
  const t = table.game?.table ?? null;
  const waitingOn =
    table.status !== 'playing' || !t ? null
      : t.pendingOverturn && t.declaration ? t.declaration.seat
        : t.phase === 'bottom' ? t.hostSeat
          : t.phase === 'playing' ? t.turn
            : null;
  const seat = waitingOn !== null ? table.seats[waitingOn] : undefined;
  const key = waitingOn === null || !seat || seat.bot ? null : JSON.stringify([waitingOn, t!.phase, t!.cardCounts, t!.pendingOverturn?.seat ?? null]);
  const settings = useRef({ muted, world, festive });
  settings.current = { muted, world, festive };
  useEffect(() => {
    if (key === null || waitingOn === null) return;
    const name = table.seats[waitingOn]?.name ?? 'friend';
    const speakerSeat = ((waitingOn + 3) % 4) as 0 | 1 | 2 | 3;
    const speaker = table.seats[speakerSeat];
    const figure = speaker?.figure ?? FIGURES[speakerSeat]!;
    const start = Math.floor(Math.random() * 100);
    let count = 0;
    const timer = setInterval(() => {
      count += 1;
      if (count > NUDGE_TIMES) return clearInterval(timer);
      // The slow player's own phone buzzes even when muted.
      if (waitingOn === table.you) buzz('nudge');
      if (settings.current.muted) return;
      Speech.stop();
      Speech.speak(tr(nudgeLine(name, start + count, settings.current.world, settings.current.festive, speaker?.name ?? 'Your friend')), { ...VOICES[figure], volume: 1, language: speechLang() });
    }, NUDGE_AFTER_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
