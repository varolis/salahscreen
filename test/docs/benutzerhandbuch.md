# SalahScreen – Benutzerhandbuch

SalahScreen ist eine installierbare Web-App (PWA), die die Uhrzeit, das
nächste Gebet, alle täglichen Gebetszeiten und die Gebetsrichtung (Kıble) für
eine gewählte Stadt anzeigt. Die Gebetszeiten kommen von der Diyanet-API.
Die Oberfläche ist auf Deutsch, Türkisch, Englisch und Arabisch verfügbar.

Die Screenshots in diesem Handbuch wurden mit Beispieldaten für Berlin
erstellt. Uhrzeit, Datum und Zeiten können in deiner Installation abweichen.

![Hauptansicht](images/handbuch/hauptansicht.png)

## Aufbau dieses Handbuchs

Das Handbuch folgt den vier Bereichen von Diátaxis:

| Bereich | Abschnitte |
| --- | --- |
| Erklärung | Hauptansicht, Gebetsalarm, Datenschutz |
| Tutorial | Erstinstallation und erster Start |
| How-to | Bedienung, Kıble-Kompass, Stummschaltung, Einstellungen, Fehlerbehebung |
| Referenz | Tastenkürzel, Einstellungen und gespeicherte Daten |

Die Vorlage für weitere Handbücher steht in
[vorlage-benutzerhandbuch.md](vorlage-benutzerhandbuch.md).

## Die Hauptansicht

Die Hauptansicht besteht aus vier Bereichen:

- **Oben links:** Kompass-Symbol für den Kıble-Kompass, darunter die große
  Uhrzeit mit Datum nach gregorianischem und hijri Kalender.
- **Oben rechts:** gewählte Stadt mit Land, WLAN-Symbol (durchgestrichen und
  bernsteinfarben, wenn keine Verbindung besteht), Fragezeichen für die Hilfe
  und das Zahnrad für die Einstellungen.
- **Rechts:** das nächste Gebet mit der verbleibenden Zeit als Countdown und
  einem Fortschrittsbalken.
- **Unten:** sechs Kacheln für Morgengebet, Sonnenaufgang, Mittagsgebet,
  Nachmittagsgebet, Abendgebet und Nachtgebet. Die nächste aktive Kachel ist
  grün hervorgehoben.

Die Symbole der Kacheln folgen dem Tageslauf: Morgendämmerung, Sonnenaufgang,
die hoch stehende Mittagssonne, die tiefere Nachmittagssonne, Abendsonne und
Mond. Unten rechts steht die Versionsnummer der App.

## Bedienung auf einen Blick

| Bedienelement | Funktion |
| --- | --- |
| Zahnrad oben rechts | Einstellungen öffnen |
| Fragezeichen oben rechts | Hilfe mit Bedienung und Tastenkürzeln öffnen |
| Kompass oben links | Kıble-Kompass öffnen |
| Mute-Symbol oben in der Mitte | Erscheint nur bei Stummschaltung; Klick schaltet den Ton wieder ein |
| Gebetsalarm | Klick oder Tippen schließt ihn |

### Tastenkürzel

Die Kürzel funktionieren auf Rechnern mit Tastatur, solange der Fokus nicht in
einem Textfeld liegt. Mit Cmd, Ctrl oder Alt zusammen werden sie nicht
ausgelöst.

| Taste | Wirkung |
| --- | --- |
| `F` | Vollbild ein- oder ausschalten |
| `M` | Gebetstöne stumm oder wieder an |
| `Q` | Kıble-Kompass auf der Hauptseite ein- oder ausblenden |
| `H` | Hilfe öffnen oder schließen |
| `Esc` | Offenen Dialog oder Alarm schließen |

Die gleiche Übersicht findest du jederzeit über das **Fragezeichen** oben
rechts. Der Hilfe-Dialog ist scrollbar, wenn der Inhalt nicht ganz auf den
Bildschirm passt, und erscheint in der gewählten Sprache.

![Hilfe-Dialog](images/handbuch/hilfe.png)

## Kıble-Kompass

Ein Klick auf das Kompass-Symbol oben links öffnet den Kıble-Kompass. Alternativ
gelangst du über **Einstellungen → Kıble-Richtung** hinein.

![Kıble-Kompass](images/handbuch/kible-kompass.png)

Der Kompass zeigt:

