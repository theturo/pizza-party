# Cena di Natale 2026 — design della nuova grafica in pixel art

Documento di design concordato con Arturo il 24 novembre 2026. Sostituisce, per tutto ciò che
riguarda grafica, impaginazione e animazioni, le indicazioni di `HANDOFF.md`, che resta valido
per evento, dati, backend e logica del modulo (con le eccezioni elencate qui sotto).

Bozza di riferimento approvata (fuori dalla repo, nella cartella del progetto):
`.superpowers/brainstorm/1247-1795545262/content/intro-due-dinosauri.html`. Contiene i due sprite
dei dinosauri, pixel per pixel, e la composizione dell'intro: è il punto di partenza da cui
copiare gli sprite. La stanza in quella bozza è solo uno schizzo.

## 1. Intento

Un modulo di adesione per la cena tra amici del 19 dicembre che **stupisca appena si apre**:
chi tocca il link (quasi sempre dal telefono, da una chat) viene accolto da due dinosauri
natalizi davanti al camino. Poi il modulo è sobrio e veloce da compilare, e alla fine i
dinosauri chiudono la risposta in una busta e la imbucano.

Perché così: Arturo conosce gli invitati e sa che la maggior parte compilerà dal telefono; il
valore sta nella sorpresa iniziale e nel finale, non in una compilazione spettacolare. I
dinosauri sono la mascotte del PizzaParty (non ne esiste un disegno ufficiale: questi sono i
primi).

## 2. Obiettivi, non obiettivi, anti-obiettivi

**Obiettivi**
- Intro d'impatto sul telefono: scena in pixel art con due dinosauri che salutano e uno che
  indica il pulsante "Iscriviti".
- Compilazione sobria, chiara, comoda col pollice, accompagnata da un piccolo T-rex che segna
  l'avanzamento.
- Finale con la busta e la ceralacca, protagonisti i dinosauri, uguale per chi viene e per chi no.
- Pagina leggera, statica, senza dipendenze esterne.

**Non obiettivi**
- Un layout dedicato per PC: il PC riceve la stessa sequenza, adattata (vedi §5.7).
- Il Secret Santa: **tolto del tutto** (gestito da Arturo con un modulo Google a parte).
- Rivedere i testi: restano provvisori, Arturo li rivedrà uno per uno più avanti.
- Toccare backend, dati dell'evento, comportamento di invio: invariati salvo la rimozione dei
  campi del Secret Santa. Cambia solo **quando** parte la scena finale rispetto all'invio
  (vedi §5.7).

**Anti-obiettivi** (fallimento anche se "funziona")
- Pixel art "molto pixel e poco art": forme geometriche calcolate e poi ridotte a pixel, con
  sfumature a puntini e scene buie. È ciò che Arturo ha bocciato.
- Pensare prima al PC e poi "stringere" per il telefono.
- Dinosauri piccoli e persi nella scena.
- Pixel di grandezze diverse sullo schermo (sprite ingranditi a scala diversa dalla stanza,
  scale non intere che deformano i pixel).
- Un modulo che diventa faticoso per inseguire l'effetto.

## 3. Vincoli

- **Pagina statica** (HTML, CSS, JS senza framework, senza build) in `natale/`, servita da
  GitHub Pages a `www.pizza-party.net/natale/`. Resta `<meta name="robots" content="noindex">`.
- **Content-Security-Policy** attuale: script, stili, font e immagini solo dallo stesso sito
  (`img-src 'self' data:`), connessioni solo verso `script.google.com` e
  `script.googleusercontent.com`. Niente CDN: font e grafica stanno in `natale/`.
- **Prima il telefono**: tutto si progetta e si verifica a misura di telefono (riferimento
  360–430 px di larghezza, in verticale), poi si adatta al PC.
