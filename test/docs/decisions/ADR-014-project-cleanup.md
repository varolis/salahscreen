# ADR-014: Projektstruktur und Entfernen alter Stände

## Status

Accepted

## Date

2026-12-25

## Context

Im Wurzelverzeichnis lagen neben der aktiven App mehrere ältere Dateien:
der Stand `1.0/` als vollständige Kopie, die nicht mehr geladenen Dateien
`app.js` und `style.css` aus einer früheren Fassung sowie die nicht
eingebundenen Seiten `indexweather.html` und `wetter-widget.html`. Sie
vergrößerten das Repository, verwirrten bei der Suche und wurden von
ESLint nur über Ausnahmen ignoriert. Die Wetterleiste war nirgends
verlinkt, die App startet immer `index.html`.

## Decision

Das Wurzelverzeichnis enthält nur die aktive App und ihre Hilfsdateien:

- App: `index.html`, `assets/css/salahscreen.css`, `assets/js/salahscreen.js`, `assets/js/sprache.js`,
  `sw.js`, `manifest.json`, `version.json`
- Daten und Medien: `data/diyanet_stadtliste.json`, `data/stadt_koordinaten.json`,
  `data/city-corrections.json`, `assets/audio/ezan.mp3`, `assets/icons/icon-192.png`, `assets/icons/icon-512.png`
- Sprachen: `sprachen/`
- Tests und Werkzeuge: `tests/`, `package.json`, `package-lock.json`,
  `eslint.config.js`
- Dokumentation und Agenten: `README.md`, `AGENTS.md`,
  `THIRD-PARTY-NOTICES.md`, `docs/`, `.agents/`, `skills-lock.json`

Entfernt wurden `1.0/`, `app.js`, `style.css`, `indexweather.html` und
`wetter-widget.html`. Die Dateien bleiben in der Git-Historie erhalten und
können bei Bedarf wiederhergestellt werden. Der Service Worker speichert
nur noch die aktiven Dateien; die ESLint-Ausnahmen für die alten Stände
entfallen. Kommentare und ADRs wurden angepasst.

## Alternatives Considered

### Alte Dateien in einem `archive/`-Ordner behalten

- Vorteil: sichtbar im Arbeitsverzeichnis.
- Nachteil: Daten wie `data/diyanet_stadtliste.json` und `assets/audio/ezan.mp3` wären doppelt
  im Repository; ein Archivstand ohne Pflege veraltet.
- Verworfen, die Git-Historie übernimmt diese Rolle.

### Wetterleiste in die Hauptseite einbinden

- Vorteil: Das Wetter wäre sichtbar.
- Nachteil: Es gab keine Entscheidung für die Einbindung; Layout,
  Vollbild und Update-Prüfung müssten dafür angepasst werden. Die Seiten
  waren nie verlinkt.
- Zurückgestellt; bei Bedarf aus der Git-Historie wiederherstellen und
  dann bewusst einbinden.

## Consequences

- Das Repository wird um die doppelten Dateien des `1.0/`-Standes kleiner.
- `npm run lint` und `npm test` prüfen nur noch aktive Dateien.
- Neue Wetter- oder Zusatzseiten werden erst aufgenommen, wenn sie
  eingebunden und im Service Worker berücksichtigt sind.
