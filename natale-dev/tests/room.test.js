const test = require('node:test'); const assert = require('node:assert');
const E = require('../../natale/pixel/engine.js');
const R = require('../../natale/pixel/room.js');

// ctx finto: segna le celle intere coperte da fillRect dentro la griglia cols×rows
function paint(fn, cols, rows) {
  const cells = new Uint8Array(cols * rows);
  const ctx = {
    fillStyle: '#000',
    fillRect(x, y, w, h) {
      for (let j = Math.max(0, y); j < Math.min(rows, y + h); j++)
        for (let i = Math.max(0, x); i < Math.min(cols, x + w); i++) cells[j * cols + i] = 1;
    }
  };
  fn(ctx);
  let uncovered = 0;
  for (const c of cells) if (!c) uncovered++;
  return {uncovered};
}

test('la stanza copre tutta la vista, anche estesa', () => {
  for (const v of [E.fitScene(360, 640), E.fitScene(390, 844), E.fitScene(844, 390)]) {
    const grid = paint(ctx => R.draw(ctx, 0, v), v.cols, v.rows);
    assert.strictEqual(grid.uncovered, 0, JSON.stringify(v));
  }
});

test('il fuoco resta al centro della composizione', () => {
  assert.deepStrictEqual(R.FIRE, {x: 45, y: 113});
  assert.deepStrictEqual(R.SPOTS, {trex: {x: -3, y: 97}, bronto: {x: 55, y: 98}, mailbox: {x: 70, y: 96}});
});
