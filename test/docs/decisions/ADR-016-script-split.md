# ADR-016: Aufteilung von salahscreen.js in mehrere Skripte

## Status

Accepted

## Date

2026-12-25

## Context

`assets/js/salahscreen.js` war mit rund 3000 Zeilen die größte Datei des
Projekts. Die Bereiche (Kern, Orte/Kıble, Aktionen/Ton, Smartswitch,
Vollbild/Version/Hilfe) waren zwar kommentiert, aber eine Änderung musste
immer die ganze Datei durchsuchen. Das Projekt hat keinen Build-Schritt
(ADR-001), also kamen keine Module mit Bundler infrage.

## Decision

Die Datei ist in fünf klassische Skripte aufgeteilt, die `index.html` in
dieser Reihenfolge lädt:

1. `assets/js/salahscreen.js` – Konfiguration, Zustand, DOM-Bezüge, Daten,
   Anzeige, Dialoge und Sprachauswahl
2. `assets/js/salahscreen-places.js` – Koordinaten, Standorterkennung, Kıble
   und Ablauf
3. `assets/js/salahscreen-actions.js` – Aktionen, Ezan-Ton, Stummschaltung
4. `assets/js/salahscreen-smartswitch.js` – Smartswitch-Aufrufe und die
   Aktions-Einstellungen
5. `assets/js/salahscreen-app.js` – Vollbild, Version, Hilfe, Tastenkürzel
   und `main()`

Jede Datei beginnt mit `"use strict";`. Die Teile teilen sich wie bisher
globale Funktionen, Konstanten und Zustandsvariablen; die Ladereihenfolge ist
Teil des Vertrags. Der Service Worker speichert alle fünf Dateien mit
Versionsabfrage, ESLint prüft sie gemeinsam mit den Globals aus `sprache.js`
und den jeweils anderen Teilen, und `tests/offline.mjs` prüft alle fünf im
Cache. Beim Umbau stiegen die App-Version auf `0.1.3` und die
Cache-Version auf `v41`.

## Alternatives Considered

### ES-Module (`type="module"`)

- Vorteil: explizite Importe statt globaler Namen.
- Nachteil: erfordert Imports in jeder Datei und verändert die bisherige
  globale Struktur sowie `sprache.js`; ohne Build und mit den bestehenden
  Tests wäre das ein größerer Umbau.
- Verworfen; die Aufteilung nach Bereichen bringt den Nutzen bei geringerem
  Risiko.

### Alles in einer Datei lassen

- Vorteil: keine Ladereihenfolge zu beachten.
- Nachteil: weiter wachsende Datei mit 3000+ Zeilen.
- Verworfen.

## Consequences

- Neue Funktionen werden im passenden Bereich ergänzt; wird eine neue Datei
  nötig, muss sie in `index.html`, `sw.js`, `eslint.config.js` und den
  Offline-Test eingetragen werden.
- Die Reihenfolge der Skripte darf nicht vertauscht werden, weil top-level
  Zustand beim Laden angelegt wird.
