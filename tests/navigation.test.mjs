import { test } from 'node:test';
import assert from 'node:assert/strict';
import { navigationLinks } from '../src/lib/navigation.mjs';

test('home navigation points to each application on the same origin', () => {
  for (const path of ['/cv', '/talk', '/mindmap', '/mgt6705']) {
    assert.ok(navigationLinks.some((link) => link.href === path), `missing ${path}`);
  }
});
