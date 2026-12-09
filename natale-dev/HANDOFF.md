# Cena di Natale 2026 — handoff

Passaggio di consegne. La parte grafica è **già rifatta in pixel art** (tema: Natale + dinosauri).
Per le scelte grafiche vedi `natale-dev/2026-11-24-design-pixel-art.md` (design) e
`natale-dev/2026-11-24-piano-pixel-art.md` (piano di lavoro, compiti 1–7 completati).
Questo file raccoglie ciò che riguarda l'evento, il modulo, il sito e lo stato attuale del codice.

## La richiesta

Un modulo di adesione per la **cena annuale tra amici del 19 dicembre 2026**, sul modello
del modulo di iscrizione del PizzaParty (radice di questa repo: `index.html`, `app.js`).
L'evento è indipendente dal PizzaParty: la repo serve come riferimento di funzionamento e
perché la pagina va pubblicata sullo stesso sito, a un indirizzo diverso.

Obiettivi dichiarati da Arturo: un'esperienza tematica curata, con i dinosauri (mascotte del
PizzaParty) come personaggi della scena, pensata **prima per il telefono** e adattata al PC.

## Dove sta e come viene pubblicata

- Indirizzo: **`www.pizza-party.net/natale/`**. Il sito è servito da GitHub Pages dal ramo
  principale (`CNAME` nella radice); nulla è ancora sul ramo principale, quindi la pagina
  **non è online**.
- Branch di lavoro: `ccr-4863b10f-8yd2e3`. Nessuna pull request aperta: Arturo deciderà
  quando pubblicare.
- File: `natale/` (pagina) e `natale-dev/` (backend e istruzioni, non servono al sito ma
  vengono pubblicati comunque da Pages perché sono nella repo; non contengono segreti).
- La pagina è statica (HTML, CSS, JS senza framework, senza build), come il resto del sito.
- Ha `<meta name="robots" content="noindex">`: è un invito tra amici, non va indicizzata.
- Content-Security-Policy restrittiva, come nel modulo PizzaParty: script, stili e font solo
  dallo stesso sito; connessioni solo verso `script.google.com` e
  `script.googleusercontent.com`. Una nuova grafica che usi immagini, font o librerie esterne
  deve tenerne conto (meglio ospitare tutto in `natale/`).
- Il font pixel (Silkscreen, licenza OFL) è ospitato in `natale/fonts/` con la sua licenza;
  si usa solo per titoli, etichette dei passi e pulsanti. Il resto è font di sistema.

## Dati dell'evento (decisi)

| | |
|---|---|
| Nome | Cena di Natale 2026 |
| Data e ora | sabato 19 dicembre 2026, dalle 20:00 (fine indicativa 23:30, usata solo per il calendario) |
| Luogo | **da definire**: finché non c'è, non va mostrato da nessuna parte |
| Quota | 5€ a persona (10€ con il +1) |
| Motivo della quota | coprire i costi di preparazione del primo, a base di pasta fresca (ancora da scegliere) |
| Pagamento | online (stessi link PayPal e Satispay del PizzaParty) oppure contanti la sera della cena |
| Conservazione dati | cancellazione entro 30 giorni dalla cena (18 gennaio 2027) |

Tutto questo è in cima a `natale/app.js`, nell'oggetto `CONFIG`.

## Contenuto del modulo (deciso)

Tre passi. Chi risponde "No" compila solo il primo e invia da lì.
(Il Secret Santa non fa più parte del modulo: viene gestito a parte, con un Google Form.)

