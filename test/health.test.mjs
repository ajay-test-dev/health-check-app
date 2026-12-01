import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getHealth } from '../lib/health.mjs';

test('status "ok" hona chahiye', () => {
  assert.equal(getHealth().status, 'ok');
});

test('timestamp valid ISO date hona chahiye', () => {
  const { timestamp } = getHealth();
  assert.ok(!Number.isNaN(Date.parse(timestamp)));
});

test('APP_VERSION set ho to wahi version dikhna chahiye', () => {
  process.env.APP_VERSION = '42';
  assert.equal(getHealth().version, '42');
  delete process.env.APP_VERSION;
});

test('APP_VERSION na ho to version "dev" hona chahiye', () => {
  delete process.env.APP_VERSION;
  assert.equal(getHealth().version, 'dev');
});
