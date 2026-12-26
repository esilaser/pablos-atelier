/* Kleine Seiten: Danke und Widerruf. */
starte('Danke', () => {
  if (!$('dankeText')) return;
  const nr = decodeURIComponent(location.hash.slice(1));
  if (nr === 'vorschau') { $('dankeText').textContent = 'Vorschau: So sieht es nach dem Bezahlen aus. Es wurde nichts bestellt und nichts bezahlt.'; return; }
  if (/^PA-\d{6}-[A-Z2-9]{5}$/.test(nr)) { $('dankeNr').textContent = 'Deine Bestellnummer: ' + nr; Speicher.schreib('pa-korb-1', { posten: [], gutschein: '' }); }
});
starte('Widerruf', () => {
  const f = $('widerrufForm'); if (!f) return;
  f.onsubmit = e => {
    e.preventDefault(); if (!f.reportValidity()) return;
    einmal(f.querySelector('button'), 'Wird gesendet', async () => {
      melde($('w-meld'), '');
      try {
        const a = await api('widerruf', { name: $('w-name').value, nr: $('w-nr').value, email: $('w-mail').value, umfang: $('w-umfang').value, webseite: $('w-web').value });
        melde($('w-meld'), a.vorschau ? 'Vorschau: Es wurde nichts verschickt.' : `Dein Widerruf ist eingegangen (${a.zeit}). Die Bestätigung kommt per E-Mail.`);
        if (!a.vorschau) f.reset();
      } catch (x) { melde($('w-meld'), x.message); }
    });
  };
});
