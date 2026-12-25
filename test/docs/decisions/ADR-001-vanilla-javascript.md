# ADR-001: Vanilla JavaScript ohne Build-Schritt

## Status

Accepted

## Date

2026-12-24

## Context

SalahScreen besteht aus einer HTML-Datei (`index.html`), einer CSS-Datei
(`assets/css/salahscreen.css`) und mehreren klassischen JavaScript-Dateien:
`assets/js/sprache.js` für Sprachen sowie `assets/js/salahscreen*.js` für die
App-Logik (siehe ADR-016). Es gibt keinen Framework-Einsatz und keinen Build-Schritt.
Die App soll auf Telefonen, Tablets, Laptops, Fernsehern und älteren
Browsern laufen und sich als statische Seite einfach veröffentlichen lassen.

Für Entwicklung und Prüfung kommen Playwright und ESLint hinzu. Diese
Werkzeuge dürfen aber nicht zur Laufzeit der App nötig sein.

## Decision

Die App bleibt bei Vanilla JavaScript und handgeschriebenem CSS ohne
Build-Schritt. Die Skripte werden als klassische Skripte in fester Reihenfolge geladen:
`assets/js/sprache.js` vor den `assets/js/salahscreen*.js`-Dateien. Ihre
Funktionen und Konstanten teilen sich als globale Namen, damit die Teile auf
Übersetzungen und Sprachwechsel zugreifen können.

Die Entwicklungsabhängigkeiten stehen nur in `package.json` und werden von
`tests/` sowie `eslint.config.js` verwendet. Die App selbst lädt weder
Bibliotheken noch ein Framework nach.

## Alternatives Considered

### React oder ein anderes Framework

- Vorteil: Komponenten und bekanntes Ökosystem.
- Nachteil: Build-Schritt, größerer Umfang und mehr Abhängigkeiten für eine
  Seite, die im Kern aus Uhr, Kacheln und Dialogen besteht.
- Verworfen.

### Bundler und TypeScript

- Vorteil: Typprüfung und kleinere Dateien.
- Nachteil: Die ausgelieferten Dateien wären nicht mehr direkt bearbeitbar;
  jede Änderung bräuchte einen Build. Die vorhandenen Dateien sind bereits
  ohne Werkzeuge lauffähig.
- Verworfen.

## Consequences

- Es gibt keine Typprüfung; ESLint und die Playwright-Tests sichern die
  Qualität ab.
- Neue Namen auf oberster Ebene eines Skripts müssen in `eslint.config.js`
  als gemeinsame Globals gepflegt werden, wenn das andere Skript sie nutzt.
- Nach Änderungen an ausgelieferten Dateien muss die Cache-Version in
  `sw.js` und den `?v=`-Verweisen erhöht werden (siehe ADR-003).