- **Accessibilità e rispetto del dispositivo** (dall'handoff): rispettare "riduci movimento";
  fermare le animazioni quando la pagina non è visibile; l'intro non deve mai bloccare
  l'accesso al modulo; il modulo resta un `<form>` vero, utilizzabile da tastiera e con lettore
  di schermo (la grafica è decorativa, `aria-hidden`).
- **Logica da conservare** (`natale/app.js`): configurazione `CONFIG`, passi e salti per chi
  risponde No, validazioni, salvataggio in `sessionStorage` e ripristino, anti-bot (honeypot e
  tempo minimo), email di contatto composta via JS, modalità anteprima con
  `SCRIPT_URL = "INCOLLA_QUI"`, invio `no-cors` con verifica via `checkEmail`, link al calendario.
- **Font**: un font pixel per titoli e pulsanti, con licenza libera (OFL o simile), ospitato in
  `natale/fonts/` con il suo file di licenza, che copra le lettere accentate italiane.

## 4. Approcci considerati

Sulla **resa grafica**:

| Approccio | Esito |
|---|---|
| Illustrazioni ad alta definizione (come le immagini di riferimento), una per posa, animate con effetti di codice sopra | Scartato: troppe immagini da generare in pose coerenti e da ricucire; Arturo vuole un processo più snello. |
| Pixel art calcolata: forme geometriche con luce simulata, ridotte a pixel con retinatura | Scartato: risultato buio e "molto pixel e poco art". |
| Stanza illustrata una volta + dinosauri in pixel art sopra | Scartato: rischio di stacco di stile tra stanza e personaggi. |
| **Pixel art disegnata pixel per pixel**, sprite scritti a mano, scena verticale a bassa risoluzione ingrandita a scala intera | **Scelto**: nitida, leggera, animabile, tutta nella pagina. Il dettaglio è quello di un videogioco curato. |

Sull'**impaginazione**: il modulo "dentro la stanza" (scena a schermo pieno su PC con il modulo
come lettera appoggiata) e la scena sopra con il modulo sotto sono stati scartati entrambi
perché pensati per il PC. Scelta: **intro → transizione → modulo sobrio → finale**, a misura
di telefono.

## 5. Design deciso

### 5.1 Sequenza

1. **Intro** — scena a schermo pieno, dinosauri che salutano, titolo, pulsante "Iscriviti".
2. **Transizione** (< 1 s) — i dinosauri si fanno da parte, la scena si scurisce, il foglio del
   modulo sale dal basso.
3. **Modulo** — tre passi su un foglio color carta, con la stanza sfocata e scurita dietro.
4. **Finale** — si torna davanti al camino: busta, ceralacca, cassetta delle lettere; poi
   l'esito.

Chi risponde "No" compila solo il primo passo e invia da lì (comportamento attuale).

### 5.2 Stile della pixel art

- **Disegnata pixel per pixel**: ogni sprite è una mappa di caratteri (una lettera = un colore
  della palette), come nella bozza approvata. Niente forme calcolate e ridotte a pixel, niente
  retinatura come sostituto delle sfumature: i volumi si fanno con 3–4 toni netti per colore.
- **Contorno** di un bruno caldo scuro (`#2a1418`), mai nero puro.
- **Palette calda**, ispirata ai colori delle immagini di riferimento (solo i colori): rossi
  natalizi, oro, verdi abete, legno e mattoni caldi, notte blu. Palette di partenza (dalla
  bozza):
  - contorno `#2a1418`
  - verde T-rex `#2f6b34` / `#4c9a3c` / `#79c24a` / `#b8e468`
  - pancia `#c99a4c` / `#f0d48a`
  - rosso `#8e1c26` / `#c8302e` / `#ec5a3c`
  - bianco caldo `#d8c4a8` / `#fff4e0`
  - oro `#f2b632`
  - viola brontosauro `#5a3a8a` / `#8a5ac8` / `#b08ae0` / `#e2cdf4`
  - verde maglione `#1d5a30` / `#2f7e3a` / `#4fa04a`
  - bocca `#7a1a26`, lingua `#e0606a`, guance `#f08a8a`
  - stanza: parete `#6a3026` / `#723428` / `#8a4632`, legno `#4a2416` / `#6e3a20` / `#c07c40`,
    pietra `#6a5048` / `#8a6e60` / `#a88c78` / `#cdb49a`, fuoco `#fff2b0` / `#ffc844` /
    `#ff8a2a` / `#e0482a`.
- **Una sola grandezza di pixel** su tutto lo schermo e **scala intera** (4× sul telefono di
  riferimento). La scena di riferimento è 90×160 pixel logici; su schermi con proporzioni
  diverse la scena si estende (più parete in alto, più pavimento in basso, più parete ai lati)
  invece di comparire con bande vuote o di essere deformata. La composizione centrale (camino,
  dinosauri, pulsante) resta sempre intera e visibile.
- Disegno con `<canvas>` a risoluzione logica, ingrandito via CSS con
  `image-rendering: pixelated`.
- *(Scelta di chi ha scritto il documento, dopo la revisione.)* La regola della pixel art unica
  vale **per le scene** (intro, finale). Nella schermata del modulo la stanza sullo sfondo è
  sfocata e non conta. Il foglio ha una scala sua, più piccola (2× o 3×, a scelta di chi
  costruisce), purché unica su tutto il foglio: il mini T-rex, le decorazioni pixel e il font
  pixel usano tutti quella scala, e il font pixel si usa a un multiplo intero della sua
  dimensione nativa.

### 5.3 Personaggi

Due soli dinosauri, rivolti verso il centro dello schermo. Gli sprite della bozza approvata sono
la base da copiare e rifinire.

