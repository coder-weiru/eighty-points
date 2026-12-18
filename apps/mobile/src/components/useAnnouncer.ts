import { FIGURES, type Figure } from '@eighty-points/protocol';
import type { TableView } from '@eighty-points/protocol';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PublicEvent } from '@eighty-points/protocol';
import { playLine, QUICK_LINES } from '../lib/announce';
import { announcement, nudgeLine, NUDGE_AFTER_MS, NUDGE_TIMES, type CallState } from '../lib/announce';
import { buzz } from '../lib/buzz';
import { assignVoices, FIGURE_GENDER, heroVoice, VOICES, type DeviceVoice, type Gender } from '../lib/voices';
import { FEMALE_HEROES, heroFor } from './heroCast';
import type { WorldId } from '../lib/themes';
import type { LineKind } from './SpeechBubble';
import { getLang, tr } from '../lib/lang';
import { markRefused, markStarted, onVoicesChanged } from '../lib/soundCheck';

export const speechLang = () => (getLang() === 'zh' ? 'zh-CN' : 'en-US');

export type SpokenLine = { seat: 0 | 1 | 2 | 3; text: string; id: number; kind: LineKind };
export type Say = (seat: 0 | 1 | 2 | 3, text: string, kind?: LineKind) => void;

/**
 * One voice for the table: `say` shows the line in a speech bubble by the speaker (until the next line)
 * and reads it aloud in the voice of their figure, unless muted.
 */
/** The device's voices, loaded once and refreshed when the browser adds more. */
function useDeviceVoices(): DeviceVoice[] {
  const [voices, setVoices] = useState<DeviceVoice[]>([]);
  useEffect(() => {
    let live = true;
    const load = () =>
      Speech.getAvailableVoicesAsync()
        .then((v) => live && setVoices(v.map(({ identifier, name, language }) => ({ identifier, name, language }))))
        .catch(() => {});
    void load();
    const off = onVoicesChanged(() => void load());
    return () => {
      live = false;
      off();
    };
  }, []);
  return voices;
}

type SeatVoice = { pitch: number; rate: number; voice?: string };

/** Each seat's voice: a man's or woman's voice to fit the figure or hero, a different device voice per seat where the phone has them. */
function seatVoices(table: TableView, world: WorldId, voices: DeviceVoice[], lang: 'en' | 'zh'): SeatVoice[] {
  const seats = [0, 1, 2, 3].map((seat) => {
    const s = table.seats[seat];
    const figure = s?.figure ?? FIGURES[seat]!;
    const base = figureVoice(s, figure, seat, world);
    // The player's own pick, which every phone follows: a man's or woman's voice, and a pitch.
    const choice = s?.voice;
    if (!choice) return base;
    const gender: Gender | null = choice.kind === 'man' ? 'm' : choice.kind === 'woman' ? 'f' : base.gender;
    const tune = choice.kind === 'auto' ? base.tune : heroVoice(gender ?? 'm', seat);
    return { gender, tune: { ...tune, pitch: tune.pitch * PITCH_SCALE[choice.pitch] } };
  });
  const ids = assignVoices(voices, seats.map((s) => s.gender), lang);
  return seats.map((s, i) => ({ ...s.tune, ...(ids[i] ? { voice: ids[i] } : {}) }));
}

const PITCH_SCALE = { low: 0.8, normal: 1, high: 1.25 } as const;

/** The voice that fits a figure or hero, before the player's own pick. */
function figureVoice(s: TableView['seats'][number] | undefined, figure: Figure, seat: number, world: WorldId): { gender: Gender | null; tune: { pitch: number; rate: number } } {
  if (world === 'classic') {
    // Bots share the robot figure, so each seat's robot gets its own pitch.
    const tune = figure === 'robot' ? { ...VOICES.robot, pitch: VOICES.robot.pitch + seat * 0.15 } : VOICES[figure];
    return { gender: FIGURE_GENDER[figure], tune };
  }
  const hero = heroFor(s?.bot ? 'robot' : figure, seat, world);
  const gender: Gender = FEMALE_HEROES.has(hero) ? 'f' : 'm';
  return { gender, tune: heroVoice(gender, seat) };
}

export function useSpeech(table: TableView, muted: boolean, world: WorldId = 'classic'): { speech: SpokenLine | null; say: Say } {
  const [speech, setSpeech] = useState<SpokenLine | null>(null);
  const voices = useDeviceVoices();
  const lang = getLang();
  const seatKey = table.seats.map((s) => `${s?.figure}${s?.bot ? 'b' : ''}${s?.voice?.kind ?? ''}${s?.voice?.pitch ?? ''}`).join();
  const tuned = useMemo(() => seatVoices(table, world, voices, lang), [seatKey, world, voices, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const ref = useRef({ table, muted, n: 0, tuned });
  ref.current.table = table;
  ref.current.muted = muted;
  ref.current.tuned = tuned;
  const say = useCallback<Say>((seat, text, kind = 'chat') => {
    ref.current.n += 1;
    setSpeech({ seat, text, id: ref.current.n, kind });
    if (ref.current.muted) return;
    Speech.stop();
    Speech.speak(text, { ...ref.current.tuned[seat]!, volume: 1, language: speechLang(), onStart: markStarted, onError: markRefused });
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
    say(last.seat, playLine(last.cardIds, lead, t.level, t.kingSuit, getLang()), 'play');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last]);
}

/** A quick line a player picked: shown and read out on every phone. */
export function useQuickLines(said: { seat: 0 | 1 | 2 | 3; line: number; n: number } | null, say: Say) {
  useEffect(() => {
    if (!said || !QUICK_LINES[said.line]) return;
    say(said.seat, tr(QUICK_LINES[said.line]!), 'chat');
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
    if (said) say(said.seat, tr(said.text), 'call');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/**
 * When the table has been waiting on one human player for 20 seconds, the player before them teases them out
 * loud, up to three times. Every phone at the table hears it; bots are never nudged.
 */
export function useNudges(table: TableView, say: Say, world: string, festive: string | boolean) {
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
      say(speakerSeat, tr(nudgeLine(name, start + count, settings.current.world, settings.current.festive, speaker?.name ?? 'Your friend')), 'nudge');
    }, NUDGE_AFTER_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
