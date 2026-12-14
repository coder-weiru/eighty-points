/** Which declarations my hand allows right now. The server has the final say. */
import { parseCard, sameFace, type CardId, type Rank } from '@eighty-points/engine';

/** Each option is one level card, or an identical pair of level cards. */
export function declareOptions(hand: readonly CardId[], level: Rank | null, needPair: boolean): CardId[][] {
  if (level === null) return [];
  const levelCards = hand.map(parseCard).filter((c) => c.kind === 'normal' && c.rank === level);
  const options: CardId[][] = [];
  const seen = new Set<string>();
  for (const c of levelCards) {
    if (c.kind !== 'normal' || seen.has(c.suit)) continue;
    seen.add(c.suit);
    const twin = levelCards.find((o) => o.id !== c.id && sameFace(o, c));
    if (twin) options.push([c.id, twin.id]);
    if (!needPair) options.push([c.id]);
  }
  return options;
}
