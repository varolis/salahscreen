# AGENTS.md – SalahScreen

Anweisungen für KI-Agenten und Mitwirkende. Vorlage: Varolis PrayTime. Die
Regeln gelten für dieses Repository; ältere Projekte haben andere Stände.

## Projektstruktur

```
index.html, manifest.json, sw.js, version.json   Einstieg und PWA-Dateien
assets/css/                                      salahscreen.css
assets/js/                                       sprache.js und salahscreen*.js (5 Teile, ADR-016)
assets/icons/                                    App-Icons
assets/audio/                                    ezan.mp3
data/                                            Städteliste, Koordinaten, Korrekturen
sprachen/                                        Sprachdateien und lang.json
tests/                                           Playwright- und axe-core-Suiten
docs/decisions/                                  ADRs
.agents/skills/                                  Projekt-Skills
```

- Einstiegspunkt, Manifest, Service Worker und Versionsdatei bleiben im
  Wurzelverzeichnis; `sw.js` braucht dort seinen Standard-Scope.
- Neue Gestaltung und Medien gehören unter `assets/<art>/`, neue
  Laufzeitdaten unter `data/`. Beides wird im Service Worker (`CORE` oder
  `OPTIONAL`) und in den Tests berücksichtigt.
- Details und Begründung stehen in `docs/decisions/ADR-015-folder-structure.md`.

## Arbeitsweise

- Gesprächssprache mit dem Maintainer ist Deutsch. Commits, Code-Kommentare
  in Code und Branch-Namen sind Englisch oder ASCII-kompatibel.
- Vor größeren Änderungen einen kurzen Plan nennen und auf Freigabe warten.
- Änderungen klein halten: ein Thema je Commit, Commit-Nachricht auf Englisch
  im Imperativ (`Add ...`, `Fix ...`).
- Keine Issues, Pull Requests oder Veröffentlichungen ohne ausdrückliche
  Freigabe durch den Maintainer. Arbeit bleibt zunächst lokal und auf einem
  eigenen Branch.
- Der Branch `main` bleibt unverändert. Neue Arbeit geschieht auf
  Feature-Branches (`feature/<thema>`).

## Technik

- Reines HTML, CSS und JavaScript ohne Framework und ohne Build-Schritt.
  Tooling (Playwright) liegt nur in `package.json` und `tests/`.
- Vor dem Schreiben von Code, der eine Bibliothek nutzt, deren Dokumentation
  über Context7 prüfen. Ohne Bibliothek sind Browser-APIs maßgeblich.
- Alle sichtbaren Texte laufen über `t()` aus `assets/js/sprache.js`. Der englische Text
  im Code ist der Schlüssel. Übersetzungen stehen in `sprachen/<kürzel>.json`
  (de, en, tr, ar). Neue Texte: Schlüssel in `en.json` ergänzen und in den
  anderen Dateien übersetzen; `vorlage.json` mit leeren Werten pflegen.
- `localStorage`-Schlüssel bleiben kompatibel: `selectedCityId`, `weatherCity`,
  `language`, `foundLanguages`, `prayer_<id>`.
- Stadtdaten: `data/diyanet_stadtliste.json` ist die Quelle. Korrekturen stehen in
  `data/city-corrections.json` und werden über die Diyanet-ID eingespielt.
  `data/stadt_koordinaten.json` (GeoNames, CC BY 4.0) liefert Standorte für die
  Kıble-Richtung.
- Barrierefreiheit: WCAG 2.2 AA. Dialoge mit Fokusfalle und Schließen per
  Escape, Kontrast mindestens 4.5:1, Ziele mindestens 44 px.
- Service Worker (`sw.js`): bei jeder Änderung an gecachten Dateien den
  Cache-Namen erhöhen.
- App-Version: `APP_VERSION` in `assets/js/salahscreen.js` und `version.json` stehen
  auf demselben Wert im Schema `Major.Minor.Patch`, beginnend bei `0.1.0`.
  Normale Änderungen erhöhen nur den Patchlevel (`0.1.1`, `0.1.2`, …).

## Tests und Prüfung

- Vor jedem Commit: `npm install` (einmalig), `npm run lint` und `npm test`.
- Die Tests starten ihren eigenen statischen Server und brauchen keinen
  manuellen Server. Browser: installiertes Chrome (`PLAYWRIGHT_CHANNEL`
  überschreibt den Kanal).
- Suiten: `functional` (Kıble, Einstellungen, Städtesuche, Sprache),
  `a11y` (axe-core, WCAG 2.2 AA), `i18n` (Sprachdateien), `viewports`
  (kein seitlicher Überlauf), `offline` (Service Worker und Cache).
- Visuelle Änderungen zusätzlich mit einem Screenshot prüfen.
- Tests auf den Fall ausrichten, der wirklich geprüft wird; neue Funktionen
  bekommen eine Prüfung in der passenden Suite.

## Dokumentation

- Entscheidungen als ADR in `docs/decisions/` festhalten (Format wie
  `ADR-001` im PrayTime-Projekt, Elemente nach Nygard/MADR).
- Neue Benutzerhandbücher an `docs/vorlage-benutzerhandbuch.md` orientieren
  (Aufbau nach Diátaxis).
- README für Nutzer, dieses Dokument für Entwickler und Agenten.
- PDFs werden bei Bedarf mit `npm run docs:pdf` aus Markdown erzeugt
  (`scripts/build-pdf.mjs`, Ausgabe unter `docs/pdf/`, nicht versioniert).
