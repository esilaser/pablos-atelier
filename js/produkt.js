/* Farbwahl, Ansicht und Stückzahl. */
const Produkt = { art: 'organizer', aussen: 'schwarz', innen: 'weiss', sicht: 'schraeg', menge: 1 };
starte('Farbwahl', () => {
  const w = SHOP.produkte.organizer, SICHT = { schraeg: 'Schräg', vorne: 'Vorne', oben: 'Oben' };
  const aussen = w.aussen.map(F).filter(f => f?.lieferbar);
  const punkt = (art, id, f, name, an) => `<button type="button" class="punkt" data-${art}="${esc(id)}" style="--c:${esc(f.hex)}" aria-label="${esc(name)}" title="${esc(name)}" aria-pressed="${an}"><i></i></button>`;
  const innenListe = a => w.innen.filter(i => i === 'gleich' ? !w.innen.includes(a) : F(i)?.lieferbar).map(i => ({ id: i, f: i === 'gleich' ? F(a) : F(i), name: i === 'gleich' ? 'Wie außen' : F(i).name }));

  Produkt.waehle = (a = Produkt.aussen, i = Produkt.innen) => {
    if (!aussen.some(f => f.id === a)) a = aussen[0]?.id;
    if (!a) return;
    if (i === 'gleich' && w.innen.includes(a)) i = a;
    const liste = innenListe(a); if (!liste.some(x => x.id === i)) i = liste[0].id;
    Object.assign(Produkt, { aussen: a, innen: i });
    $('kPunkte').innerHTML = aussen.map(f => punkt('aussen', f.id, f, f.name, f.id === a)).join('');
    $('iPunkte').innerHTML = liste.map(x => punkt('innen', x.id, x.f, x.name, x.id === i)).join('');
    $('kName').textContent = F(a).name; $('iName').textContent = liste.find(x => x.id === i).name;
    Film.zeige(a, i, Produkt.sicht);
  };
  const stueck = n => { Produkt.menge = cl(n, 1, w.hoechstmenge); $('menge').textContent = Produkt.menge; };
  Produkt.stueck = stueck;
  $('minus').onclick = () => stueck(Produkt.menge - 1); $('plus').onclick = () => stueck(Produkt.menge + 1);
  $('wahl').addEventListener('click', e => {
    const a = e.target.closest('[data-aussen]'), i = e.target.closest('[data-innen]');
    if (a) { Produkt.waehle(a.dataset.aussen); $('kPunkte').querySelector('[aria-pressed=true]').focus(); }
    if (i) { Produkt.waehle(undefined, i.dataset.innen); $('iPunkte').querySelector('[aria-pressed=true]').focus(); }
  });
  $('sicht').innerHTML = Object.entries(SICHT).map(([k, n]) => `<button type="button" data-s="${k}" aria-pressed="${k === Produkt.sicht}">${n}</button>`).join('');
  $('sicht').onclick = e => { const s = e.target.dataset.s; if (!s) return; Produkt.sicht = s; $('sicht').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === s)); Produkt.waehle(); };
  document.querySelectorAll('.pr').forEach(x => x.textContent = euro(w.preis));
  Produkt.waehle();
  if (SHOP.pause.aktiv || !w.lieferbar || !aussen.length) { $('kauf').disabled = true; $('kauf').textContent = SHOP.pause.aktiv ? 'Gerade Pause' : 'Gerade ausverkauft'; }
  if (SHOP.pause.aktiv) melde($('pause'), SHOP.pause.text);
});
