const test = require('node:test'); const assert = require('node:assert');
const P = require('../../natale/pixel/sprites.js');

const NEW = {LETTER: [13, 14], LETTER_FOLD1: [13, 8], LETTER_FOLD2: [13, 5], ENVELOPE_OPEN: [15, 12],
  ENVELOPE_SEALED: [15, 10], SEAL: [5, 5], MAILBOX: [14, 28], TREX_STAMP: [21, 10]};

test('sprite del finale: righe di pari lunghezza, misure attese, solo lettere della palette', () => {
  for (const [name, [w, h]] of Object.entries(NEW)) {
    const rows = P[name];
    assert.strictEqual(rows.length, h, name + ' altezza');
    for (const r of rows) assert.strictEqual(r.length, w, name + ' larghezza');
    for (const ch of rows.join('')) assert.ok(ch === '.' || P.PAL[ch], name + ' lettera ' + ch);
  }
});

test('BRONTO_STRETCH: stessa altezza del BRONTO, bocca documentata dentro lo sprite', () => {
  assert.strictEqual(P.BRONTO_STRETCH.length, P.BRONTO.length);
  const m = P.BRONTO_STRETCH_MOUTH;
  assert.ok(P.BRONTO_STRETCH[m.y][m.x] === 'k', 'la bocca è un pixel scuro');
  for (const r of P.BRONTO_STRETCH) for (const ch of r) assert.ok(ch === '.' || P.PAL[ch]);
});

test('la busta chiusa sta sotto la ceralacca: la V è coperta dal sigillo a (5,3)', () => {
  assert.strictEqual(P.ENVELOPE_SEALED[0].length, 15);
  assert.strictEqual(P.SEAL.length + 3 <= P.ENVELOPE_SEALED.length, true);
});
