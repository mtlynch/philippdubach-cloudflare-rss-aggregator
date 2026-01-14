import assert from 'node:assert/strict';
import test from 'node:test';

import { isSponsored } from '../src/types.ts';

const assertTrue = (value: boolean) => assert.ok(value);
const assertFalse = (value: boolean) => assert.ok(!value);

const withRequiredFields = (item: { title: string; tags?: string[] }) => ({
  id: 'test',
  link: 'https://example.com',
  ...item,
});

test('isSponsored catches explicit sponsor labels', () => {
  assertTrue(isSponsored(withRequiredFields({ title: '[SPONSORED] WorkOS is great!' })));
  assertTrue(isSponsored(withRequiredFields({ title: '[SPONSOR] Try BetterHelp' })));
  assertTrue(isSponsored(withRequiredFields({ title: 'Try BetterHelp [SPONSOR]' })));
  assertTrue(isSponsored(withRequiredFields({ title: 'Try BetterHelp [SPONSORED]' })));
  assertTrue(isSponsored(withRequiredFields({ title: '(SPONSORED) WorkOS is great!' })));
  assertTrue(isSponsored(withRequiredFields({ title: '(SPONSOR) Try BetterHelp' })));
  assertTrue(isSponsored(withRequiredFields({ title: 'Try BetterHelp (SPONSOR)' })));
  assertTrue(isSponsored(withRequiredFields({ title: 'Try BetterHelp (SPONSORED)' })));
  assertTrue(isSponsored(withRequiredFields({ title: 'SPONSORED: WorkOS is great!' })));
  assertTrue(isSponsored(withRequiredFields({ title: 'SPONSOR: WorkOS is great!' })));
  assertTrue(isSponsored(withRequiredFields({ title: 'A regular post', tags: ['sponsored'] })));
  assertTrue(isSponsored(withRequiredFields({ title: 'A regular post', tags: ['SPONSOR'] })));
  assertTrue(isSponsored(withRequiredFields({ title: 'A regular post', tags: ['news', 'sponsor'] })));
});

test('isSponsored avoids false positives', () => {
  assertFalse(isSponsored(withRequiredFields({ title: 'I denounced candy and lost all my sponsors' })));
  assertFalse(isSponsored(withRequiredFields({ title: 'How I gained 200 Github Sponsors in a week' })));
  assertFalse(isSponsored(withRequiredFields({ title: "Why I'm sponsoring the PSF this year" })));
  assertFalse(isSponsored(withRequiredFields({ title: 'A deep conversation I had with my AA sponsor' })));
  assertFalse(isSponsored(withRequiredFields({ title: 'A regular post', tags: ['sponsorship'] })));
  assertFalse(isSponsored(withRequiredFields({ title: 'A regular post', tags: ['sponsors'] })));
});
