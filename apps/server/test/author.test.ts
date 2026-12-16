import { describe, expect, it } from 'vitest';
import { isAuthor } from '../src/author.js';

describe('Author key', () => {
  it('accepts only the author key, and nothing when none is set', async () => {
    expect(await isAuthor({ AUTHOR_KEY: 'secret-key' }, 'secret-key')).toBe(true);
    expect(await isAuthor({ AUTHOR_KEY: 'secret-key' }, 'secret-kez')).toBe(false);
    expect(await isAuthor({ AUTHOR_KEY: 'secret-key' }, '')).toBe(false);
    expect(await isAuthor({ AUTHOR_KEY: 'secret-key' }, 42)).toBe(false);
    expect(await isAuthor({}, 'anything')).toBe(false);
    expect(await isAuthor({ AUTHOR_KEY: '' }, '')).toBe(false);
  });
});
