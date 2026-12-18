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

const SPRING_NUDGES = [
  '{name}, the dumplings are getting cold! Play a card!',
  'Hurry, {name}, or no red envelope for you!',
  'The firecrackers are lit, {name}! Your turn!',
];
const MID_AUTUMN_NUDGES = [
  '{name}, the moon is full and so is my patience. Play!',
  'The jade rabbit is waiting, {name}!',
  'Put down the mooncake, {name}, and play a card!',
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

/** Summer Night: crickets, fireflies and cold watermelon. */
const SUMMER_NIGHT_NUDGES = [
  '{name}, the fireflies have finished their dance. Your turn!',
  'The crickets are getting impatient, {name}!',
  '{speaker} says: the watermelon is getting warm, {name}!',
  '{name}, did you doze off under the stars?',
  'Wake up, {name}! Are you still playing?',
  '{name}, the moon has moved across the sky. Play!',
];

/** Four Symbols: the guardians of the four directions. */
const FOUR_SYMBOLS_NUDGES = [
  '{speaker} roars from the east! {name}, play your card!',
  '{name}, the Black Tortoise moves faster than this!',
  'The four directions are waiting for you, {name}!',
  '{speaker} flaps its wings: hurry up, {name}!',
  '{name}, the stars have shifted. Your move!',
  '{speaker} says: east, west, south, north, all eyes on {name}!',
];

/** Eight Immortals: crossing the sea, each by their own magic. */
const IMMORTALS_NUDGES = [
  '{name}, the Eight Immortals crossed the sea faster than this!',
  '{speaker} says: the peaches of immortality are ripe, {name}. Play!',
  '{name}, even Zhang Guolao on his donkey is faster!',
  '{speaker} taps the gourd. Your move, {name}!',
  '{name}, are you meditating on a cloud?',
  '{speaker} says: each shows their magic, {name}. Show yours!',
];

/** Four Beauties: fish sink, geese fall, the moon hides, flowers blush. */
const BEAUTIES_NUDGES = [
  '{name}, the fish have sunk and the geese have landed. Your turn!',
  '{speaker} sighs: even the moon is hiding, {name}. Play!',
  '{name}, the lychees are coming by fast horse. Hurry!',
  '{speaker} says: the flowers are blushing, {name}!',
  '{name}, Zhaojun reached the frontier faster than this!',
  '{speaker} plucks a string. Your move, {name}!',
];

/** Tang Poets: wine, the moon and a poem for every move. */
const TANG_POETS_NUDGES = [
  '{name}, Li Bai wrote a whole poem while you were thinking!',
  '{speaker} raises a cup to the moon. Play your card, {name}!',
  '{name}, spring sleep knows no dawn. Wake up!',
  '{speaker} says: the ink is drying, {name}!',
  '{name}, the Yellow River has flowed to the sea. Your move!',
  '{speaker} says: climb one more floor and see your cards, {name}!',
];

/** Strange Tales: ghosts, foxes and lanterns at midnight. */
const LIAOZHAI_NUDGES = [
  '{name}, the lantern is flickering. Play before the ghosts do!',
  '{speaker} whispers: it\'s past midnight, {name}…',
  '{name}, did a fox spirit steal your cards?',
  '{speaker} says: Pu Songling is waiting for your story, {name}!',
  '{name}, even the cricket has finished its fight. Your move!',
  '{speaker} giggles from behind the flowers. Hurry up, {name}!',
];

/** A teasing line for a slow player, said by `speaker`. `n` picks the line, so repeats vary. */
/** `theme` is the theme in force ('christmas', 'spring', 'midautumn' or 'everyday'); `true` means Christmas. */
export function nudgeLine(name: string, n: number, world: string = 'classic', theme: string | boolean = false, speaker = 'Your friend'): string {
  const festive = theme === true || theme === 'christmas';
  const byWorld: Record<string, readonly string[]> = {
    classic: SUMMER_NIGHT_NUDGES,
    threekingdoms: THREE_KINGDOMS_NUDGES,
    squad: SQUAD_NUDGES,
    watermargin: WATER_MARGIN_NUDGES,
    redchamber: RED_CHAMBER_NUDGES,
    journeywest: JOURNEY_WEST_NUDGES,
    foursymbols: FOUR_SYMBOLS_NUDGES,
    immortals: IMMORTALS_NUDGES,
    beauties: BEAUTIES_NUDGES,
    tangpoets: TANG_POETS_NUDGES,
    liaozhai: LIAOZHAI_NUDGES,
  };
  // At Christmas the classic table is a winter night, so it keeps the everyday lines.
  const base = festive && world === 'classic' ? NUDGES : byWorld[world] ?? NUDGES;
  const extra = festive ? FESTIVE_NUDGES : theme === 'spring' ? SPRING_NUDGES : theme === 'midautumn' ? MID_AUTUMN_NUDGES : [];
  const lines = [...extra, ...base];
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
