# ADR-006: Städtekorrekturen über `data/city-corrections.json`

## Status

Accepted

## Date

2026-12-24

## Context

Die Diyanet-Städteliste `data/diyanet_stadtliste.json` wird von der API
übernommen und enthält teilweise falsche oder veraltete Schreibweisen. Ein
Beispiel ist die ID 10091: „FALKENSE“ statt „FALKENSEE“. Die Liste soll
nicht von Hand bearbeitet werden, weil sie bei einem Update wieder
überschrieben würde.

## Decision

Korrekturen stehen in einer eigenen Datei `data/city-corrections.json`:

```json
{ "corrections": [ { "id": 10091, "city": "FALKENSEE" } ] }
```

Die Zuordnung erfolgt über die Diyanet-ID. Je Eintrag können `city`, `state`
und `country` gesetzt werden; leere Felder bleiben unverändert. Beim Laden
der Städteliste werden die Korrekturen über `applyCityCorrections()` in die
Liste eingearbeitet, bevor der Suchindex aufgebaut wird. Einträge mit
unbekannter ID werden in der Konsole gemeldet und ignoriert. Fehlt die Datei,
läuft die App mit der unveränderten Liste weiter.

`data/city-corrections.json` gehört zu den Pflichtdateien des Service Workers
(ADR-003). Der Funktionstest prüft, dass jede Korrektur-ID in der
Städteliste existiert und einen Stadtnamen nennt; die Städtesuche nach
„falkens“ muss „FALKENSEE“ liefern und „FALKENSE“ darf nicht mehr
erscheinen.

## Alternatives Considered

### `data/diyanet_stadtliste.json` direkt bearbeiten

- Vorteil: keine zweite Datei.
- Nachteil: Änderungen gehen beim nächsten Import der Liste verloren.
- Verworfen.

### Korrekturen in der Oberfläche bearbeitbar machen

- Vorteil: Nutzer könnten selbst korrigieren.
- Nachteil: Der Aufwand und die Gefahr, dass jede Installation eigene Daten
  pflegt, stehen in keinem Verhältnis; die Korrekturen sind allgemeingültig
  und gehören ins Repository.
- Zurückgestellt, derzeit nicht umgesetzt.

## Consequences

- Neue Korrekturen sind ein Eintrag in `data/city-corrections.json` mit der
  richtigen ID.
- Nach Änderungen an der Datei muss die Cache-Version erhöht werden.
