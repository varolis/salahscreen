# ADR-005: Kıble-Kompass und Standortbestimmung

## Status

Accepted

## Date

2026-12-24

## Context

Die App zeigt die Gebetsrichtung (Kıble) für die gewählte Stadt. Die
Städteliste enthält keine Koordinaten. Für die Wetterleiste bestimmte
SalahScreen den Standort bereits aus den Sonnenauf- und -untergangszeiten
und ordnete ihn über `data/stadt_koordinaten.json` (GeoNames, CC BY 4.0) einem Ort
zu. Die Diyanet-API liefert `KibleSaati`, aber keine Gradzahl.

Der Kompass soll auf der Hauptseite sichtbar sein, im Dialog genutzt werden
können und beim Gebetsalarm die Richtung zeigen. Auf Geräten mit Lagesensor
ist ein Live-Kompass sinnvoll.

## Decision

Die Peilung wird mit der Großkreisformel zur Kaaba (21,422487° N,
39,826206° O) berechnet. Als Standort dient in dieser Reihenfolge:

1. gespeicherte Koordinaten unter `localStorage["weatherCity"]`, wenn die
   Stadt-ID übereinstimmt (von der bestehenden Wetter-Funktion geschrieben),
2. sonst das Ergebnis von `findPosition()`: Schätzung aus den Sonnenzeiten,
   kombiniert mit dem nächstgelegenen Ort aus `data/stadt_koordinaten.json` im
   Umkreis von 50 km; bei Polargebieten ein eindeutiger Ort nördlich oder
   südlich von 60 Grad.

Ohne ausreichende Daten bleiben Nadel und Kaaba-Symbol blass (Klasse
`no-bearing`); `KibleSaati` aus den Tagesdaten wird trotzdem angezeigt.

Die Oberfläche:

- Kompass-Button oben links in der Kopfzeile (Pfeil/Kompassrose) und Eintrag
  „Kıble yönü“ in den Einstellungen mit Gradzahl
- Dialog mit großer Rose, Gradskala, Nordmarke, Kaaba-Symbol, Nadel,
  Gradzahl, Stadt, `KibleSaati` und Hinweistext
- Kaaba-Symbol bleibt waagerecht (keine Drehung), sitzt außen auf der
  Peilung (`KAABA_RADIUS = 88`, zweifache Größe) und darf über den Ring
  hinausragen (`overflow: visible`)
- Schalter „Kompass auf der Hauptseite anzeigen“ im Kıble-Dialog; Standard
  ist an. Gespeichert wird `localStorage["qiblaButton"]` mit `"on"`/`"off"`.
  Bei `"off"` verschwindet der Button und das Moschee-Logo steht wieder links
  vor dem Namen
- Der Gebetsalarm blendet eine Kopie der Rose unter der Uhrzeit ein
  (ADR-009)

Live-Kompass: Wenn `DeviceOrientationEvent` vorhanden ist, bietet der Dialog
„Canlı pusula“ an. Auf iOS wird die Freigabe über
`DeviceOrientationEvent.requestPermission()` im Klick angefragt. Die App
nutzt `webkitCompassHeading`, sonst `alpha` aus einem absoluten
`deviceorientation`-Ereignis (`360 - alpha`). Die Scheibe dreht sich um die
negative Geräteausrichtung; Nadel und Kaaba bleiben relativ dazu auf der
Peilung. Der Listener läuft nur, solange der Dialog offen ist. Bleibt ein
Sensorwert länger als 2,5 Sekunden aus oder wird die Freigabe verweigert,
bleibt der feste Kompass aktiv.

## Alternatives Considered

### Nur `KibleSaati` anzeigen

- Vorteil: keine Standortberechnung nötig.
- Nachteil: man sieht keine Richtung und keinen Kompass, nur eine Uhrzeit.
- Verworfen.

### Standort über eine Geocoding-API holen

- Vorteil: genaue Koordinaten.
- Nachteil: zusätzlicher Dienst, Netzabhängigkeit und Datenschutzfrage.
  Die Daten aus `data/stadt_koordinaten.json` und den Sonnenzeiten reichen aus.
- Verworfen.

### Kompass dauerhaft in der Kopfzeile lassen

- Vorteil: immer sichtbar.
- Nachteil: unruhige Kopfzeile auf kleinen Geräten; deshalb ist der Button
  abschaltbar.
- Teilweise übernommen (abschaltbarer Button).

## Consequences

- Die Peilung ist so genau wie die geschätzte Lage (meist wenige Kilometer);
  für die Gebetsrichtung reicht das aus.
- Der Live-Kompass ist nur im Dialog aktiv und wird beim Schließen beendet.
- Die Rose im Alarm ist eine Kopie derselben SVG-Struktur und wird mit
  denselben Transformationen aktualisiert.
- `tests/functional.mjs` prüft die Peilung für Berlin (ca. 137°), Dialog,
  Escape, den Schalter und den Kompass im Alarm.
