/** What a player calls out loud when they declare, overturn or strengthen. Pure, so it can be tested. */
import { classify, effSuit, parseCard, type CardId, type Rank, type Seat, type Suit } from '@eighty-points/engine';

export type CallState = {
  declaration: { seat: Seat; cardIds: CardId[]; locked: boolean } | null;
  pendingOverturn: { seat: Seat; cardIds: CardId[] } | null;
} | null;

const SUIT_NAME: Record<Suit, string> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' };

const suitOf = (ids: CardId[]): string => {
  const c = parseCard(ids[0]!);
  return c.kind === 'normal' ? SUIT_NAME[c.suit] : 'jokers';
};

/** The announcement for a change in the call, with who says it, or null when nothing new was called. */
export function announcement(prev: CallState, next: CallState): { seat: Seat; text: string } | null {
  if (!next) return null;
  const p = prev?.declaration ?? null;
  const n = next.declaration;
  const pend = next.pendingOverturn;
  if (pend && (!prev?.pendingOverturn || prev.pendingOverturn.seat !== pend.seat)) {
    return { seat: pend.seat, text: `Overturn! A pair of ${suitOf(pend.cardIds)}!` };
  }
  if (!n) return null;
  if (!p) return { seat: n.seat, text: n.cardIds.length === 2 ? `A pair of ${suitOf(n.cardIds)}!` : `I call ${suitOf(n.cardIds)}!` };
  if (p.seat === n.seat && n.cardIds.length > p.cardIds.length) return { seat: n.seat, text: `Strengthen! ${suitOf(n.cardIds)} stay!` };
  // An overturn that had to wait was already announced when it was made.
  if (p.seat !== n.seat && prev?.pendingOverturn?.seat !== n.seat) return { seat: n.seat, text: `Overturn! A pair of ${suitOf(n.cardIds)}!` };
  return null;
}

/** How long a player may think before the table teases them, and how many times it does. */
export const NUDGE_AFTER_MS = 20_000;
export const NUDGE_TIMES = 3;

const NUDGES = [
  'Wake up, {name}! Are you still playing?',
  'Hello? Earth to {name}!',
  'Yoo-hoo, {name}! Your turn, dude!',
  '{name}, the cards will not play themselves!',
  'Did {name} fall asleep? Somebody poke them!',
  'Any day now, {name}!',
];
const FESTIVE_NUDGES = [
  'Tick tock, {name}! Santa is waiting!',
  'Hey {name}, no napping by the fireplace!',
  'Ho ho hold on, {name}, is it your turn?',
];

const THREE_KINGDOMS_NUDGES = [
  '{speaker} grows impatient! Play your card, {name}!',
  'The enemy is at the gates, {name}! Make your move!',
  '{name}, even Zhuge Liang plans faster than this!',
  'By the Peach Garden oath, {name}, play a card!',
  '{name}, has your horse wandered off?',
];

/** Time-Travel Squad: radio chatter meets the Northern Song. */
const SQUAD_NUDGES = [
  '{speaker} to {name}, do you copy? Play your card, over!',
  '{name}, the Jin cavalry will not wait for you!',
  'Radio check, {name}! Are you still with us, or did you join the Song army?',
  '{name}, even the imperial exams were faster than this!',
  '{speaker} here. {name}, we need that card before the year 1127!',
  '{name}, your tea has gone cold. Make your move!',
];

/** Water Margin: the heroes of Liangshan grow restless. */
const WATER_MARGIN_NUDGES = [
  '{speaker} slams the wine bowl! {name}, play your card!',
  '{name}, Wu Song beat a tiger faster than this!',
  'The 108 heroes are waiting, {name}!',
  '{name}, are you hiding in the reeds of Liangshan?',
  '{speaker} says: act for Heaven, {name}, and play!',
  '{name}, the wine is getting warm. Make your move!',
];

/** Red Chamber: the garden's poets and Grandma Liu grow impatient. */
const RED_CHAMBER_NUDGES = [
  '{name}, Daiyu could write a whole poem in the time you take!',
  '{speaker} sighs: the flowers are falling, {name}. Play your card!',
  '{name}, even Grandma Liu found her way around the Grand View Garden faster!',
  '{speaker} says: Sister Feng is counting on her abacus, {name}!',
  '{name}, the tea is getting cold. Your move!',
  '{name}, are you lost in a dream of the red chamber?',
];

