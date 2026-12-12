// ================================================================
//  Dettatura vocale: trasforma una frase in una spesa.
//  Esempi: "25 euro di benzina"  ·  "spesa al supermercato 43,50 ieri"
//          "bolletta della luce 80 euro il 5"  ·  "12 euro e 50 farmacia"  ·  "pizzeria 40 euro"
// ================================================================

// Parole chiave che fanno capire la categoria (tutte minuscole).
const PAROLE_CATEGORIA = {
  casa: ['casa', 'affitto', 'mutuo', 'condominio', 'arredamento', 'mobili', 'pulizie', 'ferramenta', 'idraulico', 'elettricista'],
  bollette: ['bolletta', 'bollette', 'luce', 'gas', 'acqua', 'telefono', 'cellulare', 'ricarica', 'internet', 'fibra', 'enel'],
  tasse: ['tasse', 'tassa', 'tari', 'rifiuti', 'imu', 'irpef', 'f24', 'canone', 'rai', 'multa', 'imposta', 'imposte', 'tributi', 'commercialista'],
  alimentari: ['alimentari', 'alimentare', 'pane', 'panetteria', 'frutta', 'verdura', 'carne', 'macelleria', 'pesce', 'latte', 'mercato'],
  trasporti: ['auto', 'macchina', 'benzina', 'gasolio', 'diesel', 'carburante', 'metano', 'gpl', 'rifornimento', 'treno', 'bus', 'autobus', 'metro', 'metropolitana',
              'biglietto', 'parcheggio', 'autostrada', 'pedaggio', 'telepass', 'meccanico', 'gommista', 'tagliando', 'bollo', 'assicurazione', 'taxi', 'moto'],
  salute: ['salute', 'farmacia', 'farmaci', 'medicine', 'medicina', 'medicinali', 'medico', 'dottore', 'dentista', 'visita', 'analisi', 'ticket', 'ottico', 'occhiali'],
  animali: ['animali', 'animale', 'cane', 'cani', 'gatto', 'gatti', 'cucciolo', 'micio', 'pesci', 'acquario', 'criceto', 'coniglio', 'uccellino'],
  abbonamenti: ['abbonamento', 'abbonamenti', 'netflix', 'spotify', 'palestra', 'disney', 'prime', 'dazn', 'sky', 'now', 'youtube', 'icloud', 'giornale'],
  svago: ['svago', 'cinema', 'concerto', 'teatro', 'regalo', 'vacanza', 'viaggio', 'hotel', 'libro', 'libri', 'gioco', 'giochi', 'discoteca'],
  altro: ['altro', 'varie'],
};

// Parole chiave delle sottocategorie ("categoria/sottocategoria"). Vengono controllate per prime.
const PAROLE_SOTTOCATEGORIA = {
  'alimentari/supermercato': ['supermercato', 'discount', 'coop', 'conad', 'esselunga', 'lidl', 'eurospin', 'carrefour', 'despar', 'pam',
                              'penny', 'md', 'aldi', 'iper', 'ipercoop', 'ipermercato', 'spesa'],
  'alimentari/ristorante':   ['ristorante', 'pizzeria', 'pizza', 'trattoria', 'osteria', 'sushi', 'cena', 'pranzo', 'kebab', 'hamburger',
                              'mcdonald', "mcdonald's", 'paninoteca', 'braceria', 'asporto', 'domicilio', 'glovo', 'deliveroo'],
  'alimentari/bar':          ['bar', 'caffè', 'caffe', 'caffetteria', 'colazione', 'aperitivo', 'cornetto', 'brioche', 'cappuccino', 'spritz',
                              'birra', 'gelato', 'gelateria', 'pasticceria'],
  'bollette/luce':           ['luce', 'elettricità', 'corrente', 'enel'],
  'bollette/gas':            ['gas', 'riscaldamento'],
  'bollette/acqua':          ['acqua', 'acquedotto'],
  'bollette/internet':       ['internet', 'fibra', 'adsl', 'wifi', 'telefono', 'cellulare', 'ricarica', 'tim', 'vodafone', 'wind', 'iliad', 'fastweb'],
  'trasporti/carburante':    ['benzina', 'gasolio', 'diesel', 'carburante', 'gpl', 'metano', 'rifornimento', 'pieno', 'distributore'],
  'trasporti/manutenzione':  ['meccanico', 'gommista', 'gomme', 'pneumatici', 'tagliando', 'revisione', 'carrozziere', 'carrozzeria',
                              'officina', 'lavaggio', 'autolavaggio', 'riparazione'],
  'trasporti/assicurazione': ['assicurazione', 'bollo', 'rca', 'polizza', 'kasko'],
  'animali/cibo':            ['crocchette', 'croccantini', 'scatolette', 'scatoletta', 'umido', 'mangime', 'pappa', 'snack', 'biscottini', 'ossi'],
  'animali/veterinario':     ['veterinario', 'veterinaria', 'vaccino', 'vaccinazione', 'antiparassitario', 'antipulci', 'vermifugo',
                              'sterilizzazione', 'microchip'],
  'animali/varie':           ['lettiera', 'sabbietta', 'guinzaglio', 'collare', 'cuccia', 'trasportino', 'tiragraffi', 'toelettatura',
                              'tolettatura', 'giochino', 'pettorina', 'pensione'],
  'trasporti/parcheggi':     ['parcheggio', 'parcheggi', 'sosta', 'autostrada', 'pedaggio', 'pedaggi', 'telepass', 'garage', 'strisce'],
};

