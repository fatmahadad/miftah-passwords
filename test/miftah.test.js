'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { generate, poolFor, entropyBits, strengthFor, measure, CLASSES } = require('../lib/miftah');

// A small deterministic generator so the tests do not depend on luck.
function seeded(seed) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

const all = { length: 20, lower: true, upper: true, digits: true, symbols: true };

test('the password is as long as asked', () => {
  assert.strictEqual(generate(all, seeded(1)).length, 20);
  assert.strictEqual(generate({ ...all, length: 8 }, seeded(2)).length, 8);
});

test('nothing outside the chosen kinds shows up', () => {
  const digitsOnly = generate({ length: 12, digits: true, lower: false, upper: false, symbols: false }, seeded(3));
  assert.match(digitsOnly, /^[2-9]{12}$/);
});

test('every chosen kind gets at least one character', () => {
  for (let seed = 1; seed <= 20; seed += 1) {
    const password = generate(all, seeded(seed));
    assert.match(password, /[a-z]/);
    assert.match(password, /[A-Z]/);
    assert.match(password, /[2-9]/);
    assert.match(password, /[!@#$%^&*()\-_=+[\]{}?]/);
  }
});

test('ambiguous characters stay out unless asked for', () => {
  const safe = generate({ ...all, length: 40 }, seeded(4));
  assert.doesNotMatch(safe, /[Il1O0o]/);
  const loose = generate({ ...all, length: 200, avoidAmbiguous: false }, seeded(5));
  assert.ok(CLASSES.lower.includes('l'));
  assert.ok(loose.length === 200);
});

test('asking for nothing is refused', () => {
  assert.throws(() => generate({ length: 10, lower: false, upper: false, digits: false, symbols: false }), /نوع حروف/);
});

test('the length has a floor', () => {
  assert.strictEqual(generate({ ...all, length: 2 }, seeded(6)).length, 4);
});

test('the same seed gives the same password', () => {
  assert.strictEqual(generate(all, seeded(42)), generate(all, seeded(42)));
});

test('entropy is length times log2 of the pool', () => {
  assert.strictEqual(entropyBits(10, 32), 50);
  assert.ok(Math.abs(entropyBits(16, 26) - 75.21) < 0.01);
  assert.strictEqual(entropyBits(0, 26), 0);
});

test('strength bands follow the bits', () => {
  assert.strictEqual(strengthFor(30).level, 'weak');
  assert.strictEqual(strengthFor(50).level, 'fair');
  assert.strictEqual(strengthFor(70).level, 'good');
  assert.strictEqual(strengthFor(90).level, 'strong');
});

test('the pool is what the options ask for', () => {
  const pool = poolFor({ lower: true, upper: false, digits: true, symbols: false });
  assert.strictEqual(pool.enabled.length, 2);
  assert.ok(!/[A-Z]/.test(pool.all));
});

test('measuring a password reports bits and a label', () => {
  const result = measure('abcdefghijklmnop', { lower: true, upper: false, digits: false, symbols: false });
  assert.ok(result.bits > 0);
  assert.ok(['ضعيفة', 'مقبولة', 'كويسة', 'قوية'].includes(result.label));
});
