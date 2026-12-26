/* ============================================================
   EINSTELLUNGEN VOM SHOP
   Hier änderst du Preise, Farben, Versand und deine Angaben.
   Beträge stehen immer in Cent: 1299 bedeutet 12,99 €.
   Danach "npm run pruefen" starten, das findet Tippfehler.
   ============================================================ */
const SHOP = {
  // 'vorschau' = nichts wird bestellt oder bezahlt. 'live' = echter Verkauf.
  modus: 'vorschau',

  // Urlaub oder zu viel zu tun? aktiv auf true setzen, dann kann niemand bestellen.
  pause: { aktiv: false, text: 'Das Atelier macht gerade Pause. Bestellen kannst du bald wieder.' },

  // Kommt ins Impressum. Leere Felder ('' oder null) musst du vor dem Start ausfüllen.
  betreiber: {
    name: '',
    strasse: '',
    ort: '',
    email: '',
    telefon: '',
    ustId: '',              // nur falls vorhanden
    kleinunternehmer: null, // true = ohne Umsatzsteuer (§ 19 UStG), false = Preise inkl. MwSt.
  },

  farben: [
    // lieferbar: false blendet eine Farbe aus, wenn das Filament leer ist
    { id: 'schwarz', name: 'Schwarz', hex: '#1d1e20', lieferbar: true },
    { id: 'rot', name: 'Rot', hex: '#b8141f', lieferbar: true },
    { id: 'orange', name: 'Orange', hex: '#ff8c54', lieferbar: true },
    { id: 'rosa', name: 'Rosa', hex: '#ffdbe5', lieferbar: true },
    { id: 'weiss', name: 'Weiß', hex: '#fbfbf9', lieferbar: true },
  ],

  produkte: {
    organizer: {
      name: 'Organizer',
      preis: 1299,
      aussen: ['schwarz', 'rot', 'orange', 'rosa'],
      innen: ['weiss', 'schwarz', 'gleich'], // 'gleich' = wie außen
      hoechstmenge: 20,
      lieferbar: true,
    },
  },

  versand: {
    name: 'Versand',
    preis: 490,       // BEISPIEL, bitte echten Preis eintragen
    freiAb: 4900,     // BEISPIEL, ab diesem Warenwert versandfrei. null = nie
    laender: ['DE'],
    lieferzeit: '3 bis 5 Werktage', // BEISPIEL
    bestaetigt: false, // auf true setzen, sobald die drei Werte oben stimmen
  },

  // Auswahl im Preisrechner für fremde Druckdateien.
  // Deine Kalkulation steht getrennt in druckpreise.js, die bleibt im echten Shop geheim.
  druck: {
    bauraum: [256, 256, 256], // mm
    staerken: {
      deko: { name: 'Deko, leicht', info: 'Leicht gebaut, für Teile ohne Belastung.' },
      alltag: { name: 'Alltag, stabil', info: 'Dickere Wände, für Halter und Teile in täglichem Gebrauch.' },
      fest: { name: 'Belastet, sehr stabil', info: 'Kräftige Wände und mehr Material im Kern, für Teile unter Last.' },
    },
    filamente: [
      { id: 'matt', name: 'PLA matt', info: 'Matte Oberfläche, für Deko und Ordnung.' },
      { id: 'plaplus', name: 'PLA+', info: 'Zäher als PLA, für Halter und Alltagsteile.' },
      { id: 'petg', name: 'PETG', info: 'Verträgt mehr Wärme und Feuchtigkeit als PLA.' },
    ],
  },
};
if (typeof module !== 'undefined') module.exports = { SHOP };
