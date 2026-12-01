const test = require('node:test'); const assert = require('node:assert');
const F = require('../../natale/pixel/finale-flow.js');
const mk = () => F.create({sealMs: 100, postMs: 50, reopenMs: 30});

test('esito rapido: si aspetta la fine della ceralacca', () => {
  const f = mk(); f.start(0); f.resolve('ok', 10);
  assert.strictEqual(f.phase(99), 'sealing');
  assert.strictEqual(f.phase(120), 'posting');
  assert.strictEqual(f.phase(151), 'done');
});
test('esito lento: attesa, poi imbucata', () => {
  const f = mk(); f.start(0);
  assert.strictEqual(f.phase(500), 'waiting');
  f.resolve('caveat', 500);
  assert.strictEqual(f.phase(549), 'posting');
  assert.strictEqual(f.phase(551), 'done');
});
test('invio fallito: la busta si riapre', () => {
  const f = mk(); f.start(0); f.resolve('fail', 200);
  assert.strictEqual(f.phase(210), 'reopening');
  assert.strictEqual(f.phase(231), 'closed');
});
test('doppio start ignorato, skip senza esito accorcia la ceralacca e va a done all\'esito', () => {
  const f = mk(); f.start(0); f.start(80); f.skip(20);
  assert.strictEqual(f.phase(21), 'waiting');
  f.resolve('ok', 30); assert.strictEqual(f.phase(30), 'done');
});
test('skip con esito ok già noto: dritto a done', () => {
  const f = mk(); f.start(0); f.resolve('ok', 10); f.skip(20);
  assert.strictEqual(f.phase(20), 'done');
});
test('skip con esito fail: la busta si riapre comunque', () => {
  const f = mk(); f.start(0); f.resolve('fail', 10); f.skip(20);
  assert.strictEqual(f.phase(20), 'reopening');
});
