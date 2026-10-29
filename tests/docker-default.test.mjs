import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

async function defaultStage() {
  const dockerfile = await readFile(new URL('../Dockerfile', import.meta.url), 'utf8');
  const stages = dockerfile.split(/^FROM\s+/im).slice(1);
  return stages.at(-1);
}

test('the default Docker image starts the web server', async () => {
  const stage = await defaultStage();
  assert.match(stage, /^CMD\s+\[\s*"node"\s*,\s*"server\.js"\s*\]/im);
});

test('the default web image binds the externally routed port on all interfaces', async () => {
  const stage = await defaultStage();
  assert.match(stage, /^ENV\s+.*\bPORT=3000\b/im);
  assert.match(stage, /^ENV\s+.*\bHOSTNAME=0\.0\.0\.0\b/im);
  assert.match(stage, /^EXPOSE\s+3000\b/im);
});
