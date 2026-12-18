// GPSR Klaar checker: answers fill the sticker and give a verdict. Nothing leaves the browser.
(function () {
  const form = document.getElementById('checker');
  const result = document.getElementById('result');
  const src = document.getElementById('sticker');
  const copy = src.cloneNode(true);
  copy.removeAttribute('id'); copy.removeAttribute('aria-live'); copy.querySelector('.stamp').removeAttribute('id');
  document.getElementById('follow').appendChild(copy);
  const stamps = document.querySelectorAll('.stamp');
  const repSet = document.getElementById('q-rep');
  const CAT = { huis: 'Huis en keuken', sport: 'Sport en vrije tijd', textiel: 'Textiel en accessoires', special: 'Eigen regels' };
  let lastVerdict = '';

  const val = (n) => (form.querySelector(`input[name="${n}"]:checked`) || {}).value;
  function setField(key, state, text) {
    document.querySelectorAll(`.f[data-key="${key}"]`).forEach((f) => {
      f.classList.remove('is-ok', 'is-missing', 'is-na');
      if (state) f.classList.add('is-' + state);
      f.querySelector('dd').textContent = text;
    });
  }

  function update() {
    const a = { cat: val('cat'), eu: val('eu'), maker: val('maker'), rep: val('rep'), id: val('id'), warn: val('warn') };
    const repNeeded = a.eu !== 'in';
    repSet.disabled = a.eu === 'in';

    const missing = [];
    if (a.cat) setField('cat', a.cat === 'special' ? 'missing' : 'ok', CAT[a.cat]); else setField('cat', null, '?');
    if (a.maker) {
      setField('maker', a.maker === 'no' ? 'missing' : 'ok', a.maker === 'no' ? 'ONTBREEKT' : 'Aanwezig');
      setField('contact', a.maker === 'yes' ? 'ok' : 'missing', a.maker === 'yes' ? 'Aanwezig' : 'ONTBREEKT');
      if (a.maker === 'no') missing.push('naam van de fabrikant');
      if (a.maker !== 'yes') missing.push('postadres en e-mail of contactlink van de fabrikant');
    } else { setField('maker', null, '?'); setField('contact', null, '?'); }
    if (a.eu === 'in') setField('eu', 'na', 'Niet nodig');
    else if (a.rep) {
      setField('eu', a.rep === 'yes' ? 'ok' : 'missing', a.rep === 'yes' ? 'Aanwezig' : 'ONTBREEKT');
      if (a.rep !== 'yes') missing.push('EU-verantwoordelijke (naam, adres, e-mail)');
    } else setField('eu', null, '?');
    if (a.id) { setField('id', a.id === 'yes' ? 'ok' : 'missing', a.id === 'yes' ? 'Aanwezig' : 'ONTBREEKT'); if (a.id !== 'yes') missing.push('productidentificatie (type, batch of EAN plus foto)'); }
    else setField('id', null, '?');
    if (a.warn) {
      setField('warn', a.warn === 'yes' ? 'ok' : 'missing', a.warn === 'yes' ? 'Aanwezig' : a.warn === 'en' ? 'NIET IN HET NL' : 'ONTBREEKT');
      if (a.warn !== 'yes') missing.push('waarschuwingen en veiligheidsinformatie in het Nederlands');
    } else setField('warn', null, '?');

    const needed = ['cat', 'eu', 'maker', 'id', 'warn'].concat(repNeeded ? ['rep'] : []);
    const done = needed.every((k) => a[k]);
    if (!done) {
      stamps.forEach((s) => { s.hidden = true; });
      result.innerHTML = '<p class="muted">Nog ' + needed.filter((k) => !a[k]).length + ' vraag of vragen te gaan.</p>';
      lastVerdict = '';
      return;
    }

    let html, verdict;
    if (a.cat === 'special') {
      verdict = 'special';
      html = '<h3>Eigen regels</h3><p>Producten met stekker, batterij of led, en speelgoed, babyartikelen, cosmetica, voeding, kaarsen en medische producten vallen onder extra Europese regels. Daar nemen we geen opdrachten voor aan. Vraag een specialist of je leverancier om de verplichte documenten.</p>';
      showStamp('bad', 'SPECIALIST');
    } else if (missing.length) {
      verdict = 'missing:' + missing.length;
      html = '<h3 class="bad">' + missing.length + ' ' + (missing.length === 1 ? 'punt ontbreekt' : 'punten ontbreken') + '</h3>' +
        '<p>Hiermee loop je het risico dat bol dit artikel offline haalt of niet online zet:</p><ul>' +
        missing.map((m) => '<li>' + m + '</li>').join('') + '</ul>' +
        (a.rep && a.rep !== 'yes' && a.eu !== 'in' ? '<p class="small">Een EU-verantwoordelijke kunnen wij niet zijn. Vaak is het de importeur, soms ben jij dat zelf. Wij leggen uit welke route bij jou past.</p>' : '') +
        '<a class="btn btn-dark" href="#contact">Laat ons het invullen, eerste product gratis</a>';
      showStamp('bad', 'OFFLINE?');
    } else {
      verdict = 'ok';
      html = '<h3 class="ok">Dit product lijkt compleet</h3><p>Op basis van je antwoorden heb je alles wat bol vraagt. Check wel of de gegevens ook echt in bol zijn ingevuld, en of je andere producten net zo compleet zijn.</p><a class="btn btn-dark" href="#contact">Laat je hele assortiment nakijken</a>';
      showStamp('ok', 'KLAAR');
    }
    result.innerHTML = html;
    lastVerdict = verdict;
    window.gpsrSummary = missing.length ? 'Ontbreekt: ' + missing.join('; ') : verdict === 'ok' ? 'Lijkt compleet' : 'Categorie met eigen regels';
  }

  function showStamp(kind, text) {
    stamps.forEach((stamp) => {
      if (stamp.textContent === text && !stamp.hidden) return;
      stamp.hidden = true; void stamp.offsetWidth;
      stamp.className = 'stamp ' + kind; stamp.textContent = text; stamp.hidden = false;
    });
  }

  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  update();

  // Order form: builds a mail the visitor sends themselves.
  const order = document.getElementById('order');
  const msg = document.getElementById('order-msg');
  order.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    [['o-name', 'e-name'], ['o-ean', 'e-ean']].forEach(([id, err]) => {
      const el = document.getElementById(id); const bad = !el.value.trim();
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      document.getElementById(err).hidden = !bad;
      if (bad && ok) { el.focus(); ok = false; }
    });
    if (!ok) return;
    const d = new FormData(order);
    const body = [
      'Naam: ' + d.get('name'),
      'Winkel op bol: ' + (d.get('shop') || '-'),
      'Aantal producten: ' + d.get('products'),
      'Eerste product (EAN of link): ' + d.get('ean'),
      'Uitslag van de check: ' + (window.gpsrSummary || 'niet ingevuld'),
      '',
      'Ik stuur foto\'s van etiket en handleiding mee als bijlage.',
    ].join('\n');
    const href = 'mailto:manudigital.company@gmail.com?subject=' + encodeURIComponent('GPSR Klaar: ' + d.get('products')) + '&body=' + encodeURIComponent(body);
    window.location.href = href;
    msg.textContent = 'Je mailprogramma opent nu. Gebeurt er niks? Mail dan direct naar manudigital.company@gmail.com.';
  });

  // Address validator: checks bol's stated parts of a manufacturer address and contact.
  const COUNTRIES = /\b(nederland|netherlands|belgi[eë]|belgium|deutschland|duitsland|germany|france|frankrijk|china|prc|hong kong|italy|itali[eë]|spain|spanje|poland|polen|united kingdom|uk|usa|united states|turkey|turkije|taiwan|vietnam|india|portugal|austria|oostenrijk|denmark|sweden|czech|ireland|luxembourg)\b/i;
  const valForm = document.getElementById('val');
  const out = document.getElementById('val-out');
  valForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('v-name').value.trim();
    const addr = document.getElementById('v-addr').value.trim();
    const contact = document.getElementById('v-contact').value.trim();
    const checks = [
      ['Naam ingevuld', name.length > 1],
      ['Straat met huisnummer', /[A-Za-z\u00C0-\u024F].*\d+|\d+.*[A-Za-z\u00C0-\u024F]{3,}/.test(addr) && /\d/.test(addr)],
      ['Postcode', /\b\d{4}\s?[A-Z]{2}\b/i.test(addr) || /\b\d{5,6}\b/.test(addr) || /\b[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}\b/i.test(addr)],
      ['Plaats', addr.split(/[\n,]/).filter((p) => /[A-Za-z\u00C0-\u024F]{3,}/.test(p)).length >= 2],
      ['Land genoemd', COUNTRIES.test(addr)],
    ];
    let contactOk = false, contactMsg = 'E-mail of directe contactlink';
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) contactOk = true;
    else if (/^https?:\/\/[^\s]+\/[^\s]*(contact|support|service|klantenservice|kontakt)/i.test(contact)) contactOk = true;
    else if (/^(https?:\/\/)?(www\.)?[^\s\/]+\.[a-z]{2,}\/?$/i.test(contact)) contactMsg = 'Alleen een algemene website, dat telt niet';
    checks.push([contactMsg, contactOk]);
    out.innerHTML = checks.map(([t, ok]) => '<li class="' + (ok ? 'ok' : 'bad') + '">' + t + '</li>').join('') +
      '<li>' + (checks.every((c) => c[1]) ? 'Ziet er compleet uit. Zit de fabrikant buiten de EU? Vul dan ook de EU-verantwoordelijke in.' : 'Vul aan wat rood is, of laat het ons doen.') + '</li>';
  });
})();
