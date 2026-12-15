import type { Figure } from '@eighty-points/protocol';

/** Each figure's speaking voice: pitch and rate for text-to-speech (1 is normal). */
export const VOICES: Record<Figure, { pitch: number; rate: number }> = {
  bear: { pitch: 0.65, rate: 0.9 },
  fox: { pitch: 1.25, rate: 1.1 },
  frog: { pitch: 0.85, rate: 1.05 },
  bunny: { pitch: 1.7, rate: 1.15 },
  panda: { pitch: 0.9, rate: 0.95 },
  cat: { pitch: 1.45, rate: 1.05 },
  owl: { pitch: 0.75, rate: 0.85 },
  robot: { pitch: 0.5, rate: 0.8 },
};
