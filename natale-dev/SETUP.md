# Cena di Natale: collegare il modulo al Foglio Google

La pagina è in [`../natale/`](../natale/) e viene pubblicata su `www.pizza-party.net/natale/`.
Finché in `natale/app.js` resta `SCRIPT_URL: "INCOLLA_QUI"`, la pagina funziona in **anteprima**:
mostra un avviso e non salva nessuna risposta.

## Collegamento (una volta sola)

1. Crea un nuovo Foglio Google (es. "Cena di Natale 2026").
2. Nel foglio: **Estensioni > Apps Script**. Cancella il contenuto di `Codice.gs` e incolla
   tutto [`apps-script.gs`](apps-script.gs). Salva.
3. **Esegui il deployment > Nuovo deployment > App web**:
   - Esegui come: **Me**
   - Chi ha accesso: **Chiunque**
4. Autorizza quando richiesto e copia l'**URL dell'app web** (finisce con `/exec`).
5. Incolla l'URL in `natale/app.js`, al posto di `INCOLLA_QUI` in `SCRIPT_URL`.

Alla prima risposta lo script crea da solo la scheda "Risposte" con le intestazioni.

### Se "Estensioni > Apps Script" non si apre

Succede spesso quando nel browser sono collegati più account Google: Apps Script si apre
con l'account predefinito, che non vede il foglio. Due strade:

- apri il foglio in una finestra in incognito, entrando solo con l'account proprietario,
  e riprova da **Estensioni > Apps Script**;
- oppure crea un progetto separato da [script.google.com](https://script.google.com)
  (**Nuovo progetto**), incolla `apps-script.gs` e scrivi in `SHEET_ID` l'ID del foglio:
  è il pezzo dell'indirizzo del foglio tra `/d/` e `/edit`
  (`https://docs.google.com/spreadsheets/d/`**`QUESTO-PEZZO`**`/edit`). Il deployment è
  identico (passi 3–5). Alla prima autorizzazione Google chiede l'accesso ai tuoi fogli.

Se in seguito modifichi lo script, serve **Gestisci deployment > Modifica > Nuova versione**:
l'URL resta lo stesso.

## Dati dell'evento

Titolo, orario, luogo e quote sono in cima a `natale/app.js` (`CONFIG`).