1. **Chi viene a cena**
   - Nome (obbligatorio; basta il nome, ci si conosce tutti)
   - Email (obbligatoria; controllata sul backend per evitare doppie risposte)
   - Ci sarai? Sì / Forse / No (Forse e No si fermano al primo passo; Forse ha un esito suo, "Aggiornaci quanto prima!")
   - Vieni in compagnia? Da solo/a / Con un +1 (se +1: nome dell'accompagnatore)
2. **Cosa porti** — caselle multiple: Antipasto, Secondo, Contorno, Dolce, Bevande
   (nessuna è obbligatoria) + campo libero facoltativo per i dettagli.
3. **La quota** — importo (5€ o 10€), motivo della quota, scelta del metodo di pagamento,
   pulsanti PayPal/Satispay se online, casella obbligatoria di conferma della quota.

Dopo l'invio: schermata di esito diversa per chi viene e per chi non viene, con link
"Aggiungi al calendario" (Google Calendar, fuso Europe/Rome) per chi viene.

Comportamenti ripresi dal PizzaParty e già implementati in `natale/app.js`:

- risposte salvate in `sessionStorage` e ripristinate se la pagina si ricarica (succede su
  telefono tornando dalla scheda di PayPal/Satispay);
- anti-bot: campo nascosto (honeypot) e scarto degli invii fatti in meno di 3 secondi,
  con finto successo;
- indirizzo email di contatto composto via JS e non scritto per intero nell'HTML;
- modalità **anteprima** finché `SCRIPT_URL` vale `"INCOLLA_QUI"`: avviso in pagina e
  nessun invio.

**Testi**: tutte le frasi attuali (etichette, suggerimenti, informativa privacy, esiti) sono
provvisorie. Arturo vuole rivederle una per una più avanti.

## Backend (Foglio Google)

- Scelta di Arturo: un **Foglio Google nuovo**, separato da quello del PizzaParty.
- Codice: `natale-dev/apps-script.gs`. Istruzioni passo-passo: `natale-dev/SETUP.md`.
- Endpoint:
  - `GET ?action=checkEmail&email=…` → `{"exists": true|false}`
  - `POST` con il JSON della risposta nel corpo (inviato `no-cors` dalla pagina; l'esito
    viene verificato rifacendo `checkEmail`).
- Lo script scrive nella scheda "Risposte", con le colonne: Ricevuta il, Email, Nome,
  Conferma, Partecipazione, Nome +1, Contributo, Dettaglio, Quota, Pagamento, Compilata il. Rifiuta email non valide e doppioni, neutralizza le
  formule, ha un tetto di 300 righe.
- Campi del payload inviato da `buildPayload()` in `natale/app.js`: `email`, `nome`,
  `conferma`, `partecipazione`, `plus1nome`, `contributo`, `dettaglio`, `quota`,
  `metodoPagamento`, `timestamp`. Se si cambiano, vanno
  allineati `FIELDS` e `HEADERS` nello script.
- **Da fare (Arturo)**: creare il foglio, incollare lo script, pubblicarlo come app web e
  passare l'URL `/exec`, da mettere in `CONFIG.SCRIPT_URL`.
- Mai provato contro un foglio vero: è stato testato solo l'invio simulato.

## Stato attuale della grafica

Struttura: scena unica in pixel art su un solo `<canvas id="sceneCanvas">`, 90x160 pixel logici
ingranditi a **scala intera** (`PixelEngine.fitScene`), estesa ai lati (parete e pavimento) invece
di lasciare bande vuote. Sequenza: intro (T-rex e brontosauro) → modulo (foglio di carta sopra la
scena sfocata, con il mini T-rex come avanzamento) → finale con busta, ceralacca e cassetta delle
lettere. Accessibilità: la grafica è `aria-hidden`; il `<form>` è vero e usabile da tastiera.

File:

- `natale/pixel/sprites.js` (sprite e palette), `engine.js` (scala, `drawSprite`, tappe
  dell'avanzamento), `room.js` (la stanza), `finale-flow.js` (tempi e fasi del finale).
- `natale/scene.js` (oggetto `Scene`), `natale/app.js` (logica del modulo), `natale/styles.css`.
- Test: `node --test natale-dev/tests/*.test.js`.

L'oggetto `Scene` (`natale/scene.js`) espone solo queste funzioni, usate da `app.js` tramite
`SceneApi`:

- `startIntro({resume, onEnter})`: prepara il canvas e mostra l'intro; con `resume` salta al modulo.
- `stepSwap(oldEl, newEl, direction, commit)`: passaggio animato tra i passi del modulo.
- `reveal(el, open)`: apre o chiude i blocchi a comparsa.
- `progress(index, total, direction)`: sposta il mini T-rex sulla pista dell'avanzamento.
- `react(answer)`: reazione del mini T-rex a sì / no (`'forse'` non reagisce).
- `beginFinale({captions})`: avvia il finale e restituisce `{succeed(outcome, onDone), fail()}`;
  `fail()` riapre il foglio con le risposte intatte. "Salta" accorcia la ceralacca e va dritto all'esito
  appena c'è la conferma (se l'invio fallisce la busta si riapre comunque).
- `restoreForm()`: torna subito, in modo sincrono, al modulo (idempotente); serve a `fail()` e alla rete di sicurezza.
- `reduced`: vale `true` con "riduci movimento" attivo (nessuna animazione: solo stati finali).

Con la pagina non visibile i cicli di animazione si fermano; l'intro non blocca mai il modulo
(se la scena non parte resta il modulo semplice).

Interruttori di sviluppo (funzionano **solo su localhost / 127.0.0.1**):

- `?simula=fallimento`: l'invio fallisce di proposito, per vedere il finale che si riapre.
- `?ridotto=1`: forza `Scene.reduced = true`, per provare il percorso "riduci movimento".
- `window.__frames`: contatore dei fotogrammi disegnati dalla scena (si ferma a pagina nascosta e mentre si compila il modulo: la stanza sta ferma).

Da **tenere** invariato (logica, indipendente dalla grafica): configurazione, passi e salti,
validazioni, salvataggio locale, invio e verifica, link al calendario in `natale/app.js`;
gli id e i `name` del `<form>` in `natale/index.html`; `natale-dev/apps-script.gs` e `SETUP.md`.

Indicazioni di Arturo sulla resa, già realizzate: stanza natalizia con camino, dinosauri come
personaggi (T-rex e brontosauro), finale con busta e ceralacca, apertura prima del modulo,
transizioni tra i passi.

## Punti aperti

- Luogo della cena.
- URL dello script del Foglio Google.
- Revisione di tutti i testi con Arturo.
- Pull request verso il ramo principale per pubblicare, quando Arturo lo chiede.
