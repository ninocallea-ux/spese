// ================================================================
//  Scadenze di pagamento (TARI, IMU, bollo...) con avvisi.
//  - Archivio salvato sul telefono (localStorage)
//  - Avviso all'apertura dell'app e notifica del telefono
//  - Copia inviata al tuo foglio Google, che spedisce le email (vedi GUIDA-EMAIL.md)
//  Le funzioni di app.js ($, fmt, spese, salva...) vengono usate solo dopo l'avvio.
// ================================================================

const CHIAVE_SCADENZE = 'scadenze-v1';
const CHIAVE_EMAIL = 'collegamento-email-v1';
const CHIAVE_AVVISO = 'avviso-mostrato-il';

// {id, nome, importo (centesimi, 0 = non indicato), data 'AAAA-MM-GG', ripeti (mesi, 0 = no),
//  categoria, preavviso (giorni), pagata (bool), pagataIl}
let scadenze = (() => {
  try { return JSON.parse(localStorage.getItem(CHIAVE_SCADENZE)) || []; } catch { return []; }
})();
let scadInModifica = null; // id della scadenza aperta nel modulo (null = nuova)

function salvaScadenze() {
  localStorage.setItem(CHIAVE_SCADENZE, JSON.stringify(scadenze));
  inviaAlFoglioGoogle();
}

