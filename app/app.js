// ================================================================
//  Le mie spese – logica dell'app
//  I dati restano salvati sul telefono (localStorage).
// ================================================================

// ---- Categorie: per aggiungerne una basta aggiungere una riga qui ----
// Le sottocategorie sono facoltative: si aggiungono con "sotto: [...]" come in Spesa alimentare.
const CATEGORIE = [
  { id: 'casa',        nome: 'Casa',             icona: '🏠' },
  { id: 'bollette',    nome: 'Bollette',         icona: '💡',
    sotto: [
      { id: 'luce',     nome: 'Luce' },
      { id: 'gas',      nome: 'Gas' },
      { id: 'acqua',    nome: 'Acqua' },
      { id: 'internet', nome: 'Internet e telefono' },
    ] },
  { id: 'alimentari',  nome: 'Spesa alimentare', icona: '🛒',
    sotto: [
      { id: 'supermercato', nome: 'Supermercato' },
      { id: 'ristorante',   nome: 'Ristorante' },
      { id: 'bar',          nome: 'Bar' },
    ] },
  { id: 'trasporti',   nome: 'Auto e trasporti', icona: '🚗',
    sotto: [
      { id: 'carburante',    nome: 'Carburante' },
      { id: 'manutenzione',  nome: 'Manutenzione' },
      { id: 'assicurazione', nome: 'Assicurazione e bollo' },
      { id: 'parcheggi',     nome: 'Parcheggi e pedaggi' },
    ] },
  { id: 'salute',      nome: 'Salute',           icona: '💊' },
  { id: 'abbonamenti', nome: 'Abbonamenti',      icona: '📺' },
  { id: 'svago',       nome: 'Svago',            icona: '🎉' },
  { id: 'animali',     nome: 'Spesa per animali', icona: '🐾',
    sotto: [
      { id: 'cibo',        nome: 'Cibo e snack' },
      { id: 'veterinario', nome: 'Veterinario e cure' },
      { id: 'varie',       nome: 'Varie' },
    ] },
  { id: 'tasse',       nome: 'Tasse e imposte',  icona: '🧾' },
  { id: 'altro',       nome: 'Altro',            icona: '📦' },
];
const CHIAVE_DATI = 'spese-v1';

// ---- Stato dell'app ----
let spese = carica();               // [{id, importo (centesimi), categoria, sottocategoria, data 'AAAA-MM-GG', nota}]
let meseScelto = meseDi(oggiISO()); // 'AAAA-MM'
let filtro = 'tutte';               // 'tutte', 'alimentari' oppure 'alimentari/bar'

