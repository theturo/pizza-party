# Cena di Natale — piano di lavoro per la grafica in pixel art

> **Per chi esegue (agenti):** SOTTO-SKILL OBBLIGATORIA: usare superpowers:subagent-driven-development (consigliata) oppure superpowers:executing-plans per eseguire il piano un compito alla volta. I passi usano le caselle (`- [ ]`) per tenere traccia dell'avanzamento.

**Obiettivo:** rifare `natale/` con intro in pixel art (T-rex e brontosauro davanti al camino), modulo sobrio con mini T-rex come avanzamento e finale con busta, ceralacca e cassetta delle lettere; togliere il Secret Santa.

**Architettura:** pagina statica come oggi. La grafica vive in piccoli file JS "a doppio uso": nel browser espongono un oggetto globale, in Node `module.exports`, così la parte pura (sprite, misure, avanzamento, macchina a stati del finale) si prova con `node --test`. `scene.js` orchestra canvas e animazioni ed è l'unico punto di contatto con `app.js`, tramite l'oggetto `Scene`.

**Tecnologie:** HTML, CSS, JavaScript senza framework né build; `<canvas>` 2D con `image-rendering: pixelated`; test con il test runner integrato di Node (v24 presente sulla macchina); verifica visiva nel pannello browser a misura di telefono.

**Design:** `natale-dev/2026-11-24-design-pixel-art.md` (va letto insieme a questo piano).

## Vincoli globali

- Branch di lavoro: `ccr-4863b10f-8yd2e3` della repo `pizza-party`. Nessuna pull request senza richiesta di Arturo.
- CSP invariata: `default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src https://script.google.com https://script.googleusercontent.com; base-uri 'none'; form-action 'none'`. Niente stili o script inline, niente CDN.
- `<meta name="robots" content="noindex">` resta.
- Scena di riferimento: **90×160 pixel logici**, ingrandita a **scala intera**; una sola grandezza di pixel per scena; la scena si estende (parete/pavimento) invece di bande vuote.
- Contorno sprite `#2a1418`; palette del design §5.2, copiata tale e quale.
- Sprite dei dinosauri: copiati dalla bozza approvata `../.superpowers/brainstorm/1247-1795545262/content/intro-due-dinosauri.html` (cartella del progetto, fuori dalla repo).
- Foglio del modulo: scala pixel sua (2× o 3×), unica su tutto il foglio.
- Pulsanti e campi alti almeno 44 px. Font pixel solo per titoli, etichette dei passi e pulsanti; font di sistema per il resto.
- "Riduci movimento": nessuna animazione, solo stati finali. Animazioni ferme con la pagina non visibile.
- Testi: quelli attuali restano (provvisori); i testi nuovi indicati qui sono provvisori anch'essi.
- Il Secret Santa sparisce ovunque (pagina, logica, script del foglio, documentazione).
- Ogni compito finisce con un commit sul branch di lavoro (messaggio in italiano, con la riga `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`).

## Punti da sorvegliare in revisione

1. **Ritorno da PayPal/Satispay** (la pagina si ricarica a metà compilazione): niente intro, si riparte dal passo salvato con le risposte → test nel Compito 4.
2. **Invio fallito durante il finale**: la busta si riapre, il modulo torna con le risposte intatte, messaggio d'errore visibile, "Invia" di nuovo usabile → test nel Compito 6.
3. **Schermi piccoli o bassi** (320×568, telefono in orizzontale): camino, dinosauri e pulsante interi, nessuno scorrimento orizzontale → test nei Compiti 2 e 7.
4. **"Riduci movimento" attivo**: intro ferma con pulsante subito usabile, finale immediato → test nel Compito 7.
5. **Doppio tocco** su "Iscriviti" o "Invia": una sola transizione, un solo invio → test nei Compiti 4 e 6.

---

## Struttura dei file

