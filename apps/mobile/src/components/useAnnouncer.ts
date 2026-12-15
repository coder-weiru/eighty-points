import { FIGURES } from '@eighty-points/protocol';
import type { TableView } from '@eighty-points/protocol';
import * as Speech from 'expo-speech';
import { useEffect, useRef } from 'react';
import { announcement, type CallState } from '../lib/announce';
import { VOICES } from '../lib/voices';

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
    Speech.speak(said.text, { ...VOICES[figure], volume: 1, language: 'en-US' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
