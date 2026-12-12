# Guida: mettere l'app online e installarla sul telefono

Tempo richiesto: circa 15 minuti la prima volta. Costo: nulla.

Useremo **GitHub Pages**, un servizio gratuito che pubblica i file dell'app su un indirizzo
internet tipo `https://tuonome.github.io/spese/`. Il telefono apre quell'indirizzo e installa l'app.

> **Cosa diventa pubblico:** solo il "programma" dell'app (i file della cartella `app`).
> **Le tue spese e scadenze no:** restano salvate solo sul telefono.

---

## Parte A – Sul computer: pubblicare l'app

### 1. Crea l'account GitHub (solo la prima volta)
1. Vai su https://github.com/signup
2. Inserisci email, una password e un **nome utente** (sarà parte dell'indirizzo dell'app,
   es. `mariorossi` → `https://mariorossi.github.io/spese/`).
3. Conferma l'email con il codice che ti arriva.

### 2. Crea lo spazio per l'app (si chiama "repository")
1. In alto a destra clicca **+** → **New repository**.
2. **Repository name:** `spese` (tutto minuscolo).
3. Lascia **Public** (serve per la pubblicazione gratuita).
4. Clicca **Create repository**.

### 3. Carica i file dell'app
1. Nella pagina che si apre clicca il link **uploading an existing file**.
2. Sul computer apri la cartella `Lavori Claude\app`.
3. Seleziona **tutti i file** al suo interno (Ctrl+A) e trascinali nella pagina di GitHub.
   Devono essere 9 file: `index.html`, `style.css`, `app.js`, `voce.js`, `scadenze.js`,
   `sw.js`, `manifest.json`, `icon-192.png`, `icon-512.png`
   (trascina i file, **non** la cartella `app`).
4. In fondo clicca **Commit changes** e aspetta che finisca.

### 4. Accendi la pubblicazione
1. Nel repository clicca **Settings** (in alto, icona ingranaggio).
2. Nel menu a sinistra clicca **Pages**.
3. Sotto **Branch** scegli **main** e accanto **/ (root)**, poi **Save**.
4. Aspetta 1–2 minuti e ricarica la pagina: in alto comparirà
   "Your site is live at **https://tuonome.github.io/spese/**". Quello è l'indirizzo dell'app.

---

## Parte B – Sul telefono Android: installare l'app
1. Apri **Chrome** sul telefono e vai all'indirizzo dell'app.
2. Tocca il menu **⋮** in alto a destra.
3. Tocca **Installa app** (in alcuni telefoni: **Aggiungi a schermata Home** → **Installa**).
4. Sulla schermata Home compare l'icona blu con **€** "Spese". Da ora aprila da lì.
5. Prima prova: tocca 🎤 e consenti l'uso del microfono quando te lo chiede.
6. Nella scheda ⏰ Scadenze tocca **Attiva le notifiche** e consenti.

---

## Aggiornare l'app in futuro
Quando modifichiamo l'app:
1. Vai su GitHub, apri il repository `spese`, clicca **Add file → Upload files**.
2. Trascina i file modificati (te li indico io ogni volta): quelli con lo stesso nome vengono sostituiti.
3. Clicca **Commit changes**. Dopo 1–2 minuti l'aggiornamento è online.
4. Sul telefono apri l'app con internet: la novità compare subito o alla riapertura successiva.

Le spese salvate sul telefono **non si perdono** con gli aggiornamenti.
**Non cambiare mai** nome al repository: cambierebbe l'indirizzo e il telefono vedrebbe un'app nuova, vuota.
