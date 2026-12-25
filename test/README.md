# SalahScreen

SalahScreen zeigt Gebetszeiten nach Diyanet für die gewählte Stadt als
übersichtliche Anzeige für Telefon, Tablet, Laptop und Fernseher. Die App ist
eine installierbare PWA, läuft ohne Build-Schritt und funktioniert nach dem
ersten Laden auch offline.

Eine ausführliche Anleitung mit Screenshots zu Bedienung und Konfiguration
steht im [Benutzerhandbuch](docs/benutzerhandbuch.md).

## Funktionen

- Uhrzeit, Datum nach gregorianischem und hijri Kalender
- Nächstes Gebet mit Countdown und Fortschrittsbalken
- Alle sechs Gebetszeiten als Kacheln
- Gebetsalarm als Vollbild mit Kompassrose zur Kıble-Richtung
- Ezan-Ton und Smartswitch-Aufrufe je Gebetszeit
- Kıble-Kompass mit statischer Rose, Live-Kompass und Kaaba-Symbol
- Sprachen: Türkçe (Standard), Deutsch, Englisch, العربية (RTL)
- Städtesuche mit Korrekturdatei, Standorterkennung beim ersten Start
- Vollbildmodus, Mute-Schalter und Tastenkürzel
- Versionsanzeige und Update-Hinweis für die installierte App

## Tastenkürzel

| Taste | Wirkung |
| --- | --- |
| `F` | Vollbild ein/aus |
| `M` | Ton stumm/an – bei Stummschaltung erscheint oben ein Mute-Symbol |
| `Q` | Kıble-Kompass auf der Hauptseite ein-/ausblenden |
| `H` | Hilfe öffnen/schließen |
| `Esc` | offenen Dialog schließen |

Die Hilfe öffnet das Fragezeichen oben rechts in der Kopfzeile. Sie erklärt
die Bedienung und die Kürzel in allen vier Sprachen.

## Version und Updates

Die App-Version folgt dem Schema `Major.Minor.Patch` und beginnt bei
`0.1.0`. Normale Änderungen erhöhen nur den Patchlevel (`0.1.1`, `0.1.2`, …).
Sie steht in `assets/js/salahscreen.js` (`APP_VERSION`) und in `version.json`. Eine installierte App prüft regelmäßig `version.json` und
zeigt bei einer neueren Version oben einen Hinweis mit „Neu laden“. Die
automatische Prüfung lässt sich in den Einstellungen abschalten. Die
Versionsnummer steht unten rechts und wird im Vollbild ausgeblendet.

## Entwicklung

Voraussetzungen: Node.js und ein installiertes Chrome. Die App selbst hat
keine Laufzeitabhängigkeiten; Playwright, axe-core und ESLint liegen nur in
`package.json`.

```sh
npm install
npm run lint
npm test
npm run docs:pdf
```

`npm test` startet die Suiten für Funktion, Barrierefreiheit (axe-core,
WCAG 2.2 AA), Übersetzungen, Bildschirmgrößen und Offline-Betrieb. Jede Suite
startet ihren eigenen lokalen Server.

`npm run docs:pdf` erzeugt aus `docs/benutzerhandbuch.md` die Datei
`docs/pdf/benutzerhandbuch.pdf` mit eingebetteten Screenshots. Weitere
Markdown-Dateien lassen sich gezielt umwandeln, z. B.:

```sh
npm run docs:pdf -- docs/decisions/ADR-010-versioning-and-update-check.md
```

Die PDF-Erzeugung nutzt das Entwicklungs-Tooling (Playwright und marked) und
gehört nicht zur App. Der Ordner `docs/pdf/` ist nicht versioniert.

Zum Anschauen genügt ein statischer Server im Projektverzeichnis, z. B.:

```sh
python3 -m http.server 19999 --bind 127.0.0.1
```

Danach http://127.0.0.1:19999/index.html öffnen. Service Worker und
Standorterkennung funktionieren nur über HTTPS oder `localhost`.

## Projektstruktur

```
index.html                 Einstieg: Hauptansicht, Dialoge, Icons
manifest.json              PWA-Manifest
sw.js                      Service Worker und Offline-Cache
version.json               veröffentlichte App-Version
assets/
  css/salahscreen.css      Gestaltung aller Ansichten
  js/sprache.js            Sprachdateien laden und Texte anwenden
  js/salahscreen.js        Kern: Zustand, Daten, Anzeige, Dialoge, Sprachen
  js/salahscreen-places.js Koordinaten, Standort, Kıble, Ablauf
  js/salahscreen-actions.js Aktionen, Ezan-Ton, Stummschaltung
  js/salahscreen-smartswitch.js Smartswitch und Aktions-Einstellungen
  js/salahscreen-app.js    Vollbild, Version, Hilfe, Tastenkürzel, Start
  icons/                   App-Icons (192, 512)
  audio/ezan.mp3           Standard-Ezan-Ton
data/
  diyanet_stadtliste.json  Städteliste der Diyanet-API
  stadt_koordinaten.json   Koordinaten je Stadt (GeoNames, CC BY 4.0)
  city-corrections.json    Namenskorrekturen über die Diyanet-ID
sprachen/                  tr, de, en, ar, Vorlage und Sprachliste
tests/                     Playwright- und axe-core-Suiten
scripts/build-pdf.mjs      Markdown-zu-PDF-Erzeugung (Entwicklung)
docs/benutzerhandbuch.md   Benutzerhandbuch (deutsch, mit Screenshots)
docs/vorlage-benutzerhandbuch.md  Vorlage für weitere Handbücher (Diátaxis)
docs/images/handbuch/      Screenshots für das Handbuch
docs/decisions/            Architekturentscheidungen (ADR-001 bis ADR-016)
.agents/skills/            Projekt-Skills für Agenten
package.json               Entwicklungs-Werkzeuge (Playwright, ESLint)
eslint.config.js           Lint-Regeln
AGENTS.md                  Regeln für Agenten und Mitwirkende
```

Die Ordnerstruktur und ihre Regeln stehen in `ADR-015`.

## Lizenzen

Die Gebets-Symbole stammen aus [Solar Icons](https://www.figma.com/community/file/1166831539721848736)
von 480 Design (CC BY 4.0). Das WLAN-Symbol und die Symbole der
Einstellungen stammen aus Material Design Icons (Apache 2.0), die
Kompassrose ist ein eigenes SVG. Einzelheiten stehen in
`THIRD-PARTY-NOTICES.md`.
