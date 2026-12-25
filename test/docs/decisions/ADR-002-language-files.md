# ADR-002: Sprachdateien unter `sprachen/`

## Status

Accepted

## Date

2026-12-24

## Context

Die Oberfläche soll in mehreren Sprachen verfügbar sein, darunter Arabisch
mit Schreibrichtung von rechts nach links. Die App brachte bereits
`assets/js/sprache.js` mit: Der englische Text im Code ist zugleich der Schlüssel, die
Übersetzungen liegen in `sprachen/<kürzel>.json`, und `sprachen/lang.json`
listet die verfügbaren Sprachen. Später kamen Texte für den Kıble-Kompass,
den erweiterten Smartswitch-Dialog und den Kompass-Schalter hinzu.

Eine neue Sprache soll ohne Codeänderung und ohne Build angelegt werden
können. Gleichzeitig müssen vorhandene `localStorage`-Schlüssel kompatibel
bleiben.

## Decision

Die Übersetzungen liegen weiterhin in `sprachen/`:

- `tr.json` (Standardsprache und Rückfall), `de.json`, `en.json`, `ar.json`
- `vorlage.json` mit allen Schlüsseln und leeren Werten als Vorlage
- `lang.json` mit der Liste der aktiven Sprachen; `ar` trägt `"dir": "rtl"`

Der englische Text im Code und in den `data-t`-Attributen des HTML ist der
Schlüssel. `t(text, vars)` ersetzt `{name}`-Platzhalter. Statische Texte werden
über `data-t`, `data-t-label` und `data-t-placeholder` angewandt, dynamische
Texte rufen `t()` direkt auf. Fehlt ein Schlüssel, erscheint der englische
Schlüssel selbst.

Die gewählte Sprache liegt unter `localStorage["language"]`, die zuletzt
gefundenen Sprachen unter `localStorage["foundLanguages"]`. Beide Schlüssel
und das bisherige Dateiformat bleiben unverändert.

Der Service Worker führt `/sprachen/` network-first, damit geänderte
Übersetzungen sofort ankommen; beim Installieren werden die Sprachdateien
zusätzlich optional in den Cache gelegt (ADR-003). Ein Test in
`tests/i18n.mjs` prüft, dass alle Schlüssel in allen vier Sprachen übersetzt
sind, die Platzhalter übereinstimmen und alle festen Texte aus `index.html`
in `en.json` vorkommen.

## Alternatives Considered

### Übersetzungen in JavaScript-Objekten

- Vorteil: kein zusätzlicher Abruf.
- Nachteil: eine neue Sprache oder Textänderung bräuchte eine Änderung an
  JavaScript und einen neuen Cache-Stand; die vorhandene Struktur ging
  verloren.
- Verworfen.

### Sprachtabelle automatisch vom Server ermitteln

- Vorteil: keine `lang.json`-Pflege.
- Nachteil: Webserver liefern keine Ordnerlisten; die App müsste viele
  Kürzel raten. `lang.json` ist die bewusste Liste der unterstützten
  Sprachen.
- Verworfen.

## Consequences

- Neue Texte müssen in allen vier Sprachdateien und in `vorlage.json`
  ergänzt werden; der i18n-Test erinnert daran.
- Platzhalter in Übersetzungen müssen dieselben Namen wie im englischen
  Schlüssel tragen.
