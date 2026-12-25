# ADR-009: Vollbild und Gebetsalarm

## Status

Accepted

## Date

2026-12-24

## Context

Auf einem Wandtablet oder Fernseher soll die Anzeige im Vollbild ruhig
wirken; Zahnrad und WLAN-Symbol störten dort. Gleichzeitig muss der Zugang zu
den Einstellungen erhalten bleiben, wenn die App als installierte App läuft.

Zur Gebetszeit soll die Aufmerksamkeit auf das Ereignis gelenkt werden.
Zusätzlich zur Uhrzeit soll dabei die Gebetsrichtung sichtbar sein, ohne dass
der Nutzer den Kompass-Dialog öffnet.

## Decision

### Vollbild

Die App setzt `html[data-fullscreen="true"]`, wenn der Browser im Vollbild ist
(`getFullscreenElement()`) oder die einbettende Seite Vollbild meldet
(`parentFullscreen` über `postMessage`). In diesem Zustand werden
`#settingsButton`, `#networkIcon` und der Trenner in `.headerInfo` ausgeblendet.
Beim Verlassen erscheinen sie wieder.

Die installierte App (`display-mode: standalone` oder `fullscreen` ohne
Vollbild-Element) setzt diesen Zustand nicht: Dort bleibt das Zahnrad sichtbar,
sonst wären die Einstellungen nicht mehr erreichbar. Der bestehende
Vollbild-Button bleibt unverändert und schließt beim Klicken den
Einstellungsdialog.

### Gebetsalarm

`#prayerAlert` ist ein Vollbild-Overlay (`z-index: 5000`) mit
`role="alertdialog"`, `aria-modal` und `aria-labelledby`. Es erhält beim
Öffnen den Fokus, Escape schließt es und gibt den Fokus zurück. Es erscheint, sobald
die Uhrzeit eines Gebets erreicht ist (Toleranz 60 Sekunden) und wird je
Gebet und Tag einmal ausgelöst. Es zeigt:

- den übersetzten Titel „IT IS TIME“
- den Gebetsnamen in Grün
- die Uhrzeit in großer Schrift
- die Kompassrose mit Nadel und Kaaba auf der aktuellen Kıble-Peilung

Der Alarm blendet alle 0,8 Sekunden zwischen dunklem und hellem Hintergrund
und passt die Textfarben an. Die Rose wird aus dem Kıble-Dialog geklont und
mit derselben Funktion positioniert; sie blendet sich nach dem Text ein.
Ein Klick oder Tippen schließt den Alarm; nach 60 Sekunden verschwindet er
von selbst. Bei `prefers-reduced-motion` entfallen Blinken und Einblendung;
der Alarm bleibt statisch dunkel, die Rose ist sofort sichtbar. Ohne
Peilung bleiben Nadel und Kaaba blass.

Der Funktionstest öffnet den Alarm über `showPrayerAlert()`, prüft Kompassrose
und Nadelrichtung und schließt ihn per Klick.

## Accessibility-Ergänzung

Der Einstellungsdialog hat ebenfalls `role="dialog"`, `aria-modal` und eine
verknüpfte Überschrift; beim Schließen kehrt der Fokus zum Zahnrad zurück.
Die Fokusfalle behandelt auch den Fall, dass der Dialogcontainer selbst
fokussiert ist.

## Alternatives Considered

### Zahnrad auch in der installierten App ausblenden

- Vorteil: überall gleiche reduzierte Kopfzeile.
- Nachteil: In der installierten App gäbe es keinen Weg mehr zu den
  Einstellungen.
- Verworfen.

### Alarm nur mit Text, ohne Kompass

- Vorteil: weniger Elemente.
- Nachteil: Die Gebetsrichtung müsste extra geöffnet werden; gerade zur
  Gebetszeit ist sie nützlich.
- Verworfen.

## Consequences

- Wer im Browser-Vollbild die Einstellungen öffnen will, verlässt es zuerst
  (Escape oder Zurück-Geste).
- Die Rose im Alarm ist statisch nordorientiert; der Live-Kompass bleibt im
  Dialog (ADR-005).