// ---- Date ----
function giorniMancanti(dataISO) {
  const [a, m, g] = dataISO.split('-').map(Number);
  const [oa, om, og] = oggiISO().split('-').map(Number);
  return Math.round((Date.UTC(a, m - 1, g) - Date.UTC(oa, om - 1, og)) / 86400000);
}
function aggiungiMesi(dataISO, mesi) {
  const [a, m, g] = dataISO.split('-').map(Number);
  const ultimoGiorno = new Date(a, m - 1 + mesi + 1, 0).getDate(); // es. 31 gennaio + 1 mese = 28/29 febbraio
  const d = new Date(a, m - 1 + mesi, Math.min(g, ultimoGiorno));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function dataLeggibile(dataISO) {
  const [a, m, g] = dataISO.split('-').map(Number);
  return new Date(a, m - 1, g).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
}
function quando(giorni) {
  if (giorni < -1) return `Scaduta da ${-giorni} giorni`;
  if (giorni === -1) return 'Scaduta ieri';
  if (giorni === 0) return 'Scade oggi';
  if (giorni === 1) return 'Scade domani';
  return `Tra ${giorni} giorni`;
}
const NOMI_RIPETI = { 1: 'ogni mese', 2: 'ogni 2 mesi', 3: 'ogni 3 mesi', 6: 'ogni 6 mesi', 12: 'ogni anno' };

// Scadenze non pagate entro il preavviso (comprese quelle già scadute)
function scadenzeVicine() {
  return scadenze
    .filter((s) => !s.pagata && giorniMancanti(s.data) <= s.preavviso)
    .sort((a, b) => a.data.localeCompare(b.data));
}

// ================================================================
//  Schermata Scadenze
// ================================================================
function disegnaScadenze() {
  const daPagare = scadenze.filter((s) => !s.pagata).sort((a, b) => a.data.localeCompare(b.data));
  const pagate = scadenze.filter((s) => s.pagata).sort((a, b) => (b.pagataIl || '').localeCompare(a.pagataIl || ''));

  $('vuotoScad').style.display = daPagare.length ? 'none' : 'block';
  $('elencoScad').innerHTML = daPagare.map((s) => {
    const g = giorniMancanti(s.data);
    const stato = g < 0 ? 'scaduta' : g <= s.preavviso ? 'vicina' : '';
    const dettagli = [dataLeggibile(s.data), NOMI_RIPETI[s.ripeti]].filter(Boolean).join(' · ');
    return `
      <li class="spesa scad ${stato}" data-id="${s.id}">
        <div class="info apri-scad">
          <div class="cat">${escapeHTML(s.nome)}</div>
          <div class="nota">${dettagli}</div>
          <div class="quando">${stato ? '⚠️ ' : ''}${quando(g)}</div>
        </div>
        ${s.importo ? `<span class="importo">${fmt(s.importo)}</span>` : ''}
        <button class="paga" data-id="${s.id}" aria-label="Segna come pagata">✓</button>
      </li>`;
  }).join('');

  $('sezPagate').hidden = !pagate.length;
  $('elencoPagate').innerHTML = pagate.slice(0, 20).map((s) => `
      <li class="spesa scad pagata">
        <div class="info">
          <div class="cat">${escapeHTML(s.nome)}</div>
          <div class="nota">Scadenza ${dataLeggibile(s.data)}${s.pagataIl ? ' · pagata il ' + dataLeggibile(s.pagataIl) : ''}</div>
        </div>
        ${s.importo ? `<span class="importo">${fmt(s.importo)}</span>` : ''}
        <button class="elimina elimina-scad" data-id="${s.id}" aria-label="Elimina dallo storico">✕</button>
      </li>`).join('');

  // Numerino rosso sulla scheda
  const n = scadenzeVicine().length;
  $('badgeScad').hidden = !n;
  $('badgeScad').textContent = n;
}

// ---- Modulo nuova / modifica scadenza ----
function apriScadenza(id = null) {
  scadInModifica = id;
  const s = scadenze.find((x) => x.id === id);
  $('formScad').reset();
  $('erroreScad').textContent = '';
  $('titoloScad').textContent = s ? 'Modifica scadenza' : 'Nuova scadenza';
  $('btnAnnullaScad').textContent = s ? 'Elimina' : 'Annulla';
  $('btnAnnullaScad').classList.toggle('pericolo', !!s);
  $('scadNome').value = s ? s.nome : '';
  $('scadImporto').value = s && s.importo ? (s.importo / 100).toFixed(2).replace('.', ',') : '';
  $('scadData').value = s ? s.data : '';
  $('scadRipeti').value = s ? String(s.ripeti) : '0';
  $('scadCategoria').value = s ? s.categoria : 'tasse';
  $('scadPreavviso').value = s ? s.preavviso : 3;
  $('dialogScad').showModal();
  if (!s) $('scadNome').focus();
}

function salvaScadenzaDaModulo(ev) {
  ev.preventDefault();
  const nome = $('scadNome').value.trim();
  const testoImporto = $('scadImporto').value.trim().replace(/\s|€/g, '').replace(',', '.');
  const importo = testoImporto ? Number(testoImporto) : 0;
  const preavviso = Number($('scadPreavviso').value);
  if (!nome) { $('erroreScad').textContent = 'Scrivi cosa devi pagare'; return; }
  if (isNaN(importo) || importo < 0) { $('erroreScad').textContent = 'Importo non valido, ad esempio 120,50'; return; }
  if (!$('scadData').value) { $('erroreScad').textContent = 'Scegli la data di scadenza'; return; }
  if (!(preavviso >= 1 && preavviso <= 30)) { $('erroreScad').textContent = 'Il preavviso va da 1 a 30 giorni'; return; }

  const dati = {
    nome,
    importo: Math.round(importo * 100),
    data: $('scadData').value,
    ripeti: Number($('scadRipeti').value),
    categoria: $('scadCategoria').value,
    preavviso,
  };
  const esistente = scadenze.find((x) => x.id === scadInModifica);
  if (esistente) Object.assign(esistente, dati);
  else scadenze.push({ id: Date.now(), pagata: false, pagataIl: '', ...dati });
  salvaScadenze();
  $('dialogScad').close();
  disegnaScadenze();
}

function eliminaScadenzaInModifica() {
  const s = scadenze.find((x) => x.id === scadInModifica);
  if (!s) { $('dialogScad').close(); return; }
  if (!confirm(`Eliminare la scadenza "${s.nome}"?`)) return;
  scadenze = scadenze.filter((x) => x !== s);
  salvaScadenze();
  $('dialogScad').close();
  disegnaScadenze();
}

// ---- Segna come pagata ----
function segnaPagata(id) {
  const s = scadenze.find((x) => x.id === id);
  if (!s) return;
  const msgSpesa = s.importo ? `\n\nVerrà registrata anche tra le spese di oggi (${fmt(s.importo)}, ${categoria(s.categoria).nome}).` : '';
  const msgRipeti = s.ripeti ? `\n\nLa prossima scadenza sarà il ${dataLeggibile(aggiungiMesi(s.data, s.ripeti))}.` : '';
  if (!confirm(`Hai pagato "${s.nome}"?${msgSpesa}${msgRipeti}`)) return;

  if (s.importo) {
    spese.push({ id: Date.now(), importo: s.importo, categoria: s.categoria, sottocategoria: '', data: oggiISO(), nota: s.nome });
    salva();
  }
  if (s.ripeti) {
    // Lascia traccia del pagamento nello storico e sposta la scadenza al prossimo periodo
    scadenze.push({ ...s, id: Date.now() + 1, ripeti: 0, pagata: true, pagataIl: oggiISO() });
    s.data = aggiungiMesi(s.data, s.ripeti);
  } else {
    s.pagata = true;
    s.pagataIl = oggiISO();
  }
  salvaScadenze();
  aggiornaTutto();
}

// ================================================================
//  Avvisi: finestra all'apertura + notifica del telefono
// ================================================================
function controllaAvvisi(forza = false) {
  const vicine = scadenzeVicine();
  if (!vicine.length) return;
  if (!forza && localStorage.getItem(CHIAVE_AVVISO) === oggiISO()) return; // una volta al giorno
  localStorage.setItem(CHIAVE_AVVISO, oggiISO());

  $('elencoAvviso').innerHTML = vicine.map((s) => `
    <li><b>${escapeHTML(s.nome)}</b>${s.importo ? ' – ' + fmt(s.importo) : ''}<br>
    <span class="${giorniMancanti(s.data) < 0 ? 'testo-scaduta' : ''}">${quando(giorniMancanti(s.data))}</span> (${dataLeggibile(s.data)})</li>`).join('');
  if (!$('dialogAvviso').open) $('dialogAvviso').showModal();

  // Notifica del telefono (se l'hai attivata)
  if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) {
    const testo = vicine.map((s) => `${s.nome}: ${quando(giorniMancanti(s.data)).toLowerCase()}`).join('\n');
    navigator.serviceWorker.ready
      .then((reg) => reg.showNotification('⚠️ Scadenze in arrivo', { body: testo, icon: 'icon-192.png', tag: 'scadenze' }))
      .catch(() => {});
  }
}