| File | Responsabilità |
|---|---|
| `natale/pixel/sprites.js` (nuovo) | Dati: palette `PAL` e mappe dei personaggi e oggetti (`TREX`, `TREX_ARM_WAVE1`, `TREX_ARM_WAVE2`, `TREX_ARM_POINT`, `BRONTO`, `MINI_TREX_*`, `ENVELOPE_*`, `SEAL`, `MAILBOX`). Globale `PixelSprites`. |
| `natale/pixel/engine.js` (nuovo) | Funzioni pure: `fitScene`, `drawSprite`, `progressStops`. Globale `PixelEngine`. |
| `natale/pixel/room.js` (nuovo) | Disegna la stanza su una vista estesa. Globale `PixelRoom`. |
| `natale/pixel/finale-flow.js` (nuovo) | Macchina a stati del finale legata all'invio. Globale `FinaleFlow`. |
| `natale/scene.js` (riscritto) | Intro, transizione, mini T-rex, reazioni, finale; espone `Scene`. |
| `natale/styles.css` (riscritto) | Impaginazione telefono prima, poi PC. |
| `natale/fonts/` (nuovo) | Font pixel + file di licenza. |
| `natale/index.html` (modificato) | Nuova intro e finale, `<form>` invariato tranne il Secret Santa. |
| `natale/app.js` (modificato) | Secret Santa tolto, agganci nuovi a `Scene`. |
| `natale-dev/apps-script.gs`, `HANDOFF.md`, `SETUP.md` (modificati) | Secret Santa tolto. |
| `natale-dev/tests/*.test.js` (nuovi) | Test Node. Esecuzione: `node --test natale-dev/tests/*.test.js` dalla radice della repo. |

Schema dei file "a doppio uso":

```js
(function (root) {
  const api = { /* ... */ };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NomeGlobale = api;
})(this);
```

---

### Task 1 (Compito 1): togliere il Secret Santa

**File:**
- Modificare: `natale/index.html` (sezione `#ss-step`), `natale/app.js`, `natale-dev/apps-script.gs`, `natale-dev/HANDOFF.md`, `natale-dev/SETUP.md`
- Test: `natale-dev/tests/secret-santa.test.js`

**Interfacce:**
- Produce: payload di `buildPayload()` con le sole chiavi `email, nome, conferma, partecipazione, plus1nome, contributo, dettaglio, quota, metodoPagamento, timestamp`.

- [ ] **Passo 1: scrivere il test che fallisce**

```js
// natale-dev/tests/secret-santa.test.js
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
```

- [ ] **Passo 2: eseguire e verificare che fallisca**

Comando: `node --test natale-dev/tests/secret-santa.test.js`
Atteso: FAIL su entrambi i test.

- [ ] **Passo 3: togliere il Secret Santa**

In `index.html` eliminare la `<section class="step" id="ss-step">`. In `app.js`: le due righe `ss-*` di `updateConditionals()`, `'secret_santa'` da `RADIO_FIELDS`, `ss_plus1` da `saveProgress()`/`restoreProgress()`, il blocco di sincronizzazione `plus1nome`↔`ss_plus1nome`, `validateSecretSanta()` e i suoi tre usi (click su Avanti, `change`, `submit`), le chiavi `secretSanta`/`secretSantaPlus1` di `buildPayload()`, la frase sul Secret Santa in `showResult()`. Portare `data.v` di `saveProgress()` a `3` e ignorare in `restoreProgress()` i dati con `v !== 3` (i vecchi indici dei passi non valgono più). In `apps-script.gs` aggiornare `HEADERS` e `FIELDS` come nel test (se `HEADERS` è spezzato su più righe, tenerlo come singolo array letterale). In `HANDOFF.md` e `SETUP.md` togliere i riferimenti e annotare che il Secret Santa è gestito altrove.

- [ ] **Passo 4: eseguire i test**

Comando: `node --test natale-dev/tests/*.test.js`
Atteso: PASS.

- [ ] **Passo 5: verifica nel browser**

Dalla radice della repo: `python3 -m http.server 8765` (in background), poi aprire `http://localhost:8765/natale/` nel pannello browser. Atteso: tre passi per chi risponde Sì, uno per chi risponde No, console senza errori.

- [ ] **Passo 6: commit**

