# ADR-013: Hilfe-Dialog und Tastenkürzel für Kıble und Hilfe

## Status

Accepted

## Date

2026-12-25

## Context

Die Bedienung der App und die vorhandenen Tastenkürzel waren nur verstreut
bekannt. Im Header gibt es neben WLAN und Zahnrad Platz für ein
Fragezeichen-Symbol. Die Hilfe soll auch auf schmalen Bildschirmen lesbar
bleiben und in allen unterstützten Sprachen erscheinen.

## Decision

In der Kopfzeile steht links neben dem Zahnrad ein Fragezeichen-Button
(`#helpButton`, MDI `help-circle`). Er öffnet den Dialog `#helpModal` mit
Rolle `dialog`, `aria-modal="true"`, `aria-labelledby` auf die Überschrift und
`aria-describedby` auf den Einleitungstext. Der Dialog nutzt die
Modal-Klassen und ist über `max-height: 90vh` und `overflow-y: auto`
scrollbar, `overscroll-behavior: contain` verhindert das Durchscrollen der
Seite dahinter. Schließen per ✕-Button, Klick auf den Hintergrund, `Escape`
oder erneutes Drücken von `H`.

Der Inhalt ist kurz gegliedert:

- Einleitung, wozu die App dient
- Bedienung: Einstellungen, Kıble-Kompass, erster Start mit Standort, Alarm
  zur Gebetszeit, Mute-Symbol
- Tastenkürzel: `F`, `M`, `Q`, `H`, `Esc`
- Hinweis zur Versionsanzeige unten rechts

Alle Texte stehen als englische Schlüssel in `index.html` (`data-t`) und in
den Sprachdateien `sprachen/{tr,de,en,ar}.json`. Bei einem Sprachwechsel
übersetzt `applyTexts()` auch die geöffneten Hilfetexte neu.

Neue Tastenkürzel in `setupShortcuts()`:

- `Q` blendet den Kompass-Button auf der Hauptseite ein oder aus; das ist
  dieselbe Einstellung wie der Schalter im Kıble-Dialog
  (`localStorage["qiblaButton"]`, Standard an). Bei „aus“ verschwindet der
  Button und das Logo steht wieder links. Der Dialog wird nicht geöffnet.
- `H` öffnet die Hilfe und schließt sie beim erneuten Drücken

Wie bei `F` und `M` werden Kürzel in Textfeldern und mit Zusatzmodifikatoren
ignoriert. Öffnet man die Hilfe per `H`, während Kıble offen ist, schließt
Kıble. Im Vollbild ist der Hilfe-Button wie Zahnrad und WLAN ausgeblendet;
der Dialog selbst bleibt über `H` erreichbar.

Die Icons der Kacheln für Mittag und Nachmittag stehen noch etwas höher
(`translateY(-20%)` bzw. `-12%`); der Mittag bleibt am höchsten (ADR-008).

## Alternatives Considered

### Hilfe als eigene Seite

- Vorteil: beliebig viel Platz.
- Nachteil: Die App bleibt im Hintergrund verlassen; auf Fernsehern wäre
  eine Navigation zurück nötig.
- Verworfen.

### Browser-Dialog (`alert`)

- Vorteil: einfacher Code.
- Nachteil: nicht gestaltbar, nicht scrollbar, nicht mehrsprachig über die
  Sprachdateien und auf Fernsehern schlecht bedienbar.
- Verworfen.

## Consequences

- Der Hilfe-Dialog wird in `tests/functional.mjs` (Öffnen, Schließen, Inhalt,
  `H`, `Q`) und `tests/viewports.mjs` (Breite und Scrollbarkeit bei sechs
  Größen) geprüft.
- Die neuen Texte müssen in allen vier Sprachdateien und in `vorlage.json`
  gepflegt werden.
