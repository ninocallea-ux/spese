# Guida: attivare gli avvisi delle scadenze via email

Tempo richiesto: circa 10 minuti, una volta sola.
Serve: il tuo account Google (Gmail) e un computer.

## Come funziona
L'app manda l'elenco delle scadenze a un **Foglio Google** tuo. Dentro il foglio c'è un
piccolo programma (lo "script") che ogni mattina alle 8 controlla le scadenze e ti scrive
un'email:
- quando mancano **3 giorni** (o i giorni di preavviso che hai scelto per quella scadenza);
- il **giorno stesso** della scadenza.

Le email partono dal tuo account Google e arrivano al tuo indirizzo Gmail.
Funziona anche con il telefono spento, perché lavora sui server di Google.
È gratuito.

---

## Passo 1 – Crea il Foglio Google
1. Apri https://sheets.google.com ed entra con il tuo account.
2. Clicca su **Foglio di lavoro vuoto** (il riquadro con il +).
3. In alto a sinistra clicca su "Foglio di lavoro senza titolo" e chiamalo
   **Le mie spese – Scadenze**.

## Passo 2 – Incolla lo script
1. Nel foglio, dal menu in alto: **Estensioni → Apps Script**. Si apre una nuova scheda.
2. Vedrai un testo che inizia con `function myFunction()`. **Cancellalo tutto.**
3. Apri il file `google-script\Codice.gs` (è nella cartella del progetto), copia **tutto**
   il contenuto e incollalo al suo posto.
4. Trova la riga:
   ```
   const CHIAVE = 'CAMBIAMI';
   ```
   e sostituisci `CAMBIAMI` con una parola segreta tua, senza spazi
   (es. `girasole2027`). **Segnatela**: servirà nell'app.
5. Clicca sull'icona del **dischetto 💾** (Salva).

## Passo 3 – Attiva il controllo di ogni mattina
1. In alto, accanto al pulsante **▷ Esegui**, c'è un menu a tendina: scegli **installa**.
2. Clicca **▷ Esegui**.
3. Google chiede l'autorizzazione (è normale, lo script è tuo):
   - clicca **Rivedi autorizzazioni** e scegli il tuo account;
   - se compare "Google non ha verificato questa app", clicca **Avanzate**
     e poi **Vai a Progetto senza titolo (non sicuro)**: è il tuo script, non di altri;
   - clicca **Consenti**.
4. In basso deve comparire "Installazione completata. Le email arriveranno a: ...".

## Passo 4 – Pubblica il collegamento per l'app
1. In alto a destra: **Esegui il deployment → Nuovo deployment**.
2. Clicca sull'ingranaggio ⚙️ accanto a "Seleziona tipo" e scegli **App web**.
3. Compila così:
   - Descrizione: `app spese`
   - Esegui come: **Me**
   - Chi ha accesso: **Chiunque**
     (serve perché l'app possa inviare le scadenze; senza la parola segreta nessuno può fare nulla)
4. Clicca **Esegui il deployment**.
5. Copia l'**URL dell'app web** (inizia con `https://script.google.com/macros/s/` e finisce con `/exec`).

## Passo 5 – Collega l'app
1. Apri l'app, scheda **⏰ Scadenze**.
2. In fondo, nel riquadro **📧 Avvisi via email**, tocca **Impostazioni collegamento**.
3. Incolla l'URL e scrivi la parola segreta.
4. Tocca **Salva e prova**.
5. Entro un minuto ti arriva un'email "✅ Le mie spese: avvisi email attivi".

Fatto! Da ora ogni volta che aggiungi, modifichi o paghi una scadenza, l'app aggiorna il
foglio Google da sola (serve internet in quel momento).

---

## Domande frequenti
**Posso vedere le mie scadenze nel foglio?**
Sì, nella scheda "Scadenze" del Foglio Google. Non modificarle lì: vengono riscritte
dall'app a ogni salvataggio.

**Ho cambiato lo script: devo rifare qualcosa?**
Sì: **Esegui il deployment → Gestisci deployment → ✏️ (modifica) → Versione: Nuova versione →
Esegui il deployment**. L'URL resta lo stesso.

**Non arrivano le email.**
- Guarda nella cartella Spam e segna l'email come "Non spam".
- Nell'app, sotto "Avvisi via email", leggi il messaggio: ti dice se la chiave è sbagliata.
- In Apps Script, menu a sinistra **Esecuzioni**: mostra eventuali errori.

**Quanto costa?** Nulla. Google permette fino a 100 email al giorno con un account gratuito.

**Voglio disattivare tutto.**
Nell'app tocca **Scollega**. In Apps Script, menu a sinistra **Attivatori** (sveglia ⏰):
elimina l'attivatore "controllaScadenze".