```bash
git add natale/index.html natale/app.js natale-dev/apps-script.gs natale-dev/HANDOFF.md natale-dev/SETUP.md natale-dev/tests/secret-santa.test.js natale-dev/2026-11-24-design-pixel-art.md natale-dev/2026-11-24-piano-pixel-art.md
git commit -m "Cena di Natale: via il Secret Santa, design e piano della grafica pixel art"
```

---

### Task 2 (Compito 2): sprite e motore pixel

**File:**
- Creare: `natale/pixel/sprites.js`, `natale/pixel/engine.js`
- Test: `natale-dev/tests/engine.test.js`

**Interfacce:**
- Produce:
  - `PixelSprites.PAL: {[ch: string]: string}` (colori `#rrggbb`), `PixelSprites.TREX`, `TREX_ARM_WAVE1`, `TREX_ARM_WAVE2`, `TREX_ARM_POINT`, `BRONTO`: `string[]` (righe; `.` = trasparente). Ancoraggi del braccio: saluto a `(+28, +17)`, indicare a `(+28, +21)` rispetto all'angolo del T-rex. Respiro: righe `< 31` del T-rex salgono di 1. Brontosauro: righe `< 13` annuiscono (+1), coda (colonne `>= 31`, righe `>= 27`) sale di 1.
  - `PixelEngine.fitScene(viewW: number, viewH: number, baseW = 90, baseH = 160) → {scale, cols, rows, ox, oy}`: `scale = max(1, min(floor(viewW/baseW), floor(viewH/baseH)))`, `cols = floor(viewW/scale)`, `rows = floor(viewH/scale)`, `ox = floor((cols-baseW)/2)`, `oy = floor((rows-baseH)/2)`.
  - `PixelEngine.drawSprite(ctx, rows: string[], x: number, y: number, opts?: {pal?, flip?: boolean, dy?: (col, row) => number}) → void` (un `fillRect` 1×1 per pixel pieno).
  - `PixelEngine.progressStops(total: number, trackCols: number, dinoCols: number) → number[]`: posizioni equidistanti da `0` a `trackCols - dinoCols`, arrotondate per difetto; `total === 1 → [0]`.

- [ ] **Passo 1: scrivere il test che fallisce**

```js
// natale-dev/tests/engine.test.js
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
```

- [ ] **Passo 2: eseguire e verificare che fallisca**

Comando: `node --test natale-dev/tests/engine.test.js`
Atteso: FAIL (moduli inesistenti).

- [ ] **Passo 3: creare `sprites.js`** copiando `PAL`, `TREX`, `BRONTO`, `ARM_UP1`→`TREX_ARM_WAVE1`, `ARM_UP2`→`TREX_ARM_WAVE2`, `ARM_PT`→`TREX_ARM_POINT` dalla bozza approvata, senza modificarli.

- [ ] **Passo 4: creare `engine.js`** con le tre funzioni dell'Interfaccia (con `flip` la colonna è `x + (larghezza della riga più lunga - 1 - col)`).

- [ ] **Passo 5: eseguire i test** — `node --test natale-dev/tests/*.test.js` → PASS.

- [ ] **Passo 6: commit** — `git add natale/pixel natale-dev/tests/engine.test.js && git commit -m "Cena di Natale: sprite dei dinosauri e motore pixel"`

---

### Task 3 (Compito 3): la stanza

**File:**
- Creare: `natale/pixel/room.js`
- Test: `natale-dev/tests/room.test.js`

**Interfacce:**
- Consuma: `PixelEngine.fitScene` (il risultato `view`).
- Produce: `PixelRoom.draw(ctx, t: number, view: {cols, rows, ox, oy}, opts?: {dim?: number}) → void`; `PixelRoom.FIRE: {x, y}` (centro del fuoco in coordinate di composizione 90×160: `{x: 45, y: 113}`); `PixelRoom.SPOTS: {trex: {x: -3, y: 97}, bronto: {x: 55, y: 98}, mailbox: {x: 70, y: 96}}` (posizioni di composizione, a cui `scene.js` somma `ox, oy`).

- [ ] **Passo 1: test che fallisce** — con un ctx finto che segna i pixel coperti da `fillRect` su una griglia `cols×rows`:

