/* Anfrageformular und Verweise darauf. */
starte('Anfrage', () => {
  $('f-farbe').innerHTML = '<option value="">Noch offen</option>' + SHOP.farben.filter(f => f.lieferbar).map(f => `<option>${esc(f.name)}</option>`).join('') + '<option>Andere Farbe</option>';
  $('arten').innerHTML = ['Organizer in Wunschfarbe', 'Design', 'Mechanisches Teil', '3D-Druck'].map((a, i) => `<label><input type="radio" name="art" id="art${i}" value="${a}" ${i === 1 ? 'checked' : ''}>${a}</label>`).join('');
  document.addEventListener('click', e => {
    if (e.target.closest('[data-wunsch]')) { $('art0').checked = true; $('f-farbe').value = 'Andere Farbe'; $('f-text').value = 'Ich hätte gern einen Organizer in dieser Farbe: '; $('anfrage').scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth' }); }
    const a = e.target.closest('[data-art]'); if (a) $('art' + a.dataset.art).checked = true;
  });
  $('form').onsubmit = e => {
    e.preventDefault();
    einmal($('fSenden'), 'Wird gesendet', async () => {
      melde($('fMeld'), '');
      try {
        const a = await api('anfrage', { art: document.querySelector('[name=art]:checked').value, farbe: $('f-farbe').value, email: $('f-mail').value, text: $('f-text').value, webseite: $('f-web').value });
        melde($('fMeld'), a.vorschau ? 'Vorschau: Das Formular ist vollständig ausgefüllt. Verschickt wurde nichts.' : 'Danke, deine Anfrage ist angekommen. Du bekommst eine Antwort per E-Mail.');
        if (!a.vorschau) $('form').reset();
      } catch (x) { melde($('fMeld'), x.message); } // Eingaben bleiben stehen
    });
  };
});
