# Diario del progetto

## 12/12/2026 – Inizio
**Cosa abbiamo fatto**
- Definito l'obiettivo: un'app Android per gestire le spese di routine.
- Create la roadmap (`ROADMAP.md`) e questo diario.
- Proposta la tecnologia: app web installabile (PWA), la più semplice per iniziare.

**Decisioni prese**
- Tecnologia: app web installabile (PWA).
- Prima versione: aggiunta spese, elenco del mese, totale, filtro per categoria,
  statistiche mensili con grafici.

## 12/12/2026 – Prima versione dell'app
**Cosa abbiamo fatto**
- Creata la cartella `app/` con l'app completa:
  - `index.html` (le schermate), `style.css` (l'aspetto), `app.js` (il funzionamento)
  - `manifest.json`, `sw.js` e le icone: servono per installarla sul telefono e usarla offline
- Schermata **Spese**: aggiunta con il pulsante +, elenco per giorno, totale del mese,
  filtro per categoria, eliminazione con ✕.
- Schermata **Statistiche**: totale del mese con confronto sul mese prima,
  barre per categoria, colonne degli ultimi 6 mesi (toccandole si cambia mese).
- Creato `avvia-app.ps1` per provare l'app sul computer.
- Provata da Claude con dati di esempio (poi cancellati); corretti due difetti:
  il pulsante + copriva l'ultima spesa e mancava il punto delle migliaia.

**Categorie** (si cambiano in cima ad `app.js`): Casa, Bollette, Spesa alimentare,
Auto e trasporti, Salute, Abbonamenti, Svago, Altro.

## 12/12/2026 – Dettatura vocale
**Cosa abbiamo fatto**
- Aggiunto il pulsante 🎤 sopra il +: tocchi, parli, e il modulo si compila da solo
  (importo, categoria, data, nota). Tu controlli e premi **Salva**.
- Nuovo file `app/voce.js`: capisce frasi come «25 euro di benzina ieri»,
  «12 euro e 50 farmacia», «bolletta della luce 80 euro il 5», «pizza 35 euro lunedì».
  Le parole che indicano le categorie sono in cima al file e si possono ampliare.
- Provato l'interprete con 18 frasi di esempio: tutte capite dopo 3 piccole correzioni.
- Corretto un mio errore di prova: i dati di esempio erano ricomparsi tra le tue spese;
  rimossi, tenuta solo la tua spesa.

**Da sapere**
- La dettatura usa il riconoscimento vocale di Chrome: serve internet e il permesso
  del microfono (la prima volta il telefono lo chiede).
- Il microfono del computer nel pannello di prova potrebbe non funzionare:
  la vera prova si fa sul telefono (Fase 2).

## 12/12/2026 – Sottocategorie
**Cosa abbiamo fatto**
- Spesa alimentare ora ha 3 sottocategorie: **Supermercato, Ristorante, Bar**.
- Modulo: scegliendo Spesa alimentare compare il menu "Sottocategoria" (facoltativo).
- Elenco: il titolo mostra la sottocategoria, sotto c'è la categoria.
- Filtro: si può filtrare per categoria intera o per singola sottocategoria (↳).
- Statistiche: sotto Spesa alimentare c'è il dettaglio delle sottocategorie.
- Voce: «pizzeria 40 euro» → Ristorante, «caffè 1,20» → Bar, «spesa da Lidl» → Supermercato.

**Decisione presa**
- Pizza, ristorante, bar, aperitivo, gelato ora contano in **Spesa alimentare** (prima in Svago).

**Aggiunte poco dopo**
- Bollette: Luce, Gas, Acqua, Internet e telefono.
- Auto e trasporti: Carburante, Manutenzione, Assicurazione e bollo, Parcheggi e pedaggi.
- Voce: «tagliando 180 euro» → Manutenzione, «autostrada 12,50» → Parcheggi e pedaggi,
  «ricarica telefono 10 euro» → Internet e telefono (provate 16 frasi, tutte corrette).
- Treno, bus e metro restano in Auto e trasporti senza sottocategoria.

**Come aggiungere altre sottocategorie**
- In cima ad `app/app.js`, aggiungere `sotto: [...]` alla categoria, come per Spesa alimentare.

## 12/12/2026 – Scadenze e promemoria
**Cosa abbiamo fatto**
- Nuova scheda **⏰ Scadenze** (file `app/scadenze.js`): nome, importo, data, ripetizione
  (mensile...annuale), categoria e giorni di preavviso (3 di base).
- Pulsante ✓ "pagata": registra la spesa di oggi e, se si ripete, sposta la scadenza
  al periodo successivo (il pagamento resta nello storico "Pagate").
- **Avviso all'apertura**: finestra con le scadenze entro il preavviso o già scadute
  (una volta al giorno), numerino rosso sulla scheda, notifica del telefono se attivata.
- **Email**: script Google (`google-script/Codice.gs`) che salva le scadenze in un tuo
  Foglio Google e ogni mattina alle 8 manda un'email a N giorni e il giorno stesso.
  Istruzioni in `GUIDA-EMAIL.md`.
- Nuova categoria **🧾 Tasse e imposte** (TARI, IMU, canone RAI...; anche a voce).
- Provato nel browser: inserimento, avviso, pagamento con ripetizione, collegamento
  (con un finto server Google). Dati di prova rimossi, la tua spesa "Saldo IMU" è intatta.

**Da sapere**
- L'invio email vero si potrà provare solo dopo aver seguito GUIDA-EMAIL.md.
- La notifica del telefono compare quando apri l'app; con l'app chiusa l'avviso arriva via email.
- La spesa "Saldo IMU" è in Casa: puoi spostarla in Tasse e imposte (oggi solo eliminando e reinserendo).

## 12/12/2026 – Spesa per animali
**Cosa abbiamo fatto**
- Nuova categoria **🐾 Spesa per animali** con sottocategorie
  **Cibo e snack, Veterinario e cure, Varie**.
- Voce: «crocchette per il cane 35 euro» → Cibo e snack, «vaccino del cane 45 euro» →
  Veterinario e cure, «lettiera 9,90» → Varie (provate 14 frasi, tutte corrette).
- "Veterinario" detto a voce ora va in Spesa per animali (prima andava in Salute).

## 12/12/2026 – Modifica delle spese
**Cosa abbiamo fatto**
- Toccando una spesa nell'elenco si apre "Modifica spesa" con i dati già compilati:
  si possono correggere importo, categoria, sottocategoria, data e nota.
- L'importo è già selezionato: basta scrivere quello giusto e premere Salva.
- Sotto l'elenco c'è il promemoria "Tocca una spesa per modificarla".
- Provato su una copia dei tuoi dati (13 spese): la spesa viene aggiornata senza doppioni;
  poi i dati sono stati rimessi esattamente com'erano.

## 12/12/2026 – Inizio Fase 2
**Decisioni prese**
- Le spese inserite finora sul computer sono solo di prova: non serve salvarle.
- Pubblicazione con **GitHub Pages** (gratis). Il codice dell'app sarà pubblico,
  le spese e le scadenze restano solo sul telefono.
- Gli aggiornamenti si fanno ricaricando i file modificati su GitHub; il telefono li
  scarica da solo senza perdere i dati.

**Cosa abbiamo fatto**
- Scritta `GUIDA-INSTALLAZIONE.md`: account GitHub, caricamento file, attivazione
  Pages, installazione sul telefono, come aggiornare.

**Prossimo passo** (da riprendere il 13/12)
- Raccogliere le tue impressioni dopo la prova.
- Fase 2: metterla online gratis e installarla sul telefono, poi provare la voce.

**Idee in sospeso**
- Spese prese dalla banca: il collegamento diretto è complicato (servono un servizio a pagamento
  autorizzato e un server, oltre a gestire dati bancari delicati),
  la strada consigliata è importare il file delle spese (CSV/Excel) scaricato dall'home banking.
  Per farlo serve un file di esempio della tua banca.