function aggiornaPulsanteNotifiche() {
  const b = $('btnNotifiche');
  if (!('Notification' in window)) { b.textContent = 'Notifiche non supportate da questo browser'; b.disabled = true; return; }
  if (Notification.permission === 'granted') { b.textContent = '✓ Notifiche attive'; b.disabled = true; }
  else if (Notification.permission === 'denied') { b.textContent = 'Notifiche bloccate: riattivale dalle impostazioni del browser'; b.disabled = true; }
}

// ================================================================
//  Collegamento al foglio Google (per le email)
// ================================================================
function leggiCollegamento() {
  try { return JSON.parse(localStorage.getItem(CHIAVE_EMAIL)) || {}; } catch { return {}; }
}

function scriviStatoEmail(testo) { $('statoEmail').textContent = testo; }

// Manda al foglio Google l'elenco aggiornato delle scadenze
async function inviaAlFoglioGoogle(azione = 'salva') {
  const c = leggiCollegamento();
  if (!c.url) return null;
  try {
    const risposta = await fetch(c.url, {
      method: 'POST',
      body: JSON.stringify({ azione, chiave: c.chiave, scadenze }), // testo semplice: niente blocchi del browser
    });
    const r = await risposta.json();
    if (!r.ok) throw new Error(r.errore || 'risposta non valida');
    const ora = new Date().toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    scriviStatoEmail(`✓ Attivi: le email arrivano a ${r.email || 'il tuo indirizzo Google'}. Ultimo aggiornamento: ${ora}.`);
    return r;
  } catch (err) {
    scriviStatoEmail(`⚠️ Collegamento non riuscito (${err.message}). Le scadenze verranno inviate al prossimo salvataggio con internet.`);
    return null;
  }
}

