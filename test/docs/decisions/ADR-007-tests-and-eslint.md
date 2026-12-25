# ADR-007: Tests und ESLint aus dem PrayTime-Projekt

## Status

Accepted

## Date

2026-12-24

## Context

SalahScreen hatte keine automatisierten Tests und keine statische Prüfung.
Im PrayTime-Projekt entstandene Playwright-Suiten und eine ESLint-Konfiguration
sollten übernommen werden, soweit sie zu SalahScreen passen. Die Oberfläche
und die IDs unterscheiden sich jedoch deutlich von PrayTime.

## Decision

Die Entwicklungswerkzeuge liegen nur in `package.json` und `tests/`:

- Playwright, `@axe-core/playwright`, ESLint, `@eslint/js` und `globals`
- `npm run lint` prüft `assets/js/sprache.js`, `assets/js/salahscreen.js`, `sw.js`, `tests/` und
  `eslint.config.js`
- `npm test` startet nacheinander `test:functional`, `test:a11y`,
  `test:i18n`, `test:viewports` und `test:offline`

Die Suiten wurden an SalahScreen angepasst:

- **functional:** Kıble-Berechnung, Dialog, Escape-Verhalten, Kompass-Schalter,
  Alarm mit Kompass, Smartswitch (auch erweitert), Städtekorrektur und
  Sprachwechsel
- **a11y:** axe-core mit WCAG 2.2 AA für Hauptansicht, Einstellungen und
  Kıble-Dialog in Deutsch, Türkisch und Arabisch
- **i18n:** Vollständigkeit der Sprachdateien, Platzhalter, RTL-Kennzeichnung
  und feste Texte in `index.html`
- **viewports:** sechs Größen von 360 × 640 bis 3840 × 2160 ohne seitlichen
  Überlauf, Dialog bleibt im Bild
- **offline:** Service-Worker-Cache enthält die Kerndateien, Offline-Start

Jede Suite startet in `tests/helpers.mjs` einen eigenen statischen Server für
das Repository-Wurzelverzeichnis; `/` liefert `index.html`. Als Browser wird
`chrome` verwendet, sofern `PLAYWRIGHT_CHANNEL` nichts anderes vorgibt; ohne
installiertes Chrome fällt Playwright auf seinen eigenen Browser zurück.

Die TV-Suite aus PrayTime wurde nicht übernommen, weil SalahScreen keinen
TV-Modus und keine D-Pad-Navigation hat. Ältere Stände (`1.0/`, `app.js`,
`style.css`) wurden beim Aufräumen entfernt (ADR-014). Weil `assets/js/sprache.js` und
`assets/js/salahscreen.js` ihre Namen als gemeinsame Globals teilen, listet
`eslint.config.js` diese Namen ausdrücklich auf.

## Alternatives Considered

### Keine Tests, nur manuelle Prüfung

- Vorteil: kein Installationsaufwand.
- Nachteil: Regressionen an Kompass, Sprachdateien oder Offline-Cache
  würden leicht übersehen.
- Verworfen.

### Jest oder Vitest für Unit-Tests

- Vorteil: schnellere Einzeltests.
- Nachteil: Die App ist stark DOM- und Browser-API-abhängig; Playwright
  deckt das Verhalten im echten Browser ab, ohne eine weitere Testwelt.
- Verworfen.

## Consequences

- `npm install` ist vor dem ersten Lauf nötig; die App selbst bleibt ohne
  Abhängigkeiten.
- Tests, die echte Browserfunktionen brauchen (Vollbild, Geräteausrichtung),
  laufen mit simulierten oder tatsächlichen Chrome-Funktionen; echte Geräte
  bleiben ein eigener Prüfpunkt.
- Neue Funktionen erhalten eine Prüfung in der passenden Suite.
