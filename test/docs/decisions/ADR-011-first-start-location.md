# ADR-011: Standorterkennung beim ersten Start

## Status

Accepted

## Date

2026-12-25

## Context

Beim ersten Start ohne gespeicherte Stadt öffnete SalahScreen direkt die
Städtesuche. Der Browser bzw. macOS fragte nie nach dem Standort, weil die
App `navigator.geolocation` nicht nutzte. In den Betriebssystem-Einstellungen
stand die Standortberechtigung daher auf aus. Wer die App installiert und
sofort nutzen möchte, musste die Stadt von Hand suchen.

Die App hat bereits `data/diyanet_stadtliste.json` (Diyanet-IDs, Namen, Länder)
und `data/stadt_koordinaten.json` (Koordinatenpaare je ID, GeoNames, CC BY 4.0).
Damit lässt sich ein Gerätestandort einer Stadt zuordnen, ohne einen
zusätzlichen Dienst aufzurufen.

## Decision

Ist beim Start `localStorage["selectedCityId"]` leer, versucht die App zuerst
den Gerätestandort über `navigator.geolocation.getCurrentPosition` zu
ermitteln (`enableHighAccuracy: false`, Zeitlimit 10 Sekunden, höchstens
10 Minuten alte Position). Währenddessen zeigt die Statuszeile „Standort wird
ermittelt …“.

Bei Erfolg durchsucht `findNearestCity()` alle Koordinatenpaare aus
`data/stadt_koordinaten.json`, deren ID in der Städteliste vorkommt, und wählt
das Paar mit der kleinsten Entfernung (Großkreisnäherung wie bei
`distanceKm`). Die zugehörige Stadt-ID wird unter `selectedCityId` gespeichert
und der normale Start mit Gebetszeiten, Wetter-Stadt und Kıble läuft weiter.
Der Gerätestandort selbst wird nicht gespeichert.

Bei Ablehnung, Fehler, fehlender API oder wenn keine Stadt gefunden wird,
erscheint „Standort nicht verfügbar. Bitte wähle eine Stadt.“ und die
Einstellungen öffnen sich mit aufgeklappter Städtesuche wie bisher. Wählt der
Nutzer während der laufenden Standortabfrage bereits manuell eine Stadt, wird
das Ergebnis der Abfrage verworfen und überschreibt die Auswahl nicht.

Die Abfrage läuft nur, wenn keine Stadt gespeichert ist; bei jedem späteren
Start mit gespeicherter Stadt wird kein Standort angefragt. Sie funktioniert
nur in sicheren Kontexten (HTTPS oder `localhost`); darunter meldet der
Browser einen Fehler und die App fällt auf die manuelle Auswahl zurück.

## Alternatives Considered

### Standort nur auf Knopfdruck abfragen

- Vorteil: keine Berechtigungsabfrage beim ersten Start.
- Nachteil: Nutzer müssten einen zusätzlichen Schritt finden; das Ziel war
  eine sofort nutzbare App nach der Installation.
- Verworfen; die manuelle Auswahl bleibt als Rückfall jederzeit möglich.

### Externe Geocoding-API

- Vorteil: Adressgenaue Zuordnung.
- Nachteil: zusätzlicher Dienst, Netzabhängigkeit und Datenschutzfrage; die
  lokale Koordinatenliste reicht für die Stadtauswahl aus.
- Verworfen.

## Consequences

- Beim ersten Start fragt der Browser bzw. das Betriebssystem nach der
  Standortberechtigung. Wird sie erlaubt, erscheint die App in den
  Systemeinstellungen unter „Standort“.
- Die Zuordnung ist so genau wie die Ortsnamen in `data/stadt_koordinaten.json`
  (meist wenige Kilometer); für Gebetszeiten und Kıble genügt das.
- `tests/functional.mjs` prüft mit Playwright die erlaubte Ortung (Berlin →
  ID 11002) und die abgelehnte Ortung mit aufgeklappter Städtesuche.
- Neue Texte „Standort wird ermittelt …“ und „Standort nicht verfügbar.
  Bitte wähle eine Stadt.“ sind in de, en, tr und ar übersetzt.
