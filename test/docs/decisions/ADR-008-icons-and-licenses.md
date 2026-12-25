# ADR-008: Symbole und Lizenzen

## Status

Accepted

## Date

2026-12-24

## Context

Die Gebetskacheln brauchten Symbole für Morgendämmerung, Sonnenaufgang,
Mittag, Nachmittag, Abend und Nacht. Selbst gezeichnete Umrisse wirkten zu
simpel. Nach einem Vergleich freier Bibliotheken (Tabler Icons, Lucide,
Phosphor, Meteocons, Solar Icons) fiel die Wahl auf die gefüllten,
zweifarbigen Symbole von Solar Icons. Für Kopfzeile und Einstellungen kamen
Icons aus Material Design Icons hinzu.

Die App soll im Offline-Betrieb und auf Geräten ohne CDN funktionieren.
Deshalb werden die Symbole als Pfaddaten direkt in die vorhandenen Dateien
eingebettet und nicht zur Laufzeit geladen.

## Decision

Gebetskacheln (`PRAYER_ICONS` in `assets/js/salahscreen.js`), Stil Bold Duotone,
24 × 24:

| Gebet | Icon | Farbe | Bedeutung |
| --- | --- | --- | --- |
| Imsak (Sabah) | `sun-fog` | `#ffd9a0` | Morgendämmerung, Sonne über Dunst |
| Gunes | `sunrise` | `#ffb35c` | Sonnenaufgang am Horizont |
| Ogle | `sun` | `#fff3a0` | Mittag, größte und hellste Sonne |
| Ikindi | `sun-2` | `#ffe07a` | Nachmittag, kleiner und etwas dunkler |
| Aksam | `sunset` | `#ffb35c` | Abendgebet, Sonne am Horizont |
| Yatsi | `moon-stars` | `#6ff0dc` | Nacht, Mond mit Sternen |

Quelle: Solar Icons von 480 Design, Lizenz CC BY 4.0. Die Farben setzt CSS
über Klassen wie `.prayerIcon.sun`; die Pfaddaten bleiben unverändert.
In der Kachel stehen die Symbole für Mittag und Nachmittag etwas höher als
die übrigen (CSS `translateY(-64%)` bzw. `-28%`, `overflow: visible`), der
Mittag am höchsten.

Weitere Icons aus Material Design Icons (Pictogrammers, Apache 2.0):

- Kopfzeile: `wifi` (mit Offline-Schrägstrich)
- Einstellungen: `bell-ring`, `map-marker`, `compass`, `translate`,
  `fullscreen`

Die Namensnennung steht in `THIRD-PARTY-NOTICES.md` und wird im README
erwähnt. Die Kompassrose und das Kaaba-Symbol sind eigene SVGs aus dem
Projekt.

## Alternatives Considered

### Tabler Icons (Outline)

- Vorteil: MIT-Lizenz, sehr passende Namen (`sunrise`, `sun-high`, `sun-low`,
  `sunset`).
- Nachteil: Die schlichten Umrisse wirkten im Test zu einfach.
- Verworfen.

### Meteocons

- Vorteil: farbige, detaillierte Wettersymbole, MIT.
- Nachteil: feste Farben statt `currentColor`, dadurch schlechter an die
  gewünschte Helligkeitsabstufung anpassbar; kein passendes Paar für Mittag
  und Nachmittag.
- Verworfen.

### Emoji oder CDN-Symbole

- Vorteil: kein Pfaddaten-Aufwand.
- Nachteil: Emoji sehen je nach Betriebssystem unterschiedlich aus; ein CDN
  scheitert offline und ist ein zusätzlicher Abruf.
- Verworfen.

## Consequences

- CC BY 4.0 verlangt die Namensnennung; sie muss bei Weitergabe erhalten
  bleiben.
- Die Pfaddaten vergrößern `assets/js/salahscreen.js` und `index.html` geringfügig,
  vermeiden aber Netzanfragen.
- Ein Wechsel der Bibliothek braucht eine neue ADR und eine Aktualisierung
  von `THIRD-PARTY-NOTICES.md`.