const MESI_NOMI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const GIORNI_NOMI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];

// Numeri detti a parole (il riconoscimento di solito scrive le cifre, ma non sempre).
const NUMERI_PAROLE = {
  uno: 1, un: 1, una: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10,
  undici: 11, dodici: 12, tredici: 13, quattordici: 14, quindici: 15, sedici: 16, diciassette: 17, diciotto: 18,
  diciannove: 19, venti: 20, trenta: 30, quaranta: 40, cinquanta: 50, sessanta: 60, settanta: 70, ottanta: 80,
  novanta: 90, cento: 100, duecento: 200, trecento: 300, mille: 1000,
};

// Parole "di riempimento" da togliere dalla nota.
const PAROLE_VUOTE = new Set(['ho', 'speso', 'pagato', 'spesi', 'pagati', 'euro', 'eur', '€', 'centesimi', 'cent', 'di', 'del', 'della', 'dello', 'dei', 'delle',
  'per', 'al', 'alla', 'allo', 'ai', 'alle', 'a', 'il', 'lo', 'la', 'le', 'i', 'gli', 'un', 'una', 'uno', 'e', 'in', 'da', 'dal', 'dalla', 'con', 'oggi', 'ieri',
  'altro', "l'altro", 'altroieri', 'scorso', 'scorsa', 'fa', 'giorni', 'giorno', 'aggiungi', 'spesa', 'nuova', 'registra', 'segna', 'fatto', 'fatta', 'comprato', 'preso', 'sono', 'è']);

function dataISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Interpreta una frase dettata.
 * Restituisce { importo (euro, numero o null), categoria (id o null), data ('AAAA-MM-GG'), nota }.
 */
