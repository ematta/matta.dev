import { test } from 'node:test';
import assert from 'node:assert/strict';
import { navigationLinks } from '../src/lib/navigation.mjs';

test('home navigation lists the current applications on the same origin', () => {
  assert.deepEqual(navigationLinks, [
    { label: 'CV', href: '/cv' },
    { label: 'Talk', href: '/talk' },
    { label: 'Mindmap', href: '/mindmap' },
    { label: 'Summarizer', href: '/summarizer' },
  ]);
});
