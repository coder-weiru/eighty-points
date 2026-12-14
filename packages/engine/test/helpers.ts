import { parseCard, type Card } from '../src/index.js';

/** Cards from short ids. "S4" means copy 0, "S4'" copy 1; "BJK", "SJK" jokers; "SJ" is the jack of spades. */
export function c(...ids: string[]): Card[] {
  return ids.map((id) => parseCard(id.endsWith("'") ? `${id.slice(0, -1)}-1` : `${id}-0`));
}
