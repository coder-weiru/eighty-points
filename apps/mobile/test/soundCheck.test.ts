import { describe, expect, it } from 'vitest';
import { healthOf } from '../src/lib/soundCheck';
import { markRefused, markStarted, wasRefused } from '../src/lib/soundCheck';

const base = { web: true, hasSynth: true, activated: true, refused: false, voices: ['en-US', 'zh-CN'], lang: 'en' as const };

describe('Speech health', () => {
  it('is fine in the app, or in a browser that was tapped and has the voice', () => {
    expect(healthOf({ ...base, web: false, hasSynth: false })).toBe('ok');
    expect(healthOf(base)).toBe('ok');
    expect(healthOf({ ...base, activated: null, voices: null })).toBe('ok');
  });
  it('needs a tap before the first tap, or after speech was refused', () => {
    expect(healthOf({ ...base, activated: false })).toBe('needsTap');
    expect(healthOf({ ...base, refused: true })).toBe('needsTap');
  });
  it('spots a missing voice and a browser without speech', () => {
    expect(healthOf({ ...base, lang: 'zh', voices: ['en-US', 'en-GB'] })).toBe('noVoice');
    expect(healthOf({ ...base, hasSynth: false })).toBe('unsupported');
  });

  it('ignores errors once a line has played (cutting a line short for the next one reports an error too)', () => {
    markRefused();
    expect(wasRefused()).toBe(true);
    markStarted();
    expect(wasRefused()).toBe(false);
    markRefused();
    expect(wasRefused()).toBe(false);
  });
});