- **T-rex verde** (sinistra, circa 40×40 pixel): cappello di Babbo Natale con pon pon,
  maglione rosso con fascia bianca e oro e orlo bianco, occhi chiusi sorridenti, bocca aperta
  con dentini, guance rosa. Gesti: **saluta** col braccino (2 fotogrammi alternati), **indica**
  il pulsante (posa con il braccio teso verso il basso a destra), **respira** (la parte alta del
  corpo sale e scende di 1 pixel).
- **Brontosauro viola** (destra, circa 41×39 pixel): maglione verde con puntini bianchi, orlo
  bianco, sciarpa a righe bianche e rosse, occhi chiusi sorridenti, sorriso. Gesti: **annuisce**
  (testa giù/su di 1 pixel), **scodinzola** (coda su/giù di 1 pixel). Non ha braccia: saluta così.
- **Mini T-rex** per la barra di avanzamento (circa 16 pixel di altezza, stesso personaggio e
  palette): fotogrammi di camminata (2–4), saltello, esultanza, testa bassa.

### 5.4 Intro

- Stanza: parete con carta da parati calda, festone con lucine in alto, camino in pietra con
  mensola, calze, candele e fuoco animato, pavimento in legno, tappeto rosso con bordo oro.
- T-rex a sinistra e brontosauro a destra sul tappeto, ai lati del fuoco senza coprirlo.
- In alto il titolo ("Cena di Natale", data e ora); in basso il pulsante **"Iscriviti"** (testo
  provvisorio). Il pulsante è un vero `<button>` HTML sopra la scena, grande e facile da
  toccare.
- Ciclo: il T-rex saluta per qualche secondo, poi indica il pulsante, poi ricomincia; il
  brontosauro annuisce e scodinzola. Lucine e fiamme sempre in movimento.
- Con "riduci movimento": scena ferma (T-rex nella posa che indica), pulsante subito usabile.
- L'intro si può **saltare**: il pulsante è l'uscita, e chi ricarica la pagina con risposte
  salvate in `sessionStorage` (ad esempio tornando da PayPal o Satispay) va **direttamente al
  modulo** al passo in cui era.

### 5.5 Transizione e passaggi tra passi

- Al tocco su "Iscriviti": i due dinosauri escono ai lati, la scena si scurisce e si sfoca
  leggermente, il foglio del modulo sale dal basso. Meno di un secondo. Il focus va al titolo
  del primo passo.
- Tra un passo e l'altro: il foglio scorre di lato (avanti verso sinistra, indietro verso
  destra), come oggi con `Scene.stepSwap`.
- Con "riduci movimento": cambi istantanei.

### 5.6 Modulo

- **Foglio color carta** al centro, testi grandi e leggibili, campi e pulsanti da almeno 44 px
  di altezza, comodo col pollice. Palette calda della scena.
- **Font pixel** solo per titoli, etichette dei passi e pulsanti; **font di sistema** leggibile
  per testi, etichette dei campi e contenuto dei campi.
- Sullo sfondo la stanza dell'intro, ferma, sfocata e scurita (nessun dinosauro), così non ci si
  stacca dalla scena.
