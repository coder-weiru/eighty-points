/**
 * The Christmas look: Santa hats and scarves on the figures, Santa jokers and a festive tablecloth. It is on by
 * itself from 1 December to 6 January; the switch on the home screen turns it on or off for this phone.
 */
export type FestiveSetting = 'auto' | 'on' | 'off';

/** 1 December to 6 January (Twelfth Night), local time. */
export const isChristmasSeason = (d: Date = new Date()): boolean => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);

export const festiveFor = (setting: FestiveSetting, d: Date = new Date()): boolean => (setting === 'auto' ? isChristmasSeason(d) : setting === 'on');