function interpretaFrase(frase, oggi = new Date()) {
  let t = ' ' + frase.toLowerCase().replace(/[!?;:]/g, ' ').replace(/\s+/g, ' ') + ' ';
  const risultato = { importo: null, categoria: null, sottocategoria: '', data: dataISO(oggi), nota: '' };

  // --- Data ---
  const giorno = (delta) => { const d = new Date(oggi); d.setDate(d.getDate() - delta); return d; };
  let m;
  if (/\b(l'altro ieri|l altro ieri|altro ieri|altroieri)\b/.test(t)) {
    risultato.data = dataISO(giorno(2));
    t = t.replace(/\b(l'altro ieri|l altro ieri|altro ieri|altroieri)\b/, ' ');
  } else if (/\bieri\b/.test(t)) {
    risultato.data = dataISO(giorno(1));
    t = t.replace(/\bieri\b/, ' ');
  } else if ((m = t.match(/\b(\d{1,2}|uno|due|tre|quattro|cinque|sei|sette) giorni fa\b/))) {
    risultato.data = dataISO(giorno(Number(m[1]) || NUMERI_PAROLE[m[1]]));
    t = t.replace(m[0], ' ');
  } else if ((m = t.match(new RegExp(`\\b(?:il |del |dal )?(\\d{1,2}|primo) (${MESI_NOMI.join('|')})\\b`)))) {
    const g = m[1] === 'primo' ? 1 : Number(m[1]);
    const mese = MESI_NOMI.indexOf(m[2]);
    let d = new Date(oggi.getFullYear(), mese, g);
    if (d > oggi) d = new Date(oggi.getFullYear() - 1, mese, g); // una data futura = anno scorso
    risultato.data = dataISO(d);
    t = t.replace(m[0], ' ');
  } else if ((m = t.match(/\b(?:il|del) (\d{1,2}|primo)\b(?! euro| €|[.,]\d)/))) {
    const g = m[1] === 'primo' ? 1 : Number(m[1]);
    if (g >= 1 && g <= 31) {
      let d = new Date(oggi.getFullYear(), oggi.getMonth(), g);
      if (d > oggi) d = new Date(oggi.getFullYear(), oggi.getMonth() - 1, g); // nel futuro = mese scorso
      risultato.data = dataISO(d);
      t = t.replace(m[0], ' ');
    }
  } else if ((m = t.match(new RegExp(`\\b(${GIORNI_NOMI.join('|')}|lunedi|martedi|mercoledi|giovedi|venerdi)( scorso)?(?= )`)))) {
    const nome = m[1].replace(/i$/, 'ì');
    const idx = GIORNI_NOMI.indexOf(GIORNI_NOMI.includes(m[1]) ? m[1] : nome);
    let delta = (oggi.getDay() - idx + 7) % 7;
    if (delta === 0) delta = 7; // "lunedì" detto di lunedì = quello scorso
    risultato.data = dataISO(giorno(delta));
    t = t.replace(m[0], ' ');
  }

  // --- Importo ---
  // 1) "12 euro e 50" / "12 e 50 euro" / "12 euro e 50 centesimi"
  m = t.match(/(\d+) (?:euro |€ )?e (\d{1,2})(?: centesimi| cent)?(?= |$)(?: euro| €)?/);
  if (m && (/euro|€/.test(m[0]) || /centesimi|cent/.test(m[0]))) {
    risultato.importo = Number(m[1]) + Number(m[2].padEnd(2, '0')) / 100;
    t = t.replace(m[0], ' ');
  } else {
    // 2) cifre: "43,50" "43.50" "43" "1.200" "€ 12"
    m = t.match(/(\d{1,3}(?:\.\d{3})+|\d+)(?:[,.](\d{1,2}))?(?!\d)/);
    if (m) {
      risultato.importo = Number(m[1].replace(/\./g, '')) + (m[2] ? Number(m[2].padEnd(2, '0')) / 100 : 0);
      t = t.replace(m[0], ' ');
    } else {
      // 3) a parole: "venti euro", "trenta cinque euro", "cento euro"
      const parole = Object.keys(NUMERI_PAROLE).join('|');
      m = t.match(new RegExp(`\\b((?:(?:${parole}) ?)+) ?(?:euro|€)\\b`));
      if (m) {
        risultato.importo = m[1].trim().split(' ').reduce((s, p) => s + (NUMERI_PAROLE[p] || 0), 0) || null;
        t = t.replace(m[0], ' ');
      }
    }
  }

  // --- Categoria ---
  // toglie gli articoli con apostrofo: "l'affitto" -> "affitto", "dell'acqua" -> "acqua"
  const parole = t.split(' ').filter(Boolean).map((p) => p.replace(/^(l|dell|all|dall|nell|sull|un|quest)['’]/, ''));
  // Prima le sottocategorie (più precise), poi le categorie. "spesa" da sola vale solo se non c'è altro.
  const cerca = (dizionario, saltaSpesa) => {
    for (const p of parole) {
      if (saltaSpesa && p === 'spesa') continue;
      for (const [chiave, lista] of Object.entries(dizionario)) {
        if (lista.includes(p)) return chiave;
      }
    }
    return null;
  };
  const trovata = cerca(PAROLE_SOTTOCATEGORIA, true) || cerca(PAROLE_CATEGORIA, true) || cerca(PAROLE_SOTTOCATEGORIA, false);
  if (trovata) {
    const [cat, sotto] = trovata.split('/');
    risultato.categoria = cat;
    risultato.sottocategoria = sotto || '';
  }
  // "cibo per il gatto": "cibo" da solo potrebbe essere per persone, quindi vale solo se si parla di animali
  if (risultato.categoria === 'animali' && !risultato.sottocategoria && parole.some((p) => ['cibo', 'mangiare'].includes(p))) {
    risultato.sottocategoria = 'cibo';
  }

  // --- Nota: le parole rimaste, senza riempitivi ---
  const nota = parole.filter((p) => !PAROLE_VUOTE.has(p) && !/^\d+$/.test(p)).join(' ').trim();
  risultato.nota = nota ? nota.charAt(0).toUpperCase() + nota.slice(1) : '';
  if (risultato.nota.length > 60) risultato.nota = risultato.nota.slice(0, 60);

  return risultato;
}
