import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

test('browser tests depend on the verification job succeeding', async () => {
  const workflow = await readFile(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
  const e2e = workflow.match(/^  e2e:\s*\n(?:(?!^  [\w-]+:)[\s\S])*/m)?.[0];
  assert.ok(e2e, 'missing browser test job');
  assert.match(e2e, /^    needs:\s*(?:verify|\[\s*verify\s*\])\s*$/m);
  const condition = e2e.match(/^    if:[^\n]*(?:\n {6}\S[^\n]*)*/m)?.[0] ?? '';
  assert.doesNotMatch(condition, /\b(?:always|failure|cancelled)\s*\(/);
  assert.match(condition, /contains\(github\.event\.pull_request\.labels\.\*\.name,\s*['"]e2e['"]\)/);
});
