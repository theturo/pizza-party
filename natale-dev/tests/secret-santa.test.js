const test = require('node:test'); const assert = require('node:assert');
const fs = require('node:fs'); const path = require('node:path');
const root = path.join(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

test('nessuna traccia del Secret Santa in pagina e logica', () => {
  for (const f of ['natale/index.html', 'natale/app.js']) {
    assert.doesNotMatch(read(f), /secret|ss-step|ss_plus1|ss-plus1/i, f);
  }
});

test('lo script del foglio ha colonne e campi senza Secret Santa', () => {
  const gs = read('natale-dev/apps-script.gs');
  const arr = name => JSON.parse(gs.match(new RegExp('const ' + name + ' = (\\[[\\s\\S]*?\\]);'))[1].replace(/'/g, '"'));
  assert.deepStrictEqual(arr('HEADERS'), ['Ricevuta il', 'Email', 'Nome', 'Conferma', 'Partecipazione', 'Nome +1',
    'Contributo', 'Dettaglio', 'Quota', 'Pagamento', 'Compilata il']);
  assert.deepStrictEqual(arr('FIELDS'), ['email', 'nome', 'conferma', 'partecipazione', 'plus1nome',
    'contributo', 'dettaglio', 'quota', 'metodoPagamento', 'timestamp']);
});
