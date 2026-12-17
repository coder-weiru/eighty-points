import { describe, expect, it } from 'vitest';
import { playLine, QUICK_LINES } from '../src/lib/announce';
import { translate } from '../src/lib/i18n';
import { QUICK_LINE_COUNT } from '@eighty-points/protocol';

const id = (n: string) => `${n}-0`;
const id1 = (n: string) => `${n}-1`;

describe('Spoken plays', () => {
  it('names singles, pairs, tractors, throws and cut-ins', () => {
    expect(playLine([id('HK')], [id('HK')], 2, 'S', 'en')).toBe('King of hearts!');
    expect(playLine([id('HK')], [id('HK')], 2, 'S', 'zh')).toBe('红桃K！');
    expect(playLine([id('C9'), id1('C9')], [id('C9'), id1('C9')], 2, 'S', 'en')).toBe('Pair of 9s!');
    expect(playLine([id('DA'), id1('DA')], [id('DA'), id1('DA')], 2, 'S', 'zh')).toBe('一对方块A！');
    expect(playLine([id('C9'), id1('C9'), id('C10'), id1('C10')], [id('C9'), id1('C9'), id('C10'), id1('C10')], 2, 'S', 'en')).toBe('Tractor!');
    expect(playLine([id('S3')], [id('HK')], 2, 'S', 'en')).toBe('Cut in!');
    expect(playLine([id('SA'), id('SK'), id1('SK')], [id('SA'), id('SK'), id1('SK')], 2, 'H', 'en')).toBe('Throw!');
  });

  it('has a Chinese line for every ready-made line, and the server knows how many there are', () => {
    expect(QUICK_LINES.length).toBe(QUICK_LINE_COUNT);
    for (const line of QUICK_LINES) expect(translate('zh', line)).not.toBe(line);
  });
});
