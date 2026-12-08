const { test } = require('node:test');
const assert = require('node:assert/strict');
const { passesOriginAndCsrf } = require('../dist/src/bootstrap');

test('native writes require CSRF header while browser origin, referer, and cookie restrictions remain intact', () => {
  const allowed = ['https://store.example.test'];

  // 1. Native mobile / stateless requests (no Origin, no Referer, no Cookie)
  assert.equal(passesOriginAndCsrf('POST', undefined, '1', allowed), true);
  assert.equal(passesOriginAndCsrf('PATCH', undefined, '1', allowed), true);
  assert.equal(passesOriginAndCsrf('DELETE', undefined, '1', allowed), true);
  assert.equal(passesOriginAndCsrf('GET', undefined, undefined, allowed), true);
  assert.equal(passesOriginAndCsrf('POST', undefined, undefined, allowed), false);

  // 2. Origin or Referer present -> strictly validated against allowedOrigins
  assert.equal(passesOriginAndCsrf('POST', 'https://store.example.test', '1', allowed), true);
  assert.equal(passesOriginAndCsrf('POST', 'https://evil.com', '1', allowed), false);
  assert.equal(passesOriginAndCsrf('GET', 'https://evil.com', undefined, allowed), false);
  assert.equal(passesOriginAndCsrf('POST', undefined, '1', allowed, 'https://store.example.test/checkout'), true);
  assert.equal(passesOriginAndCsrf('POST', undefined, '1', allowed, 'https://evil.com/phish'), false);
  assert.equal(passesOriginAndCsrf('POST', undefined, '1', allowed, 'not-a-valid-url'), false);
  assert.equal(passesOriginAndCsrf('POST', 'https://store.example.test', '1', allowed, 'https://evil.com/phish'), false);

  // 3. Cookie present without Origin or Referer -> blocked
  assert.equal(passesOriginAndCsrf('POST', undefined, '1', allowed, undefined, 'hl_refresh=abc'), false);
  assert.equal(passesOriginAndCsrf('GET', undefined, undefined, allowed, undefined, 'hl_refresh=abc'), false);
  assert.equal(passesOriginAndCsrf('POST', '', '1', allowed, '', 'hl_refresh=abc'), false);

  // 4. Cookie present with valid Origin or Referer -> allowed
  assert.equal(passesOriginAndCsrf('POST', 'https://store.example.test', '1', allowed, undefined, 'hl_refresh=abc'), true);
  assert.equal(passesOriginAndCsrf('POST', undefined, '1', allowed, 'https://store.example.test/cart', 'hl_refresh=abc'), true);
});
