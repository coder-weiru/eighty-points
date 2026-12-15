import { describe, expect, it } from 'vitest';
import { invitePage } from '../src/invite.js';

describe('invite page', () => {
  it('links to the web app and lists who is seated, escaping names', () => {
    const html = invitePage('K7QXRM', { code: 'K7QXRM', status: 'lobby', names: ['Wei', '<b>x</b>', null, null], open: true });
    expect(html).toContain('href="/play/K7QXRM"');
    expect(html).toContain('K7Q XRM');
    expect(html).toContain('2 of 4 seats open.');
    expect(html).toContain('&lt;b&gt;x&lt;/b&gt;');
    expect(html).not.toContain('<b>x</b>');
    expect(html).not.toContain('Open in the app');
  });

  it('shows the app button only when an app link is configured', () => {
    const html = invitePage('K7QXRM', { code: 'K7QXRM', status: 'lobby', names: [null, null, null, null], open: true }, 'exp://u.expo.dev/abc');
    expect(html).toContain('href="exp://u.expo.dev/abc?code=K7QXRM"');
  });

  it('says when a table does not exist', () => {
    expect(invitePage('ZZZZZZ', null)).toContain('was not found');
  });
});
