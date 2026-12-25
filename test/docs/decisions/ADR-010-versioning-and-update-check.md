# ADR-010: Versionierung und Update-Hinweis

## Status

Accepted

## Date

2026-12-24

## Context

SalahScreen wird als PWA installiert und läuft dann längere Zeit, ohne dass
der Browser die Seite neu lädt. Änderungen an der App blieben dadurch
unbemerkt. Für Nutzer und zur Fehlersuche muss erkennbar sein, welche
Version gerade läuft. Außerdem soll eine installierte App am Ursprungsort
prüfen, ob dort eine neuere Version vorliegt.

## Decision

Die App-Version folgt Semver mit drei Teilen `Major.Minor.Patch`, beginnend
bei `0.1.0`. Normale Änderungen erhöhen nur den Patchlevel (`0.1.1`, `0.1.2`,
…); Minor- und Major-Sprünge bleiben größeren Meilensteinen vorbehalten.
Die Version steht an zwei Stellen:

- `APP_VERSION` in `assets/js/salahscreen.js` (für die laufende App und die Anzeige)
- `version.json` im Wurzelverzeichnis (die am Ursprungsort veröffentlichte
  Version)

Der Funktionstest prüft, dass beide übereinstimmen und drei Teile haben. Die
Anzeige unten rechts (`#appVersion`, Text `v0.1.0`) wird aus `APP_VERSION`
gefüllt. Im Vollbild
(`html[data-fullscreen="true"]`) sind Versionsnummer und Update-Hinweis
ausgeblendet.

Die installierte App (`isInstalledApp()`: `display-mode: standalone` oder
`fullscreen` ohne Vollbild-Element bzw. `navigator.standalone`) lädt
`version.json` beim Start, alle fünf Minuten und beim Zurückkehren in den
Vordergrund mit einem Zeitstempel und `cache: "no-store"`. Der Service Worker
beantwortet Anfragen an `/version.json` nie aus dem Cache, damit eine neue
Version sofort auffällt.

Verglichen werden die numerischen Teile der Versionen (`0.1.10` ist neuer
als `0.1.9`, `0.2.0` neuer als `0.1.9`). Ist die entfernte Version neuer,
erscheint oben in der Mitte ein Hinweis „Neue Version v0.1.1 verfügbar“ mit
einer Schaltfläche „Neu laden“, die die Seite neu lädt. Der Hinweis ist ein `role="status"`-Banner. Im Vollbild
wird er wie die Versionsnummer ausgeblendet.

Die automatische Prüfung ist standardmäßig an und lässt sich in den
Einstellungen über „Automatisch nach Updates suchen“ abschalten. Die Wahl
liegt in `localStorage["versionCheck"]` (`"on"`/`"off"`). Ist sie aus, wird
weder beim Start noch regelmäßig oder beim Sichtbarwerden angefragt.

## Alternatives Considered

### Version nur aus `version.json` laden

- Vorteil: nur eine Stelle zu pflegen.
- Nachteil: Ohne Netz oder Datei gäbe es keine Versionsanzeige; die App
  müsste für den Vergleich wissen, welche Version sie selbst ist.
- Verworfen.

### Update-Hinweis über den Service Worker (`updatefound`)

- Vorteil: direkt an den Lebenszyklus der App gekoppelt.
- Nachteil: Der Service Worker registriert sich nur bei Änderungen an
  `sw.js`; eine reine `version.json`-Änderung oder ein Vergleich mit der
  eigenen Version wäre nicht möglich. Die Prüfung über eine Datei ist
  unabhängig davon und auch für eingebettete Seiten nutzbar.
- Verworfen.

### Immer im Browser prüfen

- Vorteil: einfacher zu testen.
- Nachteil: Der Hinweis ist für die installierte App gedacht; im Browser
  genügt ein Neuladen. Die Prüfung würde sonst auch auf fremden Seiten
  unnötige Anfragen erzeugen.
- Verworfen.

## Consequences

- Bei einer neuen Version müssen `APP_VERSION` und `version.json` gemeinsam
  erhöht werden; der Test weist auf Abweichungen hin.
- Nach dem Erhöhen der App-Version außerdem die Service-Worker-Version
  erhöhen (ADR-003), damit CSS und JavaScript neu geladen werden.
- Der Update-Hinweis erscheint nicht in der Browser-Vollbildansicht. In der
  installierten App läuft die Prüfung, sofern die automatische Prüfung an ist.
