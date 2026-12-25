# ADR-004: Smartswitch-Anfragen und erweiterte Konfiguration

## Status

Accepted

## Date

2026-12-24

## Context

Zu jeder Gebetszeit können Klänge und Smartswitch-Adressen hinterlegt werden.
Die einfache Adresse sendet beim Erreichen der Zeit eine GET-Anfrage. Geräte
und Dienste wie Shelly, Tasmota, Home Assistant oder IFTTT verlangen aber
teilweise eine andere Methode, eigene Header, ein Token oder einen Body.

Im Browser gelten zwei Einschränkungen:

- Eine Seite über https darf keine `http://`-Adressen außer localhost aufrufen.
- Eigene Header, `Authorization` oder Methoden außer GET/POST/HEAD lösen eine
  CORS-Preflight-Anfrage aus, die der Server beantworten muss. Viele Geräte
  im Heimnetz beantworten sie nicht.

Bei `mode: "no-cors"` gibt es keinen Preflight, aber eigene Header sind nicht
erlaubt und die Antwort ist nicht lesbar.

## Decision

Die Aktionen je Gebetszeit liegen in `localStorage["prayerActions"]` als
`{ volume, items: { Imsak: [...], ... } }`. Jede Smartswitch-Aktion hat:

- `url` (nur `http://` oder `https://`), `on`, `offset` (Minuten)
- `method`: `GET`, `POST`, `PUT`, `PATCH` oder `DELETE`, Standard `GET`
- `timeout`: 1 bis 120 Sekunden, Standard 10
- `headers`: Liste aus `{ name, value }`; Namen müssen
  `^[A-Za-z0-9-]+$` entsprechen, ungültige Namen werden nicht gesendet
- `authType`: `none` oder `bearer`, dazu `token`
- `body` für Anfragen außer GET

Alte Einstellungen aus `audioSettings` und `switchSettings` werden beim ersten
Start über `migrateOldSettings()` in dieses Format übernommen.

Eine Anfrage ohne Zusatzoptionen (GET, kein Body, keine Header, kein Token)
läuft wie bisher als `no-cors` und gilt als gesendet, wenn `fetch` nicht
scheitert. Jede andere Anfrage läuft als `cors` mit Methode, Headern und
Body; Erfolg ist `response.ok`. Ein Bearer-Token wird als
`Authorization: Bearer <token>` gesendet. Im Body ersetzen `{prayer}`,
`{time}`, `{city}` und `{date}` die Werte der Gebetszeit. Fehlgeschlagene
Anfragen werden nach 3 Sekunden einmal wiederholt.

Die Oberfläche zeigt pro Smartswitch-Adresse ein Zahnrad, das den
erweiterten Bereich ein- und ausklappt (`aria-expanded`, `aria-controls`).
Dort stehen Methode, Zeitlimit, Authentifizierung, Token, Header-Liste mit
Hinzufügen/Entfernen und Body. Das Token ist ein Passwortfeld; ein Hinweis
erklärt, dass es unverschlüsselt auf dem Gerät gespeichert wird. Eine
ungültige Adresse wird als ungültig markiert und nicht gesendet. Bei
https-Seiten mit http-Adresse erscheint die vorhandene Warnung.

## Alternatives Considered

### Alle Anfragen über CORS

- Vorteil: einheitlich, lesbare Antworten.
- Nachteil: einfache Shelly- oder Tasmota-Aufrufe ohne CORS-Antwort würden
  nicht mehr funktionieren.
- Verworfen.

### Alle Anfragen als `no-cors`

- Vorteil: erreicht Geräte ohne CORS.
- Nachteil: keine Header, kein Token, keine anderen Methoden.
- Verworfen.

### Proxy auf einem Server

- Vorteil: CORS und gemischte Inhalte wären kein Problem.
- Nachteil: braucht ein Backend und würde Zugangsdaten an einen fremden
  Server schicken; SalahScreen ist eine statische Seite.
- Verworfen.

## Consequences

- Einfache Adressen funktionieren weiter wie vorher.
- Erweiterte Anfragen schlagen bei Geräten ohne CORS oder Preflight-Unterstützung
  fehl; das lässt sich im Browser nicht umgehen.
- Der Token liegt im Klartext in `localStorage`. Das ist in der Oberfläche
  und hier dokumentiert.
- `tests/functional.mjs` prüft Methode, Header, Token, Body-Platzhalter und
  die Behandlung ungültiger Header-Namen.
