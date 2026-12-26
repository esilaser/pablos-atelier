/* Gemeinsame Helfer für alle Seiten. */
const $ = i => document.getElementById(i);
const euro = Kern.euro;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const F = id => Kern.farbe(SHOP, id);
const vorschauModus = SHOP.modus !== 'live';

// Speicher im Browser. Manche Browser verbieten ihn, dann läuft der Shop trotzdem weiter.
const Speicher = {
  lies(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  schreib(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* geht auch ohne */ } },
};

// Jeder Bereich der Seite startet für sich. Fällt einer aus, laufen die anderen weiter.
function starte(name, los, notfall) {
  try { los(); } catch (e) { console.error(`Bereich "${name}" ausgefallen:`, e); try { notfall?.(); } catch (x) { console.error(x); } }
}

// Anfrage an den Server. Wirft immer einen Fehler mit verständlichem Text.
async function api(weg, daten) {
  if (vorschauModus && typeof VORSCHAU !== 'undefined') return VORSCHAU.antwort(weg, daten);
  let r, d;
  try {
    const stopp = new AbortController(), uhr = setTimeout(() => stopp.abort(), 20000);
    r = await fetch('/api/' + weg, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(daten), signal: stopp.signal });
    d = await r.json(); clearTimeout(uhr);
  } catch { throw Error(navigator.onLine === false ? 'Du bist gerade offline. Deine Tasche bleibt gespeichert.' : 'Der Shop ist gerade nicht erreichbar. Bitte versuch es gleich noch einmal.'); }
  if (!r.ok) throw Object.assign(Error(d?.fehler || 'Da ist etwas schiefgegangen. Bitte versuch es noch einmal.'), { daten: d });
  return d;
}

// Sperrt einen Knopf, solange etwas läuft. Verhindert doppelte Bestellungen und Anfragen.
async function einmal(knopf, text, los) {
  if (knopf.disabled) return;
  const alt = knopf.textContent; knopf.disabled = true; knopf.textContent = text;
  try { return await los(); } finally { knopf.disabled = false; knopf.textContent = alt; }
}
const melde = (el, text) => { el.textContent = text; el.hidden = !text; };

document.querySelectorAll('.steuer').forEach(e => e.textContent = SHOP.betreiber.kleinunternehmer === true ? 'Endpreis, nach § 19 UStG ohne Umsatzsteuer' : SHOP.betreiber.kleinunternehmer === false ? 'inkl. MwSt.' : '');
// Fehlende Bilder zeigen kein kaputtes Symbol
addEventListener('error', e => { if (e.target instanceof HTMLImageElement) e.target.style.visibility = 'hidden'; }, true);