- die **Gradzahl** der Richtung von Norden zur Kaaba,
- die **Kompassrose** mit Nordmarke, Nadel und Kaaba-Symbol (die Nadel zeigt
  zur Kaaba),
- die **Stadt**, für die die Richtung berechnet wurde,
- die **Kıble-Zeit** aus der Diyanet-API (die Uhrzeit, zu der die Sonne in
  Kıble-Richtung steht),
- den Schalter **„Kompass auf der Hauptseite anzeigen“**. Ist er aus, wird
  das Kompass-Symbol oben links ausgeblendet; das Logo rückt dann nach links.
  Die Taste `Q` schaltet dieselbe Einstellung.

Auf Geräten mit Lagesensor bietet der Dialog **„Live-Kompass“** an. Beim
ersten Start fragt der Browser bzw. das Betriebssystem nach der Freigabe.
Drehe das Gerät, bis die Nadel nach oben zeigt. Auf iOS muss die Freigabe im
Dialog bestätigt werden. Der Live-Kompass läuft nur, solange der Dialog offen
ist; bleibt ein Sensorwert aus, bleibt der feste Kompass aktiv.

Die Richtung wird aus den gespeicherten Koordinaten der Stadt berechnet
(`weatherCity`) oder aus den Sonnenauf- und -untergangszeiten geschätzt und
mit der lokalen Koordinatenliste abgeglichen. Kann keine Peilung berechnet
werden, bleiben Nadel und Kaaba-Symbol blass.

## Gebetsalarm

Zur Gebetszeit erscheint ein Vollbild-Alarm. Er zeigt den Titel „ES IST ZEIT“,
den Namen des Gebets, die Uhrzeit und eine Kompassrose mit der Kıble-Richtung.

![Gebetsalarm](images/handbuch/gebetsalarm.png)

- Der Alarm wechselt zwischen dunklem und hellem Hintergrund.
- Ein Klick oder Tippen schließt ihn; nach 60 Sekunden verschwindet er von
  selbst. Mit `Esc` lässt er sich ebenfalls schließen.
- Bei reduzierter Bewegung bleibt der Alarm statisch dunkel und die
  Kompassrose wird ohne Einblendung angezeigt.
- Ist ein Ezan-Ton aktiv und nicht stummgeschaltet, wird er abgespielt. Über
  den Button **„Ezanı durdur“** lässt er sich stoppen.
- Konfigurierte Smartswitch-Adressen werden zur eingestellten Zeit aufgerufen.

## Stummschaltung

Mit der Taste `M` oder der Checkbox **„Audio stummschalten“** in den
Einstellungen werden alle Gebetstöne stummgeschaltet. Ein laufender Ton wird
gestoppt. Ist der Ton stumm, erscheint oben in der Mitte ein rundes
Mute-Symbol. Ein Klick darauf oder erneutes Drücken von `M` schaltet den Ton
wieder ein. Die Lautstärke bleibt dabei unverändert gespeichert.

## Einstellungen

Das Zahnrad oben rechts öffnet die Einstellungen.

![Einstellungen](images/handbuch/einstellungen-uebersicht.png)

Jeder Bereich hat links ein Symbol und rechts eine kurze Zusammenfassung.
Die Bereiche lassen sich nacheinander aufklappen; beim Öffnen eines Bereichs
klappen die anderen zu.

### Ezan und Smartswitch

In diesem Bereich legst du für jede Gebetszeit fest, welche Töne und
Smartswitch-Aufrufe vor, zur oder nach der Zeit ausgelöst werden.

![Ezan und Smartswitch mit erweiterten Optionen](images/handbuch/einstellungen-smartswitch.png)

- **Gebetsgruppe aufklappen:** Jede Gebetszeit hat eine eigene Zeile mit
  Uhrzeit und Anzahl aktiver Aktionen. Ein Klick auf die Zeile klappt die
  Aktionen auf.
- **Aktion hinzufügen:** Mit **„+ Ton hinzufügen“** oder
  **„+ Schalter hinzufügen“** legst du eine neue Aktion an.
- **Aktivieren:** Die Checkbox links in der Zeile schaltet die Aktion ein
  oder aus.
- **Zeitpunkt:** Mit `−` und `+` verschiebst du die Aktion in Minuten vor oder
  nach der Gebetszeit (bis zu 120 Minuten). Die Uhrzeit der Aktion steht
  direkt daneben.
