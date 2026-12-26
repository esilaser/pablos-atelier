/* Tasche, Gutschein und Kasse. */
starte('Tasche', () => {
  const ORT = 'pa-korb-1', t = $('tasche'), k = $('kasse');
  let korb = { posten: [], gutschein: '' }, stand = null, lauf = 0;
  const lade = () => { const g = Speicher.lies(ORT) || {}; korb = { posten: Kern.saeubere(g.posten, SHOP).posten, gutschein: typeof g.gutschein === 'string' ? g.gutschein.slice(0, 40) : '' }; };
  const daten = () => ({ posten: korb.posten.map(({ produkt, aussen, innen, menge }) => ({ produkt, aussen, innen, menge })), gutschein: korb.gutschein });
  const zeile = (name, wert, art = '') => `<div class="summe ${art}"><span>${esc(name)}</span><span>${esc(wert)}</span></div>`;

  function male(b) {
    stand = b;
    $('anz').textContent = b.posten.reduce((s, p) => s + p.menge, 0);
    const bild = p => `<img src="img/o/${esc(p.aussen)}-${esc(p.innen)}-schraeg.webp" alt="">`;
    $('tList').innerHTML = b.posten.map(p => `<div class="pos">${bild(p)}<div><b>${esc(p.name)}</b><br><span class="kl2">${esc(p.detail)}</span>
      <div class="stk"><button type="button" data-menge="-1" data-id="${esc(p.id)}" aria-label="Eins weniger">−</button><output>${p.menge}</output><button type="button" data-menge="1" data-id="${esc(p.id)}" aria-label="Eins mehr" ${p.menge >= p.hoechstmenge ? 'disabled' : ''}>+</button></div></div>
      <div class="rechtsb"><span>${euro(p.summe)}</span><button type="button" data-weg="${esc(p.id)}" aria-label="${esc(p.name)} entfernen">Entfernen</button></div></div>`).join('') || '<p class="leer">Noch leer. Such dir eine Farbe aus.</p>';
    const summen = zeile('Zwischensumme', euro(b.waren)) + (b.gutschein ? zeile(`Gutschein ${b.gutschein}`, b.rabatt ? '−' + euro(b.rabatt) : b.gutscheinText, 'rabatt') : '') + zeile('Versand', b.versand ? euro(b.versand) : 'kostenlos') + zeile('Gesamt', euro(b.gesamt), 'gesamt');
    $('tSummen').innerHTML = $('kSummen').innerHTML = b.posten.length ? summen : '';
    $('kList').innerHTML = b.posten.map(p => `<div class="pos">${bild(p)}<div><b>${esc(p.name)}</b><br><span class="kl2">${esc(p.detail)}, ${p.menge} × ${euro(p.einzel)}</span></div><span>${euro(p.summe)}</span></div>`).join('');
    const rest = SHOP.versand.freiAb == null || !b.versand ? 0 : SHOP.versand.freiAb - (b.waren - b.rabatt);
    melde($('tFrei'), rest > 0 ? `Noch ${euro(rest)} bis zum kostenlosen Versand.` : '');
    $('tUnten').hidden = !b.posten.length; $('gAus').hidden = !b.gutschein; $('gForm').hidden = Boolean(b.gutschein);
    if (b.posten[0]) $('kBild').src = `img/o/${b.posten[0].aussen}-${b.posten[0].innen}-schraeg.webp`;
    if (b.hinweis) melde($('tMeld'), b.hinweis);
  }
  // Zeigt sofort das eigene Ergebnis und holt dann den geprüften Stand vom Server
  async function rechne() {
    const nr = ++lauf; Speicher.schreib(ORT, daten()); melde($('tMeld'), ''); melde($('kMeld'), '');
    const ohne = Kern.berechne({ ...daten(), gutschein: '' }, SHOP);
    if (!korb.gutschein) { melde($('gMeld'), ''); return male(ohne); }
    if (!stand || !stand.gutschein) male(ohne);
    try {
      const b = await api('warenkorb', daten()); if (nr !== lauf) return;
      melde($('gMeld'), b.gutscheinMeldung || '');
      // Ein Code, der gerade nicht passt (z. B. Mindestwert), wird nicht weiter mitgeschleppt
      if (!b.gutschein) { korb.gutschein = ''; Speicher.schreib(ORT, daten()); }
      male(b);
    } catch (e) { if (nr === lauf) { male(ohne); melde($('gMeld'), e.message); } }
  }
  const setze = (id, menge) => { const p = korb.posten.find(p => p.id === id); if (!p) return; if (menge < 1) korb.posten = korb.posten.filter(x => x !== p); else p.menge = Math.min(menge, SHOP.produkte[p.produkt].hoechstmenge); return rechne(); };

  $('kauf').onclick = () => {
    korb.posten = Kern.saeubere([...korb.posten, { produkt: Produkt.art, aussen: Produkt.aussen, innen: Produkt.innen, menge: Produkt.menge }], SHOP).posten;
    Produkt.stueck(1); rechne(); t.showModal();
  };
  $('bagBtn').onclick = () => { rechne(); t.showModal(); };
  t.addEventListener('click', e => {
    const m = e.target.closest('[data-menge]'), w = e.target.closest('[data-weg]');
    if (m) { const id = m.dataset.id; setze(id, korb.posten.find(p => p.id === id).menge + Number(m.dataset.menge)); (t.querySelector(`[data-id="${CSS.escape(id)}"][data-menge="${m.dataset.menge}"]:not(:disabled)`) || t.querySelector('.zu')).focus(); }
    if (w) { setze(w.dataset.weg, 0); t.querySelector('.zu').focus(); }
  });
  $('gForm').onsubmit = e => { e.preventDefault(); const c = $('gCode').value.trim(); if (!c) return melde($('gMeld'), 'Bitte gib zuerst einen Code ein.'); korb.gutschein = c; einmal($('gKnopf'), 'Prüfe', rechne).then(() => { if (stand?.gutschein) $('gCode').value = ''; }); };
  $('gAus').onclick = () => { korb.gutschein = ''; stand = null; rechne(); };

  $('zurKasse').onclick = () => { t.close(); melde($('kMeld'), ''); k.showModal(); };
  $('kZurueck').onclick = () => { k.close(); t.showModal(); };
  $('zahlen').onclick = () => einmal($('zahlen'), 'Einen Moment', async () => {
    melde($('kMeld'), '');
    try { const a = await api('bestellen', { ...daten(), erwartet: stand.gesamt }); if (a.text) return melde($('kMeld'), a.text); location.href = a.url; await new Promise(r => setTimeout(r, 4000)); }
    catch (e) { const neu = e.daten?.warenkorb; if (neu) { korb.gutschein = neu.gutschein || ''; korb.posten = neu.posten.map(p => ({ ...p })); Speicher.schreib(ORT, daten()); male(neu); } melde($('kMeld'), e.message); }
  });
  $('kLiefer').textContent = `Lieferung in ${SHOP.versand.lieferzeit}. Adresse und Zahlungsart gibst du im nächsten Schritt bei Stripe ein.`;
  if (vorschauModus && typeof VORSCHAU !== 'undefined') melde($('kVorschau'), VORSCHAU.hinweis);
  for (const d of [t, k]) d.addEventListener('click', e => { if (e.target === d || e.target.closest('.zu')) d.close(); });
  // Zweiter Tab offen oder von der Zahlung zurück: Tasche neu einlesen
  addEventListener('storage', e => { if (e.key === ORT) { lade(); rechne(); } });
  addEventListener('pageshow', e => { if (e.persisted) { lade(); rechne(); } });
  lade(); rechne();
  if (location.hash === '#tasche') { history.replaceState(null, '', location.pathname); t.showModal(); }
}, () => { $('kauf').disabled = true; $('kauf').textContent = 'Bitte Seite neu laden'; });
