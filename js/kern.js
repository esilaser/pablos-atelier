/* Preislogik. Seite und Server benutzen genau diese Datei,
   deshalb können Anzeige und Rechnung nicht auseinanderlaufen. */
const Kern = (() => {
  const euro = c => (c / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
  const ganz = (v, a, b) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : a; };
  const farbe = (shop, id) => shop.farben.find(f => f.id === id);

  // Macht aus beliebigen Daten einen gültigen Warenkorb. Unbekanntes fliegt raus, statt den Shop zu stören.
  function saeubere(roh, shop) {
    const posten = new Map(); let entfernt = 0;
    for (const p of Array.isArray(roh) ? roh.slice(0, 50) : []) {
      const w = p && typeof p === 'object' && Object.hasOwn(shop.produkte, p.produkt) ? shop.produkte[p.produkt] : null;
      const innenId = p?.innen === 'gleich' ? p.aussen : p?.innen;
      if (!w || !w.lieferbar || !w.aussen.includes(p.aussen) || !w.innen.includes(p.innen) || !farbe(shop, p.aussen)?.lieferbar || !farbe(shop, innenId)?.lieferbar || !(Number(p.menge) >= 1)) { entfernt++; continue; }
      // Schwarz mit "wie außen" ist dasselbe wie innen Schwarz
      const innen = p.innen === 'gleich' && w.innen.includes(p.aussen) ? p.aussen : p.innen;
      const k = [p.produkt, p.aussen, innen].join('-'), alt = posten.get(k)?.menge || 0;
      posten.set(k, { id: k, produkt: p.produkt, aussen: p.aussen, innen, menge: ganz(alt + ganz(p.menge, 1, w.hoechstmenge), 1, w.hoechstmenge) });
    }
    return { posten: [...posten.values()], entfernt };
  }

  // gutscheine: { CODE: { art: 'prozent' | 'betrag' | 'versandfrei', wert, ab, von, bis, aktiv } }
  function pruefeGutschein(code, summe, gutscheine, jetzt) {
    const c = String(code ?? '').trim().toUpperCase().slice(0, 40);
    if (!c) return { code: null, meldung: '' };
    const g = Object.hasOwn(gutscheine, c) ? gutscheine[c] : null;
    if (!g || g.aktiv === false) return { code: null, meldung: 'Diesen Gutscheincode gibt es nicht.' };
    const tag = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(jetzt);
    if (g.von && tag < g.von) return { code: null, meldung: 'Dieser Gutschein gilt noch nicht.' };
    if (g.bis && tag > g.bis) return { code: null, meldung: 'Dieser Gutschein ist abgelaufen.' };
    if (g.ab && summe < g.ab) return { code: null, meldung: `Dieser Gutschein gilt ab ${euro(g.ab)} Warenwert.` };
    return { code: c, g, meldung: '' };
  }

  function berechne({ posten: roh, gutschein } = {}, shop, gutscheine = {}, jetzt = new Date()) {
    const { posten, entfernt } = saeubere(roh, shop);
    const zeilen = posten.map(p => {
      const w = shop.produkte[p.produkt], name = farbe(shop, p.innen === 'gleich' ? p.aussen : p.innen).name;
      return { ...p, name: `${w.name} ${farbe(shop, p.aussen).name}`, detail: `Innen ${name}`, einzel: w.preis, summe: w.preis * p.menge, hoechstmenge: w.hoechstmenge };
    });
    const waren = zeilen.reduce((s, z) => s + z.summe, 0);
    const gs = pruefeGutschein(gutschein, waren, gutscheine, jetzt);
    let rabatt = 0;
    if (gs.g?.art === 'prozent') rabatt = Math.round(waren * gs.g.wert / 100);
    if (gs.g?.art === 'betrag') rabatt = gs.g.wert;
    rabatt = Math.min(waren, Math.max(0, rabatt));
    const frei = !waren || gs.g?.art === 'versandfrei' || (shop.versand.freiAb != null && waren - rabatt >= shop.versand.freiAb);
    const versand = frei ? 0 : shop.versand.preis;
    return {
      posten: zeilen, waren, rabatt, versand, gesamt: waren - rabatt + versand,
      gutschein: gs.code, gutscheinText: gs.g ? (gs.g.art === 'prozent' ? `${gs.g.wert} % Rabatt` : gs.g.art === 'betrag' ? `${euro(gs.g.wert)} Rabatt` : 'Versandfrei') : '',
      gutscheinMeldung: gs.meldung,
      hinweis: entfernt ? 'Ein Artikel ist nicht mehr lieferbar und wurde entfernt.' : '',
    };
  }
  return { euro, ganz, farbe, saeubere, pruefeGutschein, berechne };
})();
if (typeof module !== 'undefined') module.exports = Kern;