```js
test('la stanza copre tutta la vista, anche estesa', () => {
  for (const v of [E.fitScene(360, 640), E.fitScene(390, 844), E.fitScene(844, 390)]) {
    const grid = paint(ctx => R.draw(ctx, 0, v), v.cols, v.rows);
    assert.strictEqual(grid.uncovered, 0, JSON.stringify(v));
  }
});
test('il fuoco resta al centro della composizione', () => {
  assert.deepStrictEqual(R.FIRE, {x: 45, y: 113});
});
```

(`paint(fn, cols, rows)` è un piccolo aiuto nel file di test: ctx con `fillStyle` e `fillRect(x,y,w,h)` che marca le celle, ritorna `{uncovered}`.)

- [ ] **Passo 2:** `node --test natale-dev/tests/room.test.js` → FAIL.

- [ ] **Passo 3: implementare `room.js`** partendo dalla funzione `room()` della bozza approvata (coordinate di composizione 90×160 + `ox, oy`), rifinendo nello stile del design §5.2 (toni netti, niente retinatura). Parete, carta da parati e festone riempiono tutta la larghezza `cols` e l'altezza sopra il camino; pavimento e tappeto tutta la parte sotto. Con `opts.dim` (0–1) sovrapporre un velo scuro `rgba(26,8,14,dim)` per lo sfondo del modulo.

- [ ] **Passo 4:** `node --test natale-dev/tests/*.test.js` → PASS.

- [ ] **Passo 5: commit** — `git commit -m "Cena di Natale: la stanza in pixel art"` (con `git add` dei due file).

---

### Task 4 (Compito 4): intro e transizione