// ---- Strumenti ----
const $ = (id) => document.getElementById(id);
const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', useGrouping: 'always' });
const fmt = (cent) => euro.format(cent / 100);
const fmtBreve = (cent) => {
  const e = cent / 100;
  return e >= 1000 ? (e / 1000).toLocaleString('it-IT', { maximumFractionDigits: 1 }) + 'k' : Math.round(e).toString();
};
function oggiISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function meseDi(dataISO) { return dataISO.slice(0, 7); }
function spostaMese(mese, delta) {
  const [a, m] = mese.split('-').map(Number);
  const d = new Date(a, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
function nomeMese(mese, breve = false) {
  const [a, m] = mese.split('-').map(Number);
  return new Date(a, m - 1, 1).toLocaleDateString('it-IT', breve ? { month: 'short' } : { month: 'long', year: 'numeric' });
}
function categoria(id) { return CATEGORIE.find((c) => c.id === id) || CATEGORIE[CATEGORIE.length - 1]; }
function sottocategoria(catId, sottoId) {
  return (categoria(catId).sotto || []).find((x) => x.id === sottoId) || null;
}
function passaFiltro(s) {
  if (filtro === 'tutte') return true;
  const [cat, sotto] = filtro.split('/');
  return s.categoria === cat && (!sotto || s.sottocategoria === sotto);
}
function nomeFiltro() {
  const [cat, sotto] = filtro.split('/');
  return sotto ? sottocategoria(cat, sotto).nome : categoria(cat).nome;
}
function speseDelMese(mese) { return spese.filter((s) => meseDi(s.data) === mese); }
function somma(lista) { return lista.reduce((t, s) => t + s.importo, 0); }
function escapeHTML(t) { return t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

// ---- Salvataggio ----
function carica() {
  try { return JSON.parse(localStorage.getItem(CHIAVE_DATI)) || []; }
  catch { return []; }
}
function salva() { localStorage.setItem(CHIAVE_DATI, JSON.stringify(spese)); }

// ================================================================
//  Disegno delle schermate
// ================================================================
let vistaCorrente = 'vistaSpese';

function aggiornaTutto() {
  $('titoloMese').textContent = vistaCorrente === 'vistaScad' ? 'Scadenze' : nomeMese(meseScelto);
  disegnaElenco();
  disegnaStatistiche();
  disegnaScadenze();
}

function disegnaElenco() {
  let lista = speseDelMese(meseScelto);
  lista = lista.filter(passaFiltro);
  lista.sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);

  $('etichettaTotale').textContent = filtro === 'tutte'
    ? 'Totale del mese'
    : `Totale ${nomeFiltro().toLowerCase()}`;
  $('totaleMese').textContent = fmt(somma(lista));
  $('vuoto').style.display = lista.length ? 'none' : 'block';

  let html = '';
  let giornoCorrente = '';
  for (const s of lista) {
    if (s.data !== giornoCorrente) {
      giornoCorrente = s.data;
      const [a, m, g] = s.data.split('-').map(Number);
      const etichetta = new Date(a, m - 1, g).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
      html += `<li class="giorno">${etichetta}</li>`;
    }
    const c = categoria(s.categoria);
    const sc = sottocategoria(s.categoria, s.sottocategoria);
    html += `
      <li class="spesa modificabile" data-id="${s.id}" title="Tocca per modificare">
        <span class="icona" aria-hidden="true">${c.icona}</span>
        <div class="info">
          <div class="cat">${sc ? sc.nome : c.nome}</div>
          ${sc || s.nota ? `<div class="nota">${[sc ? c.nome : '', escapeHTML(s.nota || '')].filter(Boolean).join(' · ')}</div>` : ''}
        </div>
        <span class="importo">${fmt(s.importo)}</span>
        <button class="elimina" data-id="${s.id}" aria-label="Elimina spesa">✕</button>
      </li>`;
  }
  if (lista.length) html += '<li class="suggerimento">Tocca una spesa per modificarla</li>';
  $('elencoSpese').innerHTML = html;
}

function disegnaStatistiche() {
  const delMese = speseDelMese(meseScelto);
  const totale = somma(delMese);
  const totalePrec = somma(speseDelMese(spostaMese(meseScelto, -1)));
  $('statTotale').textContent = fmt(totale);

  // Confronto con il mese precedente
  let confronto = '';
  if (totalePrec > 0 && totale > 0) {
    const diff = Math.round(((totale - totalePrec) / totalePrec) * 100);
    if (diff > 0) confronto = `<span class="su">▲ ${diff}%</span> rispetto al mese prima`;
    else if (diff < 0) confronto = `<span class="giu">▼ ${Math.abs(diff)}%</span> rispetto al mese prima`;
    else confronto = 'Uguale al mese prima';
  }
  $('statConfronto').innerHTML = confronto;

  // Barre per categoria (dalla più alta alla più bassa)
  const perCat = CATEGORIE
    .map((c) => ({ c, tot: somma(delMese.filter((s) => s.categoria === c.id)) }))
    .filter((x) => x.tot > 0)
    .sort((a, b) => b.tot - a.tot);
  const max = perCat.length ? perCat[0].tot : 0;
  const riga = (nome, tot, classe = '') => `
        <div class="riga-cat ${classe}">
          <span class="nome">${nome}</span>
          <span class="valore">${fmt(tot)}<small>${Math.round((tot / totale) * 100)}%</small></span>
          <div class="binario"><div class="barra" style="width:${(tot / max) * 100}%"></div></div>
        </div>`;
  $('graficoCategorie').innerHTML = perCat.length
    ? perCat.map(({ c, tot }) => {
        let html = riga(`${c.icona} ${c.nome}`, tot);
        if (c.sotto) {
          // Dettaglio delle sottocategorie, dalla più alta alla più bassa
          const spCat = delMese.filter((s) => s.categoria === c.id);
          const voci = c.sotto
            .map((sc) => ({ nome: sc.nome, tot: somma(spCat.filter((s) => s.sottocategoria === sc.id)) }))
            .concat([{ nome: 'Non specificata', tot: somma(spCat.filter((s) => !sottocategoria(c.id, s.sottocategoria))) }])
            .filter((x) => x.tot > 0)
            .sort((a, b) => b.tot - a.tot);
          html += voci.map((v) => riga(v.nome, v.tot, 'sotto-riga')).join('');
        }
        return html;
      }).join('')
    : '<p class="nota">Nessuna spesa in questo mese.</p>';

  // Colonne degli ultimi 6 mesi (il mese scelto è l'ultimo)
  const mesi = [];
  for (let i = 5; i >= 0; i--) {
    const m = spostaMese(meseScelto, -i);
    mesi.push({ m, tot: somma(speseDelMese(m)) });
  }
  const maxM = Math.max(...mesi.map((x) => x.tot), 1);
  $('graficoMesi').innerHTML = mesi.map(({ m, tot }) => `
    <button class="col ${m === meseScelto ? 'scelto' : ''}" data-mese="${m}"
            aria-label="${nomeMese(m)}: ${fmt(tot)}" title="${nomeMese(m)}: ${fmt(tot)}">
      <span class="val">${tot ? fmtBreve(tot) + ' €' : ''}</span>
      <span class="barra" style="height:${(tot / maxM) * 85}%"></span>
    </button>`).join('');
  let etichette = $('graficoMesi').nextElementSibling;
  if (!etichette || !etichette.classList.contains('etichette-mesi')) {
    etichette = document.createElement('div');
    etichette.className = 'etichette-mesi';
    $('graficoMesi').after(etichette);
  }
  etichette.innerHTML = mesi.map(({ m }) =>
    `<span class="${m === meseScelto ? 'scelto' : ''}">${nomeMese(m, true).replace('.', '')}</span>`).join('');
}

// ================================================================
//  Azioni dell'utente
// ================================================================
function riempiMenuCategorie() {
  const opzioni = CATEGORIE.map((c) => `<option value="${c.id}">${c.icona} ${c.nome}</option>`).join('');
  // Nel filtro le sottocategorie compaiono sotto la loro categoria
  const opzioniFiltro = CATEGORIE.map((c) =>
    `<option value="${c.id}">${c.icona} ${c.nome}</option>` +
    (c.sotto || []).map((sc) => `<option value="${c.id}/${sc.id}">    ↳ ${sc.nome}</option>`).join('')
  ).join('');
  $('filtroCategoria').innerHTML = `<option value="tutte">Tutte le categorie</option>${opzioniFiltro}`;
  $('campoCategoria').innerHTML = opzioni;
}

// Mostra il menu delle sottocategorie solo se la categoria scelta ne ha
function aggiornaMenuSotto(valore = '') {
  const c = categoria($('campoCategoria').value);
  $('rigaSotto').hidden = !c.sotto;
  $('campoSotto').innerHTML = '<option value="">— Non specificata —</option>' +
    (c.sotto || []).map((sc) => `<option value="${sc.id}">${sc.nome}</option>`).join('');
  $('campoSotto').value = valore;
}

// dettata = { frase, importo, categoria, data, nota } quando la spesa arriva dalla voce
let spesaInModifica = null; // id della spesa aperta in modifica (null = nuova spesa)

// Apre il modulo con i dati di una spesa già inserita, per correggerla
function apriModificaSpesa(id) {
  const s = spese.find((x) => x.id === id);
  if (!s) return;
  $('formSpesa').reset();
  spesaInModifica = id;
  $('erroreForm').textContent = '';
  $('titoloDialog').textContent = 'Modifica spesa';
  $('fraseDettata').hidden = true;
  $('campoImporto').value = (s.importo / 100).toFixed(2).replace('.', ',');
  $('campoCategoria').value = s.categoria;
  aggiornaMenuSotto(s.sottocategoria || '');
  $('campoData').value = s.data;
  $('campoNota').value = s.nota || '';
  $('dialogSpesa').showModal();
  $('campoImporto').select(); // l'importo è già selezionato: basta scrivere quello giusto
}

function apriNuovaSpesa(dettata) {
  spesaInModifica = null;
  $('formSpesa').reset();
  $('erroreForm').textContent = '';
  // Se stai guardando un mese passato, propone una data di quel mese
  $('campoData').value = meseDi(oggiISO()) === meseScelto ? oggiISO() : `${meseScelto}-01`;
  const [filtroCat, filtroSotto] = filtro.split('/');
  if (filtro !== 'tutte') $('campoCategoria').value = filtroCat;
  aggiornaMenuSotto(filtroSotto || '');

  const daVoce = dettata && typeof dettata.frase === 'string';
  $('titoloDialog').textContent = daVoce ? 'Controlla e salva' : 'Nuova spesa';
  $('fraseDettata').hidden = !daVoce;
  if (daVoce) {
    $('fraseDettata').textContent = `«${dettata.frase}»`;
    if (dettata.importo) $('campoImporto').value = dettata.importo.toFixed(2).replace('.', ',');
    if (dettata.categoria) {
      $('campoCategoria').value = dettata.categoria;
      aggiornaMenuSotto(dettata.sottocategoria || '');
    }
    $('campoData').value = dettata.data;
    $('campoNota').value = dettata.nota;
    if (!dettata.importo) $('erroreForm').textContent = "Non ho capito l'importo: scrivilo tu.";
  }
  $('dialogSpesa').showModal();
  if (!daVoce || !dettata.importo) $('campoImporto').focus();
}

// ================================================================
//  Dettatura vocale (usa il riconoscimento vocale del telefono)
// ================================================================
const Riconoscimento = window.SpeechRecognition || window.webkitSpeechRecognition;
let ascoltatore = null;

function avviaDettatura() {
  if (!Riconoscimento) return;
  ascoltatore = new Riconoscimento();
  ascoltatore.lang = 'it-IT';
  ascoltatore.interimResults = true;   // mostra le parole mentre parli
  ascoltatore.maxAlternatives = 1;
  let fraseFinale = '';
  let ultimoTesto = ''; // ultima versione sentita, anche se non ancora "definitiva"
  let errore = false;

  $('testoAscoltato').textContent = "Di' per esempio: «25 euro di benzina ieri»";
  $('pannelloAscolto').hidden = false;

  ascoltatore.onresult = (e) => {
    // Su Android Chrome l'elenco dei risultati contiene la stessa frase ripetuta mentre cresce
    // ("25", "25 euro", "25 euro di benzina"): va presa solo l'ultima versione, non incollate tutte.
    const ultimo = e.results[e.results.length - 1];
    ultimoTesto = ultimo[0].transcript.trim();
    if (ultimo.isFinal) fraseFinale = ultimoTesto;
    $('testoAscoltato').textContent = ultimoTesto;
  };
  ascoltatore.onerror = (e) => {
    errore = true;
    const messaggi = {
      'not-allowed': 'Il microfono è bloccato per questa app.\n\nIn Chrome: tocca il lucchetto accanto all\'indirizzo → Autorizzazioni → Microfono → Consenti.\nControlla anche Impostazioni del telefono → App → Chrome → Autorizzazioni → Microfono.',
      'service-not-allowed': 'Il servizio di riconoscimento vocale di Google non è disponibile.\n\nControlla che l\'app "Google" sia installata e aggiornata (Play Store) e che la lingua della voce sia l\'italiano.',
      'no-speech': 'Non ho sentito nulla. Tocca 🎤 e parla subito dopo il segnale.',
      'network': 'Il riconoscimento vocale ha bisogno di internet. Controlla la connessione.',
      'audio-capture': 'Il microfono non risponde: forse lo sta usando un\'altra app (chiamata, registratore…).',
      'language-not-supported': 'Il riconoscimento vocale in italiano non è disponibile su questo telefono.',
    };
    if (e.error !== 'aborted') alert(messaggi[e.error] || 'Errore del riconoscimento vocale: ' + e.error);
  };
  ascoltatore.onend = () => {
    $('pannelloAscolto').hidden = true;
    ascoltatore = null;
    // Alcuni telefoni chiudono l'ascolto senza segnare la frase come definitiva: usa l'ultima sentita
    const frase = (fraseFinale || (errore ? '' : ultimoTesto)).trim();
    if (frase) apriNuovaSpesa({ frase, ...interpretaFrase(frase) });
  };
  ascoltatore.start();
}

function fermaDettatura() {
  if (ascoltatore) { ascoltatore.onend = null; ascoltatore.abort(); ascoltatore = null; }
  $('pannelloAscolto').hidden = true;
}

function salvaNuovaSpesa(ev) {
  ev.preventDefault();
  const testo = $('campoImporto').value.trim().replace(/\s|€/g, '').replace(',', '.');
  const valore = Number(testo);
  if (!testo || isNaN(valore) || valore <= 0) {
    $('erroreForm').textContent = 'Scrivi un importo valido, ad esempio 12,50';
    return;
  }
  if (!$('campoData').value) {
    $('erroreForm').textContent = 'Scegli una data';
    return;
  }
  const dati = {
    importo: Math.round(valore * 100),
    categoria: $('campoCategoria').value,
    sottocategoria: $('rigaSotto').hidden ? '' : $('campoSotto').value,
    data: $('campoData').value,
    nota: $('campoNota').value.trim(),
  };
  const esistente = spese.find((x) => x.id === spesaInModifica);
  if (esistente) Object.assign(esistente, dati); // modifica: aggiorna la spesa esistente
  else spese.push({ id: Date.now(), ...dati });  // nuova spesa
  spesaInModifica = null;
  salva();
  meseScelto = meseDi($('campoData').value);
  $('dialogSpesa').close();
  aggiornaTutto();
}

function cambiaVista(idVista) {
  document.querySelectorAll('.vista').forEach((v) => v.classList.toggle('attiva', v.id === idVista));
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('attiva', t.dataset.vista === idVista));
  vistaCorrente = idVista;
  $('btnAggiungi').style.display = idVista === 'vistaStat' ? 'none' : '';
  $('btnAggiungi').setAttribute('aria-label', idVista === 'vistaScad' ? 'Aggiungi scadenza' : 'Aggiungi spesa');
  $('btnVoce').style.display = idVista === 'vistaSpese' ? '' : 'none';
  // Le frecce del mese non servono nelle scadenze
  $('mesePrec').style.visibility = $('meseSucc').style.visibility = idVista === 'vistaScad' ? 'hidden' : '';
  aggiornaTutto();
  window.scrollTo(0, 0);
}

// ---- Collegamento dei pulsanti ----
riempiMenuCategorie();
$('mesePrec').onclick = () => { meseScelto = spostaMese(meseScelto, -1); aggiornaTutto(); };
$('meseSucc').onclick = () => { meseScelto = spostaMese(meseScelto, 1); aggiornaTutto(); };
$('filtroCategoria').onchange = (e) => { filtro = e.target.value; disegnaElenco(); };
$('btnAggiungi').onclick = () => (vistaCorrente === 'vistaScad' ? apriScadenza() : apriNuovaSpesa());
$('btnVoce').hidden = !Riconoscimento; // il microfono appare solo se il browser lo supporta
$('btnVoce').onclick = avviaDettatura;
$('btnStopVoce').onclick = fermaDettatura;
$('btnAnnulla').onclick = () => $('dialogSpesa').close();
$('campoCategoria').onchange = () => aggiornaMenuSotto();
$('formSpesa').onsubmit = salvaNuovaSpesa;
document.querySelectorAll('.tab').forEach((t) => { t.onclick = () => cambiaVista(t.dataset.vista); });

$('elencoSpese').onclick = (e) => {
  const btn = e.target.closest('.elimina');
  if (!btn) {
    // Tocco sulla spesa (non sulla ✕): apre la modifica
    const voce = e.target.closest('.spesa');
    if (voce) apriModificaSpesa(Number(voce.dataset.id));
    return;
  }
  const s = spese.find((x) => x.id === Number(btn.dataset.id));
  const sc = s && sottocategoria(s.categoria, s.sottocategoria);
  if (s && confirm(`Eliminare la spesa "${sc ? sc.nome : categoria(s.categoria).nome}" di ${fmt(s.importo)}?`)) {
    spese = spese.filter((x) => x !== s);
    salva();
    aggiornaTutto();
  }
};
$('graficoMesi').onclick = (e) => {
  const col = e.target.closest('.col');
  if (col) { meseScelto = col.dataset.mese; aggiornaTutto(); }
};

// ---- Funzionamento offline (service worker) ----
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js');
}

aggiornaTutto();
avviaScadenze();
