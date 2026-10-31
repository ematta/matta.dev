import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const workflow = await readFile(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');

test('browser job is gated by the e2e PR label or a merge into main', () => {
  assert.match(workflow, /types: \[[^\]]*labeled[^\]]*closed[^\]]*\]/);
  const job = workflow.match(/^  e2e:\n([\s\S]*)/m)?.[1];
  assert.ok(job, 'missing browser job');
  const condition = job.match(/^    if: >-\n((?:      .+\n)+)/m)?.[1];
  assert.ok(condition, 'missing browser job condition');
  assert.match(condition, /github\.event_name == 'pull_request'/);
  assert.match(condition, /github\.event\.action != 'closed'/);
  assert.match(condition, /contains\(github\.event\.pull_request\.labels\.\*\.name, 'e2e'\)/);
  assert.match(condition, /github\.event\.action == 'closed'/);
  assert.match(condition, /github\.event\.pull_request\.merged == true/);
  assert.match(condition, /github\.event\.pull_request\.base\.ref == 'main'/);
});