- **Ton auswählen:** Neue Ton-Aktionen verwenden `ezan.mp3`. Über das
  Symbol **📁** wählst du eine eigene Audiodatei (höchstens 25 MB). Sie wird
  lokal auf dem Gerät gespeichert.
- **Lautstärke:** Der Regler **„Lautstärke“** gilt für alle Töne.
- **Adresse testen:** Der Button **▶** sendet eine Testanfrage an die
  eingetragene Adresse und zeigt das Ergebnis in der Statuszeile an.
- **Entfernen:** Das **✕** löscht die Aktion.

Eine ungültige Adresse wird rot markiert und nicht gesendet. Die App
akzeptiert nur Adressen mit `http://` oder `https://`. Wurde die Seite über
https geöffnet, blockiert der Browser unverschlüsselte `http://`-Adressen
außer localhost; ein Hinweis erscheint im Bereich.

#### Erweiterte Smartswitch-Optionen

Das **Zahnrad** in einer Schalter-Zeile klappt die erweiterten Optionen auf:

- **Methode:** `GET`, `POST`, `PUT`, `PATCH` oder `DELETE`
- **Zeitlimit:** 1 bis 120 Sekunden (Standard: 10)
- **Authentifizierung:** keine oder Bearer-Token; der Token wird als
  `Authorization: Bearer …` gesendet
- **Header:** beliebig viele Name-Wert-Paare. Namen dürfen nur Buchstaben,
  Ziffern und Bindestriche enthalten; ungültige Namen werden nicht gesendet
- **Body:** für Anfragen außer GET. Platzhalter werden ersetzt:
  `{prayer}` (Gebetsname), `{time}` (Uhrzeit), `{city}` (Stadt), `{date}`
  (Datum)

Einfache Aufrufe ohne Zusatzoptionen (GET, keine Header, kein Body, kein
Token) werden wie bisher ohne CORS-Anforderung gesendet. Sobald Header, Token,
Body oder eine andere Methode verwendet werden, braucht der Server eine
CORS-Antwort. Viele Geräte im Heimnetz (z. B. Shelly oder Tasmota) erlauben
das nicht. Der Token wird unverschlüsselt im lokalen Speicher des Browsers
abgelegt; das ist im Dialog vermerkt.

### Stadt wählen

![Stadt wählen](images/handbuch/einstellungen-stadt.png)

Gib mindestens zwei Zeichen in das Suchfeld ein. Die Liste zeigt passende
Städte mit Bundesland und Land. Ein Klick auf einen Eintrag speichert die
Stadt und lädt die Gebetszeiten neu.

- Die Städteliste enthält Diyanet-IDs, Namen, Bundesland und Land. Namen
  werden zusätzlich über `data/city-corrections.json` korrigiert, ohne die
  Quelldatei zu verändern.
- Beim **ersten Start ohne gespeicherte Stadt** fragt die App nach dem
  Gerätestandort und wählt die nächstgelegene Stadt aus der Städteliste und
  der Koordinatenliste. Wird die Ortung abgelehnt oder ist sie nicht
  verfügbar, öffnet sich automatisch die Städtesuche.
- Der Gerätestandort wird nicht gespeichert; gespeichert wird die Stadt und
  ihre ungefähre Koordinate für die Kıble-Berechnung.

### Kıble-Richtung

Die Zeile zeigt die berechnete Gradzahl (bei Berlin etwa 137°). Ein Klick
öffnet denselben Kıble-Dialog wie das Kompass-Symbol oben links. Dort findest
du auch den Schalter für die Anzeige des Kompasses auf der Hauptseite.

### Sprache

Die Sprache wird aus der Liste gewählt und sofort angewendet. Die Texte
werden zur Laufzeit aus `sprachen/` geladen. Arabisch wird von rechts nach
links dargestellt. Die Auswahl bleibt auf dem Gerät gespeichert.

### Vollbild

Der Eintrag schaltet das Vollbild ein oder aus. Im Vollbild sind Zahnrad,
Hilfe-Symbol, WLAN-Symbol, der Trenner in der Kopfzeile, die Versionsnummer
und der Update-Hinweis ausgeblendet; der Mute-Hinweis bleibt sichtbar. Mit `F`
oder `Esc` bzw. der Zurück-Geste des Geräts verlässt man das Vollbild.

