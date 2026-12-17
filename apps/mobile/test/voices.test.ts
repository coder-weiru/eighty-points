import { describe, expect, it } from 'vitest';
import { assignVoices, genderOf, type DeviceVoice } from '../src/lib/voices';

const v = (name: string, language: string): DeviceVoice => ({ identifier: name, name, language });
const MAC = [
  v('Samantha', 'en-US'), v('Alex', 'en-US'), v('Daniel', 'en-GB'), v('Karen', 'en-AU'), v('Fred', 'en-US'),
  v('Tingting', 'zh-CN'), v('Li-mu', 'zh-CN'), v('Meijia', 'zh-TW'), v('Sinji', 'zh-HK'), v('Thomas', 'fr-FR'),
];

describe('voices', () => {
  it('tells men and women apart by name', () => {
    expect(genderOf('Samantha')).toBe('f');
    expect(genderOf('Google UK English Male')).toBe('m');
    expect(genderOf('Google UK English Female')).toBe('f');
    expect(genderOf('李牧')).toBe('m');
    expect(genderOf('Whatever')).toBeNull();
  });

  it('gives four seats four different voices of the right gender', () => {
    expect(assignVoices(MAC, ['m', 'f', 'm', 'f'], 'en')).toEqual(['Alex', 'Samantha', 'Fred', 'Karen']);
  });

  it('picks Mandarin voices first in Chinese and shares a voice only when it runs out', () => {
    expect(assignVoices(MAC, ['f', 'm', 'f', 'm'], 'zh')).toEqual(['Tingting', 'Li-mu', 'Meijia', 'Li-mu']);
  });

  it('lets robots take any free voice', () => {
    expect(assignVoices(MAC, ['m', null, null, null], 'zh')).toEqual(['Li-mu', 'Tingting', 'Meijia', 'Sinji']);
  });

  it('leaves the voice to the phone when it has none in the language', () => {
    expect(assignVoices([v('Thomas', 'fr-FR')], ['m', 'f'], 'zh')).toEqual([undefined, undefined]);
  });
});
