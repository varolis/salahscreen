# Änderungsprotokoll

Hier stehen die funktionalen Änderungen von SalahScreen, also alles, was beim
Benutzen auffällt. Technische Entscheidungen stehen in `docs/decisions/`, die
Bedienung im `docs/benutzerhandbuch.md`.

Neueste Version zuerst. In Klammern steht die Cache-Version aus `sw.js`.

## 0.1.14 – 26.12.2026 (Cache 52)

### Neu

- Einstellungen, Hilfe und Kıble-Dialog lassen sich mit den Pfeiltasten der
  Fernbedienung bedienen. Die Ansicht scrollt mit, OK schaltet um.
- Auf breiten Bildschirmen stehen neben langen Fenstern große Knöpfe ▲ und ▼
  zum Scrollen, für Fernseher mit Mauszeiger.
- Auch ohne Vollbild wählt eine Pfeiltaste auf der Hauptseite das Zahnrad.

### Behoben

- Auf dem Fernseher waren die unteren Gebetszeiten in den Einstellungen, z. B.
  Yatsı, nicht erreichbar.

## 0.1.13 – 25.12.2026 (Cache 51)

### Neu

- Im Vollbild erscheinen Zahnrad und Hilfe wieder, sobald jemand eine Taste
  drückt, tippt oder die Maus bewegt. Nach 8 Sekunden ohne Eingabe
  verschwinden sie.
- Neuer Knopf „Vollbild beenden“, der nur im Vollbild erscheint.
- Bedienung mit der Fernbedienung: Eine Pfeiltaste oder OK wählt „Vollbild
  beenden“, die Pfeiltasten wechseln zu Hilfe und Zahnrad, OK löst aus.
- Alles funktioniert auch auf der Seite mit Wetterleiste.

## 0.1.12 – 25.12.2026 (Cache 50)

### Neu

- Die Wetterleiste mit 7 Tagen ist wieder da (`indexweather.html`). Sie
  übernimmt Stadt und Sprache aus der App.
- Der Testknopf ▶ eines Tons zeigt einen Hinweis, wenn der Ton stummgeschaltet
  ist.

### Behoben

- Kurze Meldungen lagen hinter den geöffneten Einstellungen. Dadurch war das
  Ergebnis beim Testen eines Smart Switch nicht zu sehen.

## 0.1.0 bis 0.1.11 – 24. und 25.12.2026 (Cache 22 bis 49)

Überarbeitung durch Hakan auf Basis von Version 21.

### Neu

- Kıble-Kompass auf der Hauptseite und als eigener Dialog, auf dem Handy auch
  live. Der Kompass auf der Hauptseite lässt sich ausblenden.
- Der Gebetsalarm zeigt zusätzlich die Kıble-Richtung.
- Stummschaltung für alle Töne, mit Symbol oben in der Mitte.
- Hilfe-Dialog über das Fragezeichen.
- Tastenkürzel: `F` Vollbild, `M` stumm, `Q` Kompass ein- oder ausblenden,
  `H` Hilfe.
- Beim ersten Start wird die nächstgelegene Stadt über den Standort bestimmt.
  Ohne Freigabe öffnet sich die Städtesuche.
- Smart Switch mit erweiterten Optionen: Methode, Header, Bearer-Token, Body
  mit Platzhaltern und Zeitlimit.
- Die Versionsnummer steht unten rechts. Die installierte App meldet neue
  Versionen, abschaltbar in den Einstellungen.
- Der Vollbild-Eintrag erscheint auch in der installierten App.

### Geändert

- Im Vollbild sind Zahnrad, Hilfe und WLAN-Symbol ausgeblendet.
- Neue Symbole und Farben für die Gebetszeiten, Symbole in den Einstellungen,
  farbiger Hintergrund hinter den Datumszeilen.
- Falsch geschriebene Städtenamen werden korrigiert angezeigt, z. B.
  Falkensee.
- Dialoge lassen sich vollständig mit der Tastatur bedienen.

### Entfernt

- Seite mit Wetterleiste (seit 0.1.12 wieder enthalten).

## Version 21 – 24.12.2026

Bis hier wurde nur die Cache-Version gezählt.

### Geändert

- Die App sucht nur noch nach den vier vorhandenen Sprachen. Weitere Sprachen
  sind in `sprachen/lang.json` mit `//` auskommentiert und werden durch
  Entfernen des `//` aktiviert.

## Version 20 – 24.12.2026

### Neu

- „Ezan“ und „Smartswitch“ sind ein gemeinsamer Bereich. Je Gebetszeit sind
  beliebig viele Töne und Schalter möglich.
- Jede Aktion startet wahlweise vor, zu oder nach der Gebetszeit, einstellbar
  mit − und + bis 120 Minuten.
- Jede Aktion lässt sich einzeln ein- und ausschalten und mit ▶ testen.
- Töne sind auch zum Sonnenaufgang möglich.

### Geändert

- Neue Töne verwenden `ezan.mp3`, eine andere Datei ist je Ton wählbar.
- Überschneiden sich mehrere Töne, laufen sie nacheinander.
- Bisherige Einstellungen werden automatisch übernommen.