In der installierten App erscheint der Eintrag ebenfalls, sofern der Browser
die Fullscreen-API unterstützt. Fehlt sie, wird er ausgeblendet.

### Automatisch nach Updates suchen

Diese Option ist standardmäßig eingeschaltet. Eine installierte App liest
beim Start, alle fünf Minuten und beim Zurückkehren in den Vordergrund die
Datei `version.json` am Ursprungsort. Ist dort eine neuere Version
veröffentlicht, erscheint oben in der Mitte ein Hinweis mit der neuen
Versionsnummer und der Schaltfläche **„Neu laden“**.

- Im Vollbild wird der Hinweis ausgeblendet.
- Ist die Option ausgeschaltet, fragt die App nicht automatisch nach Updates.
- Die Versionsanzeige unten rechts zeigt immer die laufende Version.

## Erstinstallation und erster Start

SalahScreen ist als PWA installierbar. Voraussetzung ist eine Auslieferung
über HTTPS oder `localhost`; direkt per `file://` geöffnet funktionieren
weder Service Worker noch Standorterkennung.

1. Die Seite im Browser öffnen.
2. Im Browsermenü **„App installieren“** (Chrome/Edge) bzw. **„Zum
   Startbildschirm“** (Mobilgeräte) wählen.
3. Beim ersten Start ohne gespeicherte Stadt erscheint die Frage nach dem
   Standort. Erlauben wählen oder die Städtesuche nutzen.
4. Die App lädt die Gebetszeiten und speichert sie auf dem Gerät. Danach
   startet sie auch ohne Netz mit den zuletzt gespeicherten Zeiten.
5. Optional in den Einstellungen Sprache, Ezan-Ton, Smartswitch und Vollbild
   einrichten.

Der Service Worker speichert die App-Dateien, die Städteliste, die
Koordinatenliste, den Ezan-Ton und die Sprachdateien im Cache. Änderungen an
der App werden über die Versionsnummer im Cache getrennt (`?v=…`), sodass
nach einem Update keine alten Dateien geladen werden. Fremde Domains, etwa
die Gebetszeiten-API, werden vom Service Worker nicht zwischenspeichert; die
App speichert die geladenen Zeiten selbst im `localStorage`.

## Datenschutz und gespeicherte Daten

Alle Einstellungen bleiben auf dem Gerät (`localStorage`, für eigene Audiodateien
IndexedDB). Es gibt kein Benutzerkonto und keinen Server der App. Verbindungen
gehen an:

- `ezanvakti.emushaf.net` für die Gebetszeiten der gewählten Stadt,
- die selbst eingetragenen Smartswitch-Adressen,
- `version.json` am Ursprungsort der App für die Update-Prüfung.

## Fehlerbehebung

| Problem | Lösung |
| --- | --- |
| Keine Gebetszeiten sichtbar | Internetverbindung prüfen, Stadt in den Einstellungen wählen und die Seite neu laden |
| Kein Ton beim Gebetsalarm | Der Browser erlaubt Ton erst nach einer Interaktion: einmal auf die Seite tippen. Prüfen, ob die Aktion aktiv ist, die Lautstärke nicht auf 0 steht und der Ton nicht stummgeschaltet ist |
| Smartswitch-Anfrage schlägt fehl | Adresse und Methode prüfen. Bei erweiterten Optionen braucht der Server CORS; auf https-Seiten sind `http://`-Adressen außer localhost blockiert |
| Keine Kıble-Richtung | Die Stadt muss Koordinaten in der Koordinatenliste haben oder aus den Sonnenzeiten schätzbar sein; die Kıble-Zeit wird trotzdem angezeigt |
| Update-Hinweis erscheint nicht | Der Hinweis ist für die installierte App gedacht. „Automatisch nach Updates suchen“ muss an sein; im Browser genügt ein Neuladen der Seite |
| Veraltete Darstellung nach einem Update | Seite neu laden; die App verwendet Versionsnummern für CSS und JavaScript |

## Weitere Dokumentation

- [README](../README.md) – Überblick, Entwicklung und Projektstruktur
- [Architekturentscheidungen](decisions/README.md) – ADR-001 bis ADR-016
- [AGENTS.md](../AGENTS.md) – Arbeitsregeln für Agenten und Mitwirkende
- [Vorlage für Benutzerhandbücher](vorlage-benutzerhandbuch.md)
- [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md) – Lizenzen der Symbole
