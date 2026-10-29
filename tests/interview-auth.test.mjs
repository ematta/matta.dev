import { test } from 'node:test';
import assert from 'node:assert/strict';
import { authorizeInterview } from '../src/lib/interview-auth.mjs';

const credentials = { username: 'reviewer', password: 'secret' };
const basic = (value) => `Basic ${Buffer.from(value).toString('base64')}`;

test('interview access requires the configured credentials', () => {
  assert.equal(authorizeInterview(null, credentials), false);
  assert.equal(authorizeInterview(basic('reviewer:wrong'), credentials), false);
  assert.equal(authorizeInterview(basic('reviewer:secret'), credentials), true);
});

test('invalid or missing authorization fails closed', () => {
  assert.equal(authorizeInterview('Basic !!!', credentials), false);
  assert.equal(authorizeInterview('Bearer token', credentials), false);
  assert.equal(authorizeInterview(basic('reviewer:secret'), { username: '', password: '' }), false);
});
