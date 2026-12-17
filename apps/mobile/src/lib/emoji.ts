import { EMOJI_COUNT } from '@eighty-points/protocol';

/** How a thrown emoji moves as it flies up from the player who threw it. */
export type Motion = 'bounce' | 'shake' | 'spin' | 'pulse' | 'wobble' | 'drop' | 'zigzag' | 'grow';

/** The emoji players can throw, by number (the number goes over the wire). Order matters: only add at the end. */
export const EMOJIS: { char: string; motion: Motion }[] = [
  { char: '😂', motion: 'bounce' },
  { char: '👍', motion: 'pulse' },
  { char: '😡', motion: 'shake' },
  { char: '🔥', motion: 'grow' },
  { char: '😭', motion: 'drop' },
  { char: '🎉', motion: 'spin' },
  { char: '🤔', motion: 'wobble' },
  { char: '😎', motion: 'zigzag' },
  { char: '🐢', motion: 'wobble' },
  { char: '💤', motion: 'zigzag' },
  { char: '🤡', motion: 'spin' },
  { char: '🙈', motion: 'shake' },
  { char: '🐒', motion: 'bounce' },
  { char: '💩', motion: 'drop' },
  { char: '❤️', motion: 'pulse' },
  { char: '👏', motion: 'grow' },
];

if (EMOJIS.length !== EMOJI_COUNT) throw new Error('EMOJIS must match EMOJI_COUNT');
