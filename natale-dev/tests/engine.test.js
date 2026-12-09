const test = require('node:test'); const assert = require('node:assert');
const S = require('../../natale/pixel/sprites.js');
const E = require('../../natale/pixel/engine.js');

test('ogni carattere degli sprite è nella palette', () => {
  for (const [name, rows] of Object.entries(S)) {
    if (!Array.isArray(rows)) continue;
    for (const r of rows) for (const ch of r) if (ch !== '.') assert.ok(S.PAL[ch], name + ': ' + ch);
  }
});

test('fitScene a scala intera e scena estesa', () => {
  assert.deepStrictEqual(E.fitScene(360, 640), {scale: 4, cols: 90, rows: 160, ox: 0, oy: 0});
  assert.deepStrictEqual(E.fitScene(390, 844), {scale: 4, cols: 97, rows: 211, ox: 3, oy: 25});
  assert.deepStrictEqual(E.fitScene(320, 568), {scale: 3, cols: 106, rows: 189, ox: 8, oy: 14});
  assert.deepStrictEqual(E.fitScene(844, 390), {scale: 2, cols: 422, rows: 195, ox: 166, oy: 17});
  assert.deepStrictEqual(E.fitScene(1440, 900), {scale: 5, cols: 288, rows: 180, ox: 99, oy: 10});
});

test('progressStops', () => {
  assert.deepStrictEqual(E.progressStops(3, 72, 16), [0, 28, 56]);
  assert.deepStrictEqual(E.progressStops(1, 72, 16), [0]);
});

test('drawSprite salta i trasparenti, rispetta flip e dy', () => {
  const calls = []; const ctx = {set fillStyle(v) { this.c = v; }, fillRect(x, y) { calls.push([x, y, this.c]); }};
  E.drawSprite(ctx, ['o.', '.o'], 10, 20, {pal: {o: '#000000'}, flip: true, dy: (c, r) => r});
  assert.deepStrictEqual(calls, [[11, 20, '#000000'], [10, 22, '#000000']]);
});

test('i mini T-rex hanno tutti la stessa misura e il regalo è 9x9', () => {
  const dims = a => [a[0].length, a.length];
  const base = dims(S.MINI_TREX_WALK1);
  for (const n of ['MINI_TREX_WALK1', 'MINI_TREX_WALK2', 'MINI_TREX_HOP', 'MINI_TREX_CHEER', 'MINI_TREX_SAD']) {
    assert.ok(S[n].every(r => r.length === base[0]), n + ': righe di larghezza diversa');
    assert.deepStrictEqual(dims(S[n]), base, n);
  }
  assert.ok(S.GIFT.every(r => r.length === 9));
  assert.deepStrictEqual(dims(S.GIFT), [9, 9]);
});
