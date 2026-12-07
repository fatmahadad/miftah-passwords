'use strict';

// The rules for making a password: which characters are allowed, one from each
// kind you asked for, and an honest estimate of how hard it is to guess.

const CLASSES = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}?',
};

const AMBIGUOUS = 'Il1O0o';

function poolFor(options) {
  const enabled = Object.keys(CLASSES).filter((name) => options[name] !== false);
  if (enabled.length === 0) {
    throw new Error('لازم تختار نوع حروف واحد على الأقل.');
  }
  const parts = enabled.map((name) => {
    const chars = CLASSES[name];
    if (options.avoidAmbiguous === false) return chars;
    return chars
      .split('')
      .filter((char) => !AMBIGUOUS.includes(char))
      .join('');
  });
  return { enabled: parts, all: parts.join('') };
}

function pick(source, rng) {
  return source[Math.floor(rng() * source.length)];
}

// options: { length, lower, upper, digits, symbols, avoidAmbiguous }
// rng is injectable so the tests can be exact.
function generate(options, rng) {
  const random = rng || Math.random;
  const length = Math.max(4, Math.floor(Number(options.length) || 16));
  const { enabled, all } = poolFor(options);
  const chars = [];

  // One character from every kind that was asked for, so the password always
  // uses what the person ticked.
  for (const source of enabled) chars.push(pick(source, random));
  while (chars.length < length) chars.push(pick(all, random));
  const trimmed = chars.slice(0, length);

  // Shuffle so the guaranteed characters are not stuck at the front.
  for (let i = trimmed.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const swap = trimmed[i];
    trimmed[i] = trimmed[j];
    trimmed[j] = swap;
  }
  return trimmed.join('');
}

function entropyBits(length, poolSize) {
  if (!length || !poolSize) return 0;
  return Number((length * Math.log2(poolSize)).toFixed(2));
}

function strengthFor(bits) {
  if (bits < 40) return { level: 'weak', label: 'ضعيفة' };
  if (bits < 60) return { level: 'fair', label: 'مقبولة' };
  if (bits < 80) return { level: 'good', label: 'كويسة' };
  return { level: 'strong', label: 'قوية' };
}

function measure(password, options) {
  const { all } = poolFor(options || {});
  const bits = entropyBits(String(password || '').length, all.length);
  return { bits, ...strengthFor(bits) };
}

const api = { CLASSES, AMBIGUOUS, poolFor, generate, entropyBits, strengthFor, measure };

// Works both ways: require() from the Electron renderer and node tests, or a
// plain <script> tag on the published preview page.
if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (typeof window !== 'undefined') window.miftah = api;
