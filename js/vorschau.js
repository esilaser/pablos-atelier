/* Nur für die Vorschau: spielt den Server nach, damit man alles ausprobieren kann.
   Wird beim Veröffentlichen automatisch weggelassen. */
const VORSCHAU = {
  hinweis: 'Vorschau: Es wird nichts bestellt. Versandpreis und Lieferzeit sind Beispiele. Zum Testen gibt es die Codes TEST10, TEST5 und VERSANDFREI.',
  gutscheine: { TEST10: { art: 'prozent', wert: 10 }, TEST5: { art: 'betrag', wert: 500, ab: 2500 }, VERSANDFREI: { art: 'versandfrei' } },
  async antwort(weg, daten) {
    await new Promise(r => setTimeout(r, 150));
    if (weg === 'druckpreis') {
      if (typeof Druckpreise !== 'undefined') return Druckpreise.rechne(daten, SHOP.druck.bauraum);
      // Öffentliche Vorschau: grobe Beispielpreise, die echte Kalkulation liegt nicht mit online
      const { m, menge, staerke } = daten, ab = l => [...l].sort((a, b) => b - a), raum = ab(SHOP.druck.bauraum);
      if (!ab(m.mass).every((v, i) => v <= raum[i])) return { passt: false };
      const je = Math.round(150 + (m.A / 100 * 1.7 + m.V / 1000 * 4) * { deko: 1, alltag: 1.3, fest: 1.8 }[staerke]);
      return { passt: true, fix: 450, je, preis: 450 + je * menge };
    }
    const b = Kern.berechne(daten, SHOP, VORSCHAU.gutscheine);
    if (weg === 'warenkorb') return b;
    if (weg === 'bestellen') return { text: `Vorschau: Bis hierhin läuft alles. Im echten Shop öffnet sich jetzt Stripe mit ${Kern.euro(b.gesamt)}. Es wurde nichts bestellt.` };
    return { ok: true, vorschau: true };
  },
};
