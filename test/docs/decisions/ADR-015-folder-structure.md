# ADR-015: Ordnerstruktur des Projekts

## Status

Accepted

## Date

2026-12-25

## Context

Nach dem Entfernen der alten Stände lagen die aktiven Dateien noch flach
nebeneinander im Wurzelverzeichnis. Mit wachsendem Umfang (CSS, zwei
Skripte, Icons, Audio, drei JSON-Datenquellen) war nicht mehr auf den ersten
Blick erkennbar, welche Datei wohin gehört. Gleichzeitig gibt es Dateien,
die aus technischen Gründen im Wurzelverzeichnis bleiben müssen:
`index.html` als Einstieg, `manifest.json` und `version.json` für die PWA
sowie `sw.js`, dessen Standard-Scope das Wurzelverzeichnis sein muss.

## Decision

Das Projekt ist nach Aufgabe gegliedert:

```
/
  index.html
  manifest.json
  sw.js
  version.json
  assets/
    css/
    js/
    icons/
    audio/
  data/
  sprachen/
  tests/
  docs/decisions/
  .agents/skills/
```

- **Wurzel:** Einstiegspunkt, PWA-Dateien, Konfiguration und Dokumentation
- **`assets/`:** ausgelieferte Gestaltung und Medien, getrennt nach
  `css`, `js`, `icons`, `audio`
- **`data/`:** Datenquellen, die zur Laufzeit geladen werden
  (`diyanet_stadtliste.json`, `stadt_koordinaten.json`,
  `city-corrections.json`)
- **`sprachen/`:** Sprachdateien und `lang.json` (bestehender Name bleibt,
  damit `sprache.js` und die Dokumentation stabil bleiben)
- **`tests/`, `docs/decisions/`, `.agents/`:** Entwicklung, Dokumentation
  und Agenten-Skills

Alle Pfade in `index.html`, `manifest.json`, `sw.js`, `salahscreen*.js`,
`eslint.config.js` und den Tests wurden angepasst. Der Service Worker
speichert die neuen Pfade; `DEFAULT_AUDIO` bleibt der Anzeigename, die
Wiedergabe nutzt `DEFAULT_AUDIO_URL`. Neue ausgelieferte Dateien gehören
in den passenden `assets/`- oder `data/`-Ordner und werden im
Service Worker (`CORE` bzw. `OPTIONAL`) eingetragen.

## Alternatives Considered

### `src/` und `dist/` mit Build-Schritt

- Vorteil: klare Trennung von Quelle und Ausgabe.
- Nachteil: SalahScreen hat bewusst keinen Build-Schritt (ADR-001); ein
  `dist/` würde doppelte Dateien erzeugen.
- Verworfen.

### Alles im Wurzelverzeichnis lassen

- Vorteil: kürzeste Pfade.
- Nachteil: keine Trennung nach Aufgabe, erschwert das Auffinden und
  vergrößert die Gefahr, Dateien beim Cache-Bump zu vergessen.
- Verworfen.

## Consequences

- Pfadänderungen müssen in `sw.js`, `manifest.json`, `index.html`, im
  Service Worker und in den Tests gemeinsam erfolgen.
- Die App-Version stieg mit dem Umbau von `0.1.0` auf `0.1.1`; die
  aktuellen Versionen stehen in `APP_VERSION`, `version.json` und `sw.js`.
- `tests/offline.mjs` prüft die neuen Cache-Pfade.
