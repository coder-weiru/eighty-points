import { describe, expect, it } from 'vitest';
import { parseClientMessage, publicEvent } from '../src/index.js';

describe('parseClientMessage', () => {
  it('accepts valid messages', () => {
    expect(parseClientMessage('{"t":"hello","v":1,"token":"0123456789abcdef0123","name":"Wei"}')).toMatchObject({ t: 'hello', name: 'Wei' });
    expect(parseClientMessage('{"t":"play","cardIds":["S10-0","BJK-1"],"rid":"r1"}')).toMatchObject({ t: 'play', rid: 'r1' });
  });

  it('rejects bad JSON, unknown types and malformed cards', () => {
    expect(parseClientMessage('nope')).toBeNull();
    expect(parseClientMessage('{"t":"dance"}')).toBeNull();
    expect(parseClientMessage('{"t":"play","cardIds":["S11-0"]}')).toBeNull();
    expect(parseClientMessage('{"t":"bury","cardIds":["S10-0"]}')).toBeNull();
    expect(parseClientMessage('{"t":"sit","seat":4}')).toBeNull();
  });
});

describe('publicEvent', () => {
  it('hides drawn and buried cards from other seats', () => {
    expect(publicEvent({ type: 'CardDrawn', seat: 1, cardId: 'S10-0' as never }, 2)).toEqual({ type: 'CardDrawn', seat: 1 });
    expect(publicEvent({ type: 'CardDrawn', seat: 1, cardId: 'S10-0' as never }, 1).cardIds).toEqual(['S10-0']);
    expect(publicEvent({ type: 'Buried', seat: 0, cardIds: [] }, 3)).toEqual({ type: 'Buried', seat: 0 });
  });

  it('never leaks the seed', () => {
    const e = publicEvent({ type: 'HandStarted', seed: 'aa', firstDrawSeat: 0, hostSeat: null, level: 2, redeal: false }, 0);
    expect(JSON.stringify(e)).not.toContain('aa');
  });
});
