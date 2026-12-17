/**
 * Why the table may be silent, as far as the app can tell. Browsers only speak after the page has been
 * tapped once, refuse speech in some states, and need a voice for the language. The iPhone's silent switch
 * can't be detected from a web page at all, so iPhones get a one-time tip instead.
 */
/** A browser page (React Native has no `document`). */
const isWeb = () => typeof document !== 'undefined';

export type SpeechHealth = 'ok' | 'needsTap' | 'noVoice' | 'unsupported';

type Synth = { getVoices(): { lang: string }[]; addEventListener?(t: string, f: () => void): void; removeEventListener?(t: string, f: () => void): void };
type Nav = { userActivation?: { hasBeenActive: boolean }; userAgent: string; platform?: string; maxTouchPoints?: number };

let refused = false;
let started = false;
/**
 * Speech failed with an error (often "not-allowed" before the first tap). Cleared by a sound check.
 * Once any line has started, errors are ignored: cutting a line short for the next one also reports an error.
 */
export const markRefused = (): void => {
  if (!started) refused = true;
};
/** Whether speech has been refused, as the ⚠️ badge sees it. */
export const wasRefused = (): boolean => refused;

/** A line really started playing, so the browser allows speech. */
export const markStarted = (): void => {
  started = true;
  refused = false;
};
export const clearRefused = (): void => {
  refused = false;
};

const synth = (): Synth | null => (isWeb() && typeof window !== 'undefined' ? ((window as unknown as { speechSynthesis?: Synth }).speechSynthesis ?? null) : null);
const nav = (): Nav | null => (typeof navigator !== 'undefined' ? (navigator as unknown as Nav) : null);

/** Pure core, for tests. `voices` is null while the browser hasn't loaded its voice list yet. */
export function healthOf(o: { web: boolean; hasSynth: boolean; activated: boolean | null; refused: boolean; voices: string[] | null; lang: 'en' | 'zh' }): SpeechHealth {
  if (!o.web) return 'ok';
  if (!o.hasSynth) return 'unsupported';
  if (o.activated === false || o.refused) return 'needsTap';
  if (o.voices && o.voices.length > 0 && !o.voices.some((v) => v.toLowerCase().startsWith(o.lang))) return 'noVoice';
  return 'ok';
}

export function speechHealth(lang: 'en' | 'zh'): SpeechHealth {
  const s = synth();
  const n = nav();
  return healthOf({
    web: isWeb(),
    hasSynth: !!s,
    activated: n?.userActivation ? n.userActivation.hasBeenActive : null,
    refused,
    voices: s ? s.getVoices().map((v) => v.lang) : null,
    lang,
  });
}

/** An iPhone or iPad in a browser (iPadOS reports itself as a Mac with touch). */
export function isAppleMobileWeb(): boolean {
  const n = nav();
  if (!isWeb() || !n) return false;
  return /iPhone|iPad|iPod/.test(n.userAgent) || (/Macintosh/.test(n.userAgent) && (n.maxTouchPoints ?? 0) > 1);
}

/** Calls back when the browser's voice list arrives or changes. */
export function onVoicesChanged(f: () => void): () => void {
  const s = synth();
  s?.addEventListener?.('voiceschanged', f);
  return () => s?.removeEventListener?.('voiceschanged', f);
}