**File:**
- Modificare: `natale/index.html` (sostituire `<header class="room">` e `<div class="intro">` con l'intro nuova), `natale/styles.css` (riscritto: base, intro, transizione), `natale/scene.js` (riscritto: intro), `natale/app.js` (avvio)
- Creare: `natale/fonts/` + licenza

**Interfacce:**
- Consuma: `PixelSprites`, `PixelEngine`, `PixelRoom`.
- Produce: `Scene.reduced: boolean`; `Scene.startIntro(opts: {resume: boolean, onEnter: () => void}) → void` — con `resume` mostra subito il modulo senza intro; altrimenti intro con pulsante `#introEnter` ("Iscriviti"); al primo tocco (i successivi ignorati) transizione < 1 s, poi `onEnter()` e focus sul titolo del passo attivo.

Markup dell'intro (dentro `<body>`, prima della pagina del modulo):

```html
<section class="intro" id="intro">
  <canvas id="sceneCanvas" aria-hidden="true"></canvas>
  <div class="intro-head"><h1>Cena di Natale</h1><p data-cfg="weekdayDate">Sabato 19 dicembre 2026</p><p>dalle 20:00</p></div>
  <button type="button" class="btn-pixel" id="introEnter">Iscriviti</button>
</section>
```

- [ ] **Passo 1: font.** Chiedere ad Arturo il permesso di scaricare **Pixelify Sans** (OFL) dal repository ufficiale `github.com/google/fonts` (cartella `ofl/pixelifysans`, file `.ttf` + `OFL.txt`); convertirlo/usarlo come `natale/fonts/pixelify-sans.ttf` con `natale/fonts/OFL-PixelifySans.txt`, `@font-face` in `styles.css`. Senza permesso: `font-family: ui-monospace, Menlo, monospace` in grassetto per titoli e pulsanti, e annotarlo.

- [ ] **Passo 2: `scene.js`** — canvas `#sceneCanvas` dimensionato con `fitScene(innerWidth, innerHeight)` (attributi `width=cols`, `height=rows`, CSS `width = cols*scale px`, centrato), ricalcolato su `resize`; ciclo `requestAnimationFrame` a ~12 fotogrammi al secondo fermato su `visibilitychange` quando `document.hidden`; stanza + T-rex (saluta 3 s con alternanza dei bracci ogni 200 ms, poi indica 1,6 s) + brontosauro (annuisce ogni 350 ms, scodinzola ogni 260 ms), come nella bozza. Transizione: dinosauri che escono ai lati (T-rex a sinistra, brontosauro a destra), velo scuro e `filter: blur(2px)` sul canvas, foglio del modulo che sale dal basso (CSS `transform`), totale ≤ 800 ms; poi lo stesso canvas resta come sfondo con `PixelRoom.draw(..., {dim: .45})` senza dinosauri.

- [ ] **Passo 3: `app.js`** — in fondo, al posto dell'avvio attuale: `restoreProgress()` restituisce `true` se ha ripristinato dati validi; poi `Scene.startIntro({resume: restored, onEnter: refreshFlow})`.

- [ ] **Passo 4: verifica nel browser (telefono 375×812, poi 320×568).** Atteso: intro con camino, due dinosauri animati, titolo e "Iscriviti" interi e senza scorrimento orizzontale; doppio tocco rapido su "Iscriviti" → una sola transizione; dopo il tocco il modulo è utilizzabile e il focus è sul titolo del passo. Poi compilare il primo passo, ricaricare la pagina → nessuna intro, si riparte dalle risposte salvate (punto di revisione 1).

- [ ] **Passo 5: commit** — `git commit -m "Cena di Natale: intro in pixel art con T-rex e brontosauro"`.

---

### Task 5 (Compito 5): modulo sobrio, mini T-rex e reazioni

**File:**
- Modificare: `natale/index.html` (intestazione del foglio: sostituire `#progress` con `<canvas id="progressCanvas" aria-hidden="true">`; tenere `#progressLabel`), `natale/styles.css` (foglio), `natale/scene.js`, `natale/app.js` (`renderProgress()`, `change` su `conferma`)
- Modificare: `natale/pixel/sprites.js` (aggiungere `MINI_TREX_WALK1`, `MINI_TREX_WALK2`, `MINI_TREX_HOP`, `MINI_TREX_CHEER`, `MINI_TREX_SAD`, alti circa 16 righe, stessa palette; `GIFT` 9×9)
- Test: `natale-dev/tests/engine.test.js` (lo sprite test già copre i nuovi sprite)

**Interfacce:**
- Consuma: `PixelEngine.progressStops`.
- Produce: `Scene.progress(index: number, total: number, direction: 1 | -1 | 0) → void` (il mini T-rex cammina fino a `progressStops(total, trackCols, 16)[index]`, girato a sinistra se `direction === -1`, saltello all'arrivo; regalo `GIFT` in fondo alla pista); `Scene.react(answer: 'si' | 'forse' | 'no') → void` (`si`: esulta 1 s; `no`: testa bassa 1 s; `forse`: niente).

- [ ] **Passo 1:** aggiungere gli sprite del mini T-rex disegnati pixel per pixel (stesso personaggio: cappello, maglione rosso con fascia, occhi chiusi sorridenti) ed eseguire `node --test natale-dev/tests/*.test.js` → PASS.

- [ ] **Passo 2: `scene.js`** — canvas della pista largo quanto il foglio diviso per la scala del foglio (2× sotto i 600 px di larghezza, 3× sopra), alto 20 righe; implementare `progress` e `react` dell'Interfaccia; con `Scene.reduced` disegnare direttamente la posa finale.

- [ ] **Passo 3: `app.js`** — in `renderProgress()` togliere la costruzione delle candele e chiamare `Scene.progress(cur, vis.length, lastDirection)` (`lastDirection` impostato da `goTo()`, `0` al primo disegno); nel `change` del form, se `e.target.name === 'conferma'`, chiamare `Scene.react(e.target.value)`.

- [ ] **Passo 4: `styles.css` del foglio** — foglio color carta su sfondo scena, colonna centrale (max 460 px), campi e pulsanti ≥ 44 px, font pixel per `h2`, `.slate`, pulsanti; font di sistema per il resto; i passi scorrono di lato con `Scene.stepSwap` (avanti verso sinistra, indietro verso destra, ~300 ms).

- [ ] **Passo 5: verifica nel browser (375×812).** Atteso: Avanti → il mini T-rex cammina alla tappa successiva e saltella; Indietro → si gira e torna; Sì → esulta, No → testa bassa e la pista ha una sola tappa; "Passo N di M — titolo" sempre visibile; tastiera: Tab attraversa tutti i campi nell'ordine.

- [ ] **Passo 6: commit** — `git commit -m "Cena di Natale: modulo sobrio con il mini T-rex come avanzamento"`.

---

### Task 6 (Compito 6): finale con busta, ceralacca e cassetta

**File:**
- Creare: `natale/pixel/finale-flow.js`
- Modificare: `natale/pixel/sprites.js` (`LETTER`, `ENVELOPE_OPEN`, `ENVELOPE_SEALED`, `SEAL`, `MAILBOX`, `BRONTO_STRETCH` col collo allungato e la busta in bocca, `TREX_STAMP` che preme il sigillo), `natale/scene.js`, `natale/app.js` (`form` `submit`, `submitPayload()`, `showResult()`), `natale/index.html` (sostituire `#sealScreen` con `<section class="finale" id="finale" hidden><canvas id="finaleCanvas" aria-hidden="true"></canvas><p id="finaleCaption" role="status"></p><button type="button" class="finale-skip" id="finaleSkip">Salta ›</button></section>`)
- Test: `natale-dev/tests/finale-flow.test.js`

**Interfacce:**
- Produce:
  - `FinaleFlow.create({sealMs = 2400, postMs = 1800, reopenMs = 900} = {}) → flow` con `flow.start(now)`, `flow.resolve(outcome: 'ok' | 'caveat' | 'fail', now)`, `flow.skip(now)`, `flow.phase(now) → 'idle' | 'sealing' | 'waiting' | 'posting' | 'done' | 'reopening' | 'closed'`. Regole: `start` dopo il primo è ignorato; `sealing` dura `sealMs`; finito `sealing` senza esito → `waiting`; con esito `ok`/`caveat` → `posting` per `postMs` (contati da quando entrambe le condizioni sono vere) → `done`; con `fail` → `reopening` subito (anche a metà `sealing`), per `reopenMs` contati dal `resolve` → `closed`; `skip` porta subito alla fine di `sealing` (l'esito si aspetta comunque).
  - `Scene.beginFinale({attending: boolean}) → {succeed(onDone: () => void): void, fail(): Promise<void>}` — mostra `#finale`, legge le fasi da `FinaleFlow`, disegna; `succeed` chiama `onDone` a fase `done`; `fail` si risolve a fase `closed`, dopo aver nascosto `#finale` e rimostrato il modulo.

- [ ] **Passo 1: test che falliscono**

```js
// natale-dev/tests/finale-flow.test.js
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
test('doppio start ignorato, skip accorcia solo la ceralacca', () => {
  const f = mk(); f.start(0); f.start(80); f.skip(20);
  assert.strictEqual(f.phase(21), 'waiting');
  f.resolve('ok', 30); assert.strictEqual(f.phase(81), 'done');
});
```

- [ ] **Passo 2:** `node --test natale-dev/tests/finale-flow.test.js` → FAIL.

- [ ] **Passo 3: implementare `finale-flow.js`** secondo le regole dell'Interfaccia → `node --test natale-dev/tests/*.test.js` → PASS.

- [ ] **Passo 4: sprite del finale** (pixel per pixel, palette esistente: busta color carta con contorno, ceralacca rossa con stella oro, cassetta rossa con fiocco e neve) → `node --test natale-dev/tests/*.test.js` → PASS.

- [ ] **Passo 5: `scene.js`** — per fase: `sealing` = foglio che si piega ed entra nella busta (0–60%), T-rex che preme il sigillo (60–100%); `waiting` = busta sigillata, dinosauri in posa d'attesa (respiro, annuire); `posting` = brontosauro con `BRONTO_STRETCH` porta la busta alla `MAILBOX` in `PixelRoom.SPOTS.mailbox`, la busta cade dentro, il T-rex saluta; `reopening` = busta che si riapre e scena che sfuma. Didascalie in `#finaleCaption`: le tre attuali di `showResult()`. `#finaleSkip` → `flow.skip`. Con `Scene.reduced`: niente sequenza, a esito `ok`/`caveat` subito `onDone`, a `fail` subito `closed`.

- [ ] **Passo 6: `app.js`** — nel `submit`, dopo le validazioni e il controllo doppioni: disabilitare `submitBtn`, `const fin = Scene.beginFinale({attending: isAttending()})`, poi `submitPayload(payload)` che ora **restituisce** `'ok' | 'caveat' | 'fail'` invece di chiamare `showResult`/`resetSubmit` (`'fail'` dove oggi mostra l'errore; `'caveat'` se `state === 'unknown' && SCRIPT_READY`; altrimenti `'ok'`). Solo su `localhost`, il parametro `?simula=fallimento` fa restituire `'fail'` dopo 1,5 s (per la verifica); con `ok`/`caveat` → `fin.succeed(() => showResult(payload, {caveat: esito === 'caveat'}))`; con `fail` → `await fin.fail()`, poi `resetSubmit()` e messaggio in `formError` come oggi. Il finto successo anti-bot passa da `fin.succeed` con esito immediato `ok`. `showResult()` non chiama più `Scene.finale`, `Scene.popIn` né `Scene.starFlash` (il timbro `#stamp` resta come semplice etichetta): mostra `#success` sotto la scena del finale (cassetta con la busta dentro, dinosauri che salutano) e mette il focus su `#successTitle`.

- [ ] **Passo 7: verifica nel browser (375×812).**
  - Modalità anteprima (`SCRIPT_URL` segnaposto): Invia → piega, ceralacca, imbucata, esito "Ci vediamo il 19 dicembre!" con "Aggiungi al calendario"; per chi risponde No esito "Ci mancherai!" senza calendario.
  - Fallimento simulato (punto di revisione 2): aprire `http://localhost:8765/natale/?simula=fallimento` e inviare → la busta si riapre, il modulo torna con le risposte intatte, messaggio d'errore visibile, "Invia" riattivo; un secondo invio senza il parametro va a buon fine.
  - Doppio tocco su "Invia" (punto di revisione 5): un solo finale, una sola richiesta nella scheda Rete.

- [ ] **Passo 8: commit** — `git commit -m "Cena di Natale: finale con busta, ceralacca e cassetta delle lettere"`.

---

### Task 7 (Compito 7): PC, riduci movimento, rifiniture

**File:**
- Modificare: `natale/styles.css`, `natale/scene.js`, `natale/index.html` (versioni `?v=4` di CSS e JS, `preload` del font pixel al posto di Fraunces), `natale-dev/HANDOFF.md` (rimando al design e allo stato attuale)
- Eliminare: le vecchie illustrazioni SVG e le regole CSS non più usate (verificare con `grep` che nessun id rimasto in `index.html` sia orfano).

- [ ] **Passo 1: PC** — intro e finale a scala intera con scena estesa ai lati (già garantita da `fitScene`); modulo in colonna centrale. Verifica a 1440×900 e 1024×768: niente bande vuote, composizione centrale intera.

- [ ] **Passo 2: riduci movimento (punto di revisione 4)** — in `scene.js`, con `Scene.reduced`: intro ferma (T-rex nella posa che indica), "Iscriviti" che porta subito al modulo, passi che cambiano senza scorrimento, finale immediato. Verifica: in console del pannello, prima di caricare, non è possibile emulare la preferenza; quindi verificare forzando `Scene.reduced = true` via un parametro di sviluppo `?ridotto=1` letto solo se `location.hostname === 'localhost'`.

- [ ] **Passo 3: schermi difficili (punto di revisione 3)** — 320×568 e 844×390: camino, dinosauri e pulsante interi; `document.documentElement.scrollWidth <= innerWidth` in console → `true`.

- [ ] **Passo 4: pagina non visibile** — cambiare scheda e tornare: in console un contatore dei fotogrammi (`window.__frames`, solo su localhost) non avanza mentre la scheda è nascosta.

- [ ] **Passo 5: test e pulizia** — `node --test natale-dev/tests/*.test.js` → PASS; console senza errori né violazioni CSP in tutti i passaggi (intro, modulo, finale sì, finale no).

- [ ] **Passo 6: commit** — `git commit -m "Cena di Natale: adattamento PC, riduci movimento e pulizia"`.
