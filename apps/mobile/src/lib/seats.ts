import type { Seat } from '@eighty-points/engine';

export type Position = 'bottom' | 'right' | 'top' | 'left';

/** Where a seat sits on my screen. Play goes counter-clockwise: the next seat is on my right. */
export function positionOf(seat: Seat, me: Seat): Position {
  return (['bottom', 'right', 'top', 'left'] as const)[(seat - me + 4) % 4]!;
}

export const isPartner = (seat: Seat, me: Seat) => seat !== me && seat % 2 === me % 2;
