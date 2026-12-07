# Miftah — مفتاح

A desktop password generator that says how strong the password really is, in bits. Built with Electron, so it runs as its own window.

## What it does

- Pick the length (8 to 64) and which kinds of characters go in: small letters, capitals, digits, symbols.
- One character from every kind you ticked is guaranteed to appear, then the whole thing is shuffled, so the guarantee does not leave a pattern at the front.
- Ambiguous characters (I l 1 O 0 o) are left out unless you untick the box.
- Every password comes with an honest estimate: length × log2 of the pool size, in bits, plus a plain label: weak, fair, good, strong.
- One button copies the password to the clipboard.
- If you untick everything it says so instead of making something useless.

## Built with

Electron and plain JavaScript. The rules live in `lib/miftah.js` with no Electron in it, so they run under `node --test`, and the same file loads in the browser for the published preview. The random source is injectable, which is how the tests can be exact.

```
package.json              electron app, npm start, npm test
main.js                   the window, plus a SHOT hook that saves a picture of it
index.html                the interface, right to left
lib/miftah.js             the character pools, the generator, the strength measure
test/miftah.test.js       tests for the rules
```

## Running it

```
npm install
npm start
npm test
```

To save a picture of the window:

```
SHOT=/tmp/miftah.png npm start
```
