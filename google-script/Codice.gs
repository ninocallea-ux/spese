/**
 * Le mie spese – Avvisi scadenze via email
 * ----------------------------------------------------------------
 * Questo script vive dentro un tuo Foglio Google. Fa tre cose:
 *  1. riceve dall'app l'elenco delle scadenze e lo scrive nel foglio "Scadenze";
 *  2. ogni mattina controlla le scadenze;
 *  3. ti manda un'email quando una scadenza è a N giorni (preavviso) e il giorno stesso.
 * Le email partono dal tuo account Google e arrivano al tuo indirizzo Google.
 *
 * Come installarlo: vedi GUIDA-EMAIL.md nella cartella del progetto.
 */

// 1) CAMBIA QUESTA PAROLA con una tua (senza spazi). La scriverai anche nell'app.
const CHIAVE = 'CAMBIAMI';

// Non serve modificare nulla qui sotto.
const NOME_FOGLIO = 'Scadenze';
const FUSO = 'Europe/Rome';
const INTESTAZIONE = ['id', 'Cosa', 'Importo €', 'Scadenza', 'Si ripete (mesi)', 'Preavviso (giorni)', 'Categoria', 'Pagata', 'Pagata il'];

/** Da eseguire UNA volta: attiva il controllo automatico ogni mattina tra le 8 e le 9. */
function installa() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('controllaScadenze').timeBased().everyDays(1).atHour(8).inTimezone(FUSO).create();
  foglio_();
  Logger.log('Installazione completata. Le email arriveranno a: ' + Session.getEffectiveUser().getEmail());
}

/** L'app chiama questo indirizzo per inviare le scadenze. */
function doPost(e) {
  try {
    const dati = JSON.parse(e.postData.contents);
    if (CHIAVE === 'CAMBIAMI') return risposta_({ ok: false, errore: 'Nello script la CHIAVE è ancora CAMBIAMI' });
    if (dati.chiave !== CHIAVE) return risposta_({ ok: false, errore: 'Chiave segreta sbagliata' });

    if (Array.isArray(dati.scadenze)) scriviScadenze_(dati.scadenze);
    const email = Session.getEffectiveUser().getEmail();

    if (dati.azione === 'prova') {
      MailApp.sendEmail({
        to: email,
        subject: '✅ Le mie spese: avvisi email attivi',
        htmlBody: '<p>Il collegamento funziona.</p><p>Riceverai un\'email quando una scadenza si avvicina ' +
                  '(e il giorno stesso della scadenza).</p>',
      });
    }
    controllaScadenze(); // così una scadenza vicina appena inserita viene avvisata subito
    return risposta_({ ok: true, email: email });
  } catch (err) {
    return risposta_({ ok: false, errore: String(err.message || err) });
  }
}

/** Controlla le scadenze e manda le email necessarie (gira ogni mattina). */
function controllaScadenze() {
  const righe = leggiScadenze_();
  const memoria = PropertiesService.getScriptProperties();
  const oggi = Utilities.formatDate(new Date(), FUSO, 'yyyy-MM-dd');
  const daAvvisare = [];

  righe.forEach((s) => {
    if (s.pagata || !s.data) return;
    const giorni = differenzaGiorni_(oggi, s.data);
    // Avviso 1: entro il preavviso. Avviso 2: il giorno della scadenza.
    const tipi = [];
    if (giorni <= s.preavviso && giorni > 0) tipi.push('preavviso');
    if (giorni === 0) tipi.push('oggi');
    tipi.forEach((tipo) => {
      const chiaveMemoria = ['inviata', s.id, s.data, tipo].join('_');
      if (!memoria.getProperty(chiaveMemoria)) {
        daAvvisare.push({ s: s, giorni: giorni, chiave: chiaveMemoria });
      }
    });
  });

  if (!daAvvisare.length) return;

  const righeHtml = daAvvisare.map((x) => {
    const quando = x.giorni === 0 ? '<b style="color:#dc3c3d">scade OGGI</b>'
      : x.giorni === 1 ? '<b>scade domani</b>' : '<b>scade tra ' + x.giorni + ' giorni</b>';
    const importo = x.s.importo ? ' – ' + x.s.importo.toFixed(2).replace('.', ',') + ' €' : '';
    return '<li><b>' + escape_(x.s.nome) + '</b>' + importo + '<br>' + quando + ' (' + dataLeggibile_(x.s.data) + ')</li>';
  }).join('');

  const oggetto = daAvvisare.length === 1
    ? '⏰ Scadenza: ' + daAvvisare[0].s.nome + (daAvvisare[0].giorni === 0 ? ' (oggi)' : ' tra ' + daAvvisare[0].giorni + ' giorni')
    : '⏰ ' + daAvvisare.length + ' scadenze in arrivo';

  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    subject: oggetto,
    htmlBody: '<p>Promemoria dalle tue scadenze:</p><ul>' + righeHtml + '</ul>' +
              '<p style="color:#666">Quando hai pagato, segnala come pagata nell\'app (scheda Scadenze, pulsante ✓).</p>',
  });
  daAvvisare.forEach((x) => memoria.setProperty(x.chiave, oggi));
}

// ---------------------------------------------------------------- strumenti

function foglio_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let f = libro.getSheetByName(NOME_FOGLIO);
  if (!f) {
    f = libro.insertSheet(NOME_FOGLIO);
    f.getRange(1, 1, 1, INTESTAZIONE.length).setValues([INTESTAZIONE]).setFontWeight('bold');
    f.setFrozenRows(1);
  }
  return f;
}

function scriviScadenze_(lista) {
  const f = foglio_();
  if (f.getLastRow() > 1) f.getRange(2, 1, f.getLastRow() - 1, INTESTAZIONE.length).clearContent();
  if (!lista.length) return;
  const righe = lista.map((s) => [
    String(s.id), String(s.nome || ''), (Number(s.importo) || 0) / 100, String(s.data || ''),
    Number(s.ripeti) || 0, Number(s.preavviso) || 3, String(s.categoria || ''),
    s.pagata ? 'sì' : 'no', String(s.pagataIl || ''),
  ]);
  const zona = f.getRange(2, 1, righe.length, INTESTAZIONE.length);
  zona.setNumberFormat('@'); // tutto come testo, così le date restano AAAA-MM-GG
  zona.setValues(righe);
}

function leggiScadenze_() {
  const f = foglio_();
  if (f.getLastRow() < 2) return [];
  return f.getRange(2, 1, f.getLastRow() - 1, INTESTAZIONE.length).getDisplayValues().map((r) => ({
    id: r[0], nome: r[1], importo: Number(String(r[2]).replace(',', '.')) || 0, data: r[3],
    preavviso: Number(r[5]) || 3, pagata: r[7] === 'sì',
  }));
}

function differenzaGiorni_(daISO, aISO) {
  const a = daISO.split('-').map(Number);
  const b = aISO.split('-').map(Number);
  return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 86400000);
}

function dataLeggibile_(iso) {
  const p = iso.split('-').map(Number);
  const mesi = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  return p[2] + ' ' + mesi[p[1] - 1] + ' ' + p[0];
}

function escape_(t) {
  return String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function risposta_(oggetto) {
  return ContentService.createTextOutput(JSON.stringify(oggetto)).setMimeType(ContentService.MimeType.JSON);
}
