# ADR-003: Service Worker, Cache-Version und Offline-Betrieb

## Status

Accepted

## Date

2026-12-24

## Context

SalahScreen wird als PWA genutzt und soll nach dem ersten Laden auch ohne
Netz starten, etwa auf einem Wandtablet. Die Gebetszeiten kommen von einer
fremden API (`ezanvakti.emushaf.net`); die App speichert sie selbst im
`localStorage`. Die App-Dateien liegen auf derselben Herkunft wie der Service
Worker.

Ohne Versionsnummer in den Datei-Adressen würden Browser nach einem Update
noch altes CSS oder JavaScript aus dem Cache laden. Das hat bereits zu
falsch dargestellten Symbolen geführt.

## Decision

`sw.js` verwendet den Cache `salahscreen-v<VERSION>`. `VERSION` wird in
`sw.js` erhöht und muss mit allen `?v=`-Verweisen in `index.html`
übereinstimmen.

Beim Installieren werden gespeichert:

- **Pflichtdateien (`CORE`):** Startseite (`.`), `index.html`,
  `assets/js/sprache.js`, die fünf `assets/js/salahscreen*.js`-Dateien,
  `assets/css/salahscreen.css` (jeweils mit Version),
  `data/diyanet_stadtliste.json` und `data/city-corrections.json`
- **optionale Dateien (`OPTIONAL`):** `manifest.json`,
  `data/stadt_koordinaten.json`, `assets/audio/ezan.mp3`, `sprachen/lang.json`, die vier
  Sprachdateien sowie die App-Icons

Fehlt eine Pflichtdatei, schlägt die Installation fehl und die bisherige
Version bleibt aktiv. Fehlende optionale Dateien verhindern die Installation
nicht. Beim Aktivieren werden alte Caches gelöscht und die Seite
übernommen (`clients.claim()`).

Ablauf je Anfrage:

- Navigation: zuerst das Netz, mit 5 Sekunden Zeitlimit; sonst die
  gespeicherte Seite, sonst `index.html`
- Dateien unter `/sprachen/`: zuerst das Netz, sonst der Cache
- Audio mit `Range`-Header: aus dem gespeicherten MP3 als Teilantwort
- übrige Dateien derselben Herkunft: sofort aus dem Cache, im Hintergrund
  aktualisiert (stale-while-revalidate)
- fremde Herkünfte und Nicht-GET-Anfragen werden nicht behandelt

## Alternatives Considered

### Cache-first für alles

- Vorteil: schneller Start.
- Nachteil: Änderungen an Übersetzungen oder Seiten kämen erst nach einer
  Versionserhöhung an; Sprachdateien sind aber bewusst entkoppelt.
- Verworfen.

### Kein Service Worker

- Vorteil: kein Cache-Problem.
- Nachteil: kein Offline-Start und keine Installation als PWA.
- Verworfen.

## Consequences

- Nach jeder Änderung an einer gecachten Datei: `VERSION` in `sw.js` und
  alle `?v=`-Werte erhöhen, sonst kann ein Browser die alte Datei behalten.
- `tests/offline.mjs` prüft, dass die Kerndateien im Cache liegen und die
  Seite offline startet.
- Die Gebetszeiten-API ist nicht Teil einer Offline-Strategie; die App
  arbeitet mit dem zuletzt gespeicherten Tag.