- **Tre passi** (il Secret Santa è tolto):
  1. Chi viene a cena — nome e cognome, email, Ci sarai? Sì / Forse / No, Vieni in compagnia?
     Da solo/a / Con un +1 (+ nome dell'accompagnatore).
  2. Cosa porti — Antipasto, Secondo, Contorno, Dolce, Bevande + dettagli facoltativi.
  3. La quota — importo, motivo, metodo di pagamento, pulsanti PayPal/Satispay se online,
     conferma obbligatoria.
- **Barra di avanzamento col mini T-rex** in cima al foglio: una pista con una tappa per passo
  visibile e un regalo alla fine. A ogni "Avanti" il mini T-rex cammina fino alla tappa
  successiva e fa un saltello; con "Indietro" si gira e torna indietro. Quando si risponde Sì
  esulta, quando si risponde No abbassa la testa per un attimo; con Forse non fa niente di
  speciale. Per chi risponde No la pista ha una sola tappa (oggi la barra già si adatta ai passi
  visibili). Sostituisce le "candele" attuali di `renderProgress()`. L'etichetta testuale "Passo
  N di M — titolo" resta, per chiarezza e per i lettori di schermo.

### 5.7 Finale

- Uguale per chi viene e per chi non viene. Si torna davanti al camino, con i due dinosauri.
- Sequenza: il foglio si piega e scivola nella busta → il T-rex preme il sigillo di ceralacca
  rossa → il brontosauro prende la busta in bocca e allunga il collo fino a una cassetta delle
  lettere rossa addobbata che compare a lato → la busta cade dentro, il T-rex saluta.
  Sotto la scena, brevi didascalie (oggi in `showResult()`, provvisorie).
- Poi compare l'**esito** sotto la scena: per chi viene conferma, eventuale promemoria della
  quota online e link "Aggiungi al calendario"; per chi non viene un saluto. La differenza sta
  solo nel testo.
- **Quando parte** (deciso da Arturo): **subito, al tocco su "Invia"**, mentre la risposta viene
  spedita e verificata (`submitPayload()`: invio `no-cors` + controllo `checkEmail`, che può
  richiedere da un paio di secondi fino al timeout di 12 s). Piega, busta e ceralacca riempiono
  l'attesa; se servono più secondi, i dinosauri restano in una breve posa d'attesa con la busta
  sigillata. L'imbucata nella cassetta e l'esito arrivano **solo dopo la conferma** (o dopo
  l'esito "non confermato ma probabilmente arrivato", che oggi mostra la nota di cautela).
  **Se l'invio fallisce** (oggi: risposta rifiutata, ad esempio email già usata, o errore di
  rete), la busta si riapre, la scena lascia di nuovo posto al modulo e compare il messaggio
  d'errore attuale, con le risposte intatte. È un comportamento nuovo rispetto a oggi, dove il
  finale parte solo a invio confermato.
- Il finale si può saltare con un tocco (va dritto all'esito, appena c'è la conferma).
- Con "riduci movimento": niente sequenza, compaiono subito la busta sigillata nella cassetta e
  l'esito.

### 5.8 PC

Stessa sequenza. L'intro è centrata e più grande, sempre a scala intera, con la scena estesa ai
lati (più parete e pavimento) invece di bande vuote; il modulo è una colonna stretta al centro.
Nessuna impaginazione dedicata.

### 5.9 Rapporto con la logica esistente

- `app.js` usa la grafica solo tramite l'oggetto `Scene`: `stepSwap`, `reveal`, `finale`,
  `popIn`, `starFlash`, `reduced`. La nuova grafica (nuovo `natale/scene.js`) fornisce le stesse
  funzioni con implementazione nuova, più due agganci nuovi:
  - per la barra col mini T-rex (al posto delle candele in `renderProgress()`): ad esempio
    `Scene.progress(indice, totale, direzione)`;
  - per le reazioni a Sì/No: ad esempio `Scene.react('si' | 'no' | 'forse')`, chiamato al
    cambio della risposta "Ci sarai?".
  - per l'intro: il pulsante "Iscriviti" e il salto diretto al modulo quando ci sono risposte
    salvate.
  I nomi esatti sono a scelta di chi costruisce.
- `natale/index.html`: si tengono la struttura del `<form>` con `id` e `name` letti da
  `app.js`; si rifanno intro, scena, finale, intestazione e barra di avanzamento.
- **Rimozione del Secret Santa**:
  - `index.html`: il passo `#ss-step` e i suoi campi;
  - `app.js`: righe di `updateConditionals()` su `ss-plus1-wrap` e `ss-plus1nome-wrap`,
    sincronizzazione del nome del +1 tra i due passi, `validateSecretSanta()` e il suo uso,
    campi `secretSanta` e `secretSantaPlus1` in `buildPayload()`, la frase sul Secret Santa in
    `showResult()`, ed eventuali chiavi in `saveProgress()`/`restoreProgress()`;
  - `natale-dev/apps-script.gs`: le colonne "Secret Santa" e "Secret Santa +1" da `HEADERS` e i
    campi corrispondenti da `FIELDS`;
  - `HANDOFF.md`/`SETUP.md`: aggiornare i riferimenti.
- `styles.css` e `scene.js` si riscrivono da zero; le illustrazioni SVG attuali si eliminano.

## 6. Cosa resta a chi costruisce

- Rifinire la stanza (la bozza è uno schizzo) mantenendo stile e palette; disegnare busta,
  ceralacca, cassetta delle lettere, mini T-rex e i fotogrammi mancanti (dinosauri che escono di
  lato, brontosauro con la busta in bocca e collo allungato).
- Scegliere il font pixel (requisiti in §3) e i dettagli tipografici del foglio.
- Tempi esatti delle animazioni, entro i limiti indicati (transizione < 1 s).
- Come estendere la scena su proporzioni diverse (§5.2) e come gestire telefoni molto bassi
  (la composizione centrale deve restare intera).
- Nomi e forma dei nuovi agganci di `Scene`.
- Organizzazione dei file in `natale/` (sprite in JS o in file separati).

## 7. Punti aperti (fuori da questo design)

- Luogo della cena (finché manca non si mostra).
- URL dello script del Foglio Google (`CONFIG.SCRIPT_URL`).
- Revisione di tutti i testi con Arturo, compreso il testo del pulsante dell'intro.
- Pull request verso il ramo principale per pubblicare, quando Arturo lo chiede.