/** Journey to the West: the pilgrims want to get going. */
const JOURNEY_WEST_NUDGES = [
  '{name}, Wukong could somersault 108,000 li in the time you take!',
  '{speaker} says: Master, {name} is dawdling again!',
  '{name}, even Bajie has woken up from his nap. Play!',
  '{speaker} says: the scriptures are still far away, {name}!',
  '{name}, is a demon holding up your card?',
  '{speaker} taps the golden staff. Your move, {name}!',
];

/** A teasing line for a slow player, said by `speaker`. `n` picks the line, so repeats vary. */
export function nudgeLine(name: string, n: number, world: string = 'classic', festive = false, speaker = 'Your friend'): string {
  const base = world === 'threekingdoms' ? THREE_KINGDOMS_NUDGES : world === 'squad' ? SQUAD_NUDGES : world === 'watermargin' ? WATER_MARGIN_NUDGES : world === 'redchamber' ? RED_CHAMBER_NUDGES : world === 'journeywest' ? JOURNEY_WEST_NUDGES : NUDGES;
  const lines = festive ? [...FESTIVE_NUDGES, ...base] : base;
  return lines[Math.abs(n) % lines.length]!.replace('{name}', name).replace('{speaker}', speaker);
}

/** Ready-made lines a player can send to the table. The server only carries the number. */
export const QUICK_LINES = [
  "Hurry up, I'm getting old here!",
  'Nice one, partner!',
  'Oops… my bad.',
  'Who taught you to play like that?',
  "Relax, I've got this.",
  'Points over here, partner!',
  "Ha! Didn't see that coming, did you?",
  'My cards are terrible today.',
  "Is that all you've got?",
  'Please go easy on me…',
  "Lucky, that's all.",
  "Let's go, team!",
] as const;

const RANK_EN: Record<number, string> = { 11: 'Jack', 12: 'Queen', 13: 'King', 14: 'Ace' };
const RANK_EN_PLURAL: Record<number, string> = { 6: 'Sixes', 11: 'Jacks', 12: 'Queens', 13: 'Kings', 14: 'Aces' };
const RANK_ZH: Record<number, string> = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const SUIT_EN: Record<Suit, string> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' };
const SUIT_ZH: Record<Suit, string> = { S: '黑桃', H: '红桃', D: '方块', C: '梅花' };

/** What a player says as their cards hit the table, in English or Chinese. */
export function playLine(cardIds: readonly CardId[], leadIds: readonly CardId[], level: Rank | null, kingSuit: Suit | null, lang: 'en' | 'zh'): string {
  const ctx = { level: level ?? 2, kingSuit };
  const zh = lang === 'zh';
  const cards = cardIds.map(parseCard);
  const lead = leadIds.map(parseCard);
  const following = cardIds.join() !== leadIds.join();
  const play = classify(cards, ctx);
  const leadSuit = lead[0] ? effSuit(lead[0], ctx) : null;
  if (following && play?.effSuit === 'KING' && leadSuit !== null && leadSuit !== 'KING') return zh ? '毙了！' : 'Cut in!';
  if (play && play.parts.length > 1 && !following) return zh ? '甩牌！' : 'Throw!';
  if (play && play.parts.length === 1 && play.parts[0]!.pairs >= 2) return zh ? '拖拉机！' : 'Tractor!';
  const c = cards[0]!;
  const name = (plural: boolean): string => {
    if (c.kind === 'joker') return zh ? (c.size === 'big' ? '大王' : '小王') : `${c.size === 'big' ? 'Big' : 'Small'} joker${plural ? 's' : ''}`;
    if (zh) return `${SUIT_ZH[c.suit]}${RANK_ZH[c.rank] ?? c.rank}`;
    if (plural) return `${RANK_EN_PLURAL[c.rank] ?? `${c.rank}s`}`;
    return `${RANK_EN[c.rank] ?? c.rank} of ${SUIT_EN[c.suit]}`;
  };
  if (play && play.parts.length === 1 && play.parts[0]!.pairs === 1 && cards.length === 2) return zh ? `一对${name(false)}！` : `Pair of ${name(true)}!`;
  if (cards.length === 1) return `${name(false)}${zh ? '！' : '!'}`;
  return zh ? `${cards.length}张牌！` : `${cards.length} cards!`;
}
