const { test } = require('node:test');
const assert = require('node:assert/strict');
const { newsletterWelcomeEmail, newsletterBlogEmail } = require('../dist/src/newsletter/newsletter-email-templates.js');

const base = { storeName: 'Home & Lifestyle', frontendUrl: 'https://shop.example.test', unsubscribeToken: 'subscriber-token' };

for (const [name, email] of [
  ['welcome', newsletterWelcomeEmail({ ...base, coupon: { code: 'WELCOME10', kind: 'PERCENTAGE', percentBasisPoints: 1000 } })],
  ['blog', newsletterBlogEmail({ ...base, blog: { title: 'A Warm Home', slug: 'a-warm-home', excerpt: 'A new story.' } })],
]) {
  test(`${name} newsletter email keeps links and uses the shared warm palette`, () => {
    assert.match(email.html, /background-color: #F4EFE6/);
    assert.match(email.html, /background-color: #FFFFFF; border: 1px solid #E5D6C4/);
    assert.match(email.html, /background-color: #8B5E3C; color: #FFFFFF/);
    assert.match(email.html, /background-color:#E5D6C4;border-top:1px solid #AAA093/);
    assert.match(email.html, /https:\/\/shop\.example\.test\/newsletter\/unsubscribe\?token=subscriber-token/);
    assert.doesNotMatch(email.html, /#(?:354b3d|fff8ef|f4dcc5|d7e5d1|1f3a2e|2d5241)/i);
  });
}