async function provaCollegamento() {
  const url = $('campoUrl').value.trim();
  const chiave = $('campoChiave').value.trim();
  if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(url)) {
    scriviStatoEmail("⚠️ L'indirizzo deve iniziare con https://script.google.com/macros/s/ e finire con /exec");
    return;
  }
  if (!chiave) { scriviStatoEmail('⚠️ Scrivi la chiave segreta scelta nello script'); return; }
  localStorage.setItem(CHIAVE_EMAIL, JSON.stringify({ url, chiave }));
  scriviStatoEmail('Prova in corso…');
  const r = await inviaAlFoglioGoogle('prova');
  if (r) alert(`Collegamento riuscito!\nTi ho mandato un'email di prova a ${r.email}.`);
}

function scollega() {
  if (!confirm('Scollegare gli avvisi via email?')) return;
  localStorage.removeItem(CHIAVE_EMAIL);
  $('campoUrl').value = '';
  $('campoChiave').value = '';
  scriviStatoEmail('Non attivi. Segui la guida "GUIDA-EMAIL" per collegare il tuo account Google.');
}

// ================================================================
//  Avvio (chiamato da app.js quando tutto è pronto)
// ================================================================
function avviaScadenze() {
  $('scadCategoria').innerHTML = CATEGORIE.map((c) => `<option value="${c.id}">${c.icona} ${c.nome}</option>`).join('');
  $('formScad').onsubmit = salvaScadenzaDaModulo;
  $('btnAnnullaScad').onclick = () => (scadInModifica ? eliminaScadenzaInModifica() : $('dialogScad').close());
  $('btnOkAvviso').onclick = () => $('dialogAvviso').close();
  $('btnVediScad').onclick = () => { $('dialogAvviso').close(); cambiaVista('vistaScad'); };

  $('elencoScad').onclick = (e) => {
    const paga = e.target.closest('.paga');
    if (paga) { segnaPagata(Number(paga.dataset.id)); return; }
    const voce = e.target.closest('.scad');
    if (voce) apriScadenza(Number(voce.dataset.id));
  };
  $('elencoPagate').onclick = (e) => {
    const b = e.target.closest('.elimina-scad');
    if (b && confirm('Eliminare questa voce dallo storico?')) {
      scadenze = scadenze.filter((x) => x.id !== Number(b.dataset.id));
      salvaScadenze();
      disegnaScadenze();
    }
  };

  $('btnNotifiche').onclick = async () => {
    await Notification.requestPermission();
    aggiornaPulsanteNotifiche();
    if (Notification.permission === 'granted') controllaAvvisi(true);
  };
  aggiornaPulsanteNotifiche();

  const c = leggiCollegamento();
  if (c.url) {
    $('campoUrl').value = c.url;
    $('campoChiave').value = c.chiave || '';
    scriviStatoEmail('✓ Collegamento impostato.');
  }
  $('btnProvaEmail').onclick = provaCollegamento;
  $('btnScollega').onclick = scollega;

  disegnaScadenze();
  controllaAvvisi();
  // Quando torni nell'app (magari il giorno dopo) ricontrolla
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { disegnaScadenze(); controllaAvvisi(); }
  });
}
