# [Name der Anwendung] – Benutzerhandbuch

> Vorlage für ein deutschsprachiges Benutzerhandbuch im Markdown-Format.
> Aufbau orientiert sich an Diátaxis (Tutorial, How-to, Referenz,
> Erklärung). Platzhalter in eckigen Klammern ersetzen, nicht benötigte
> Abschnitte löschen.

[Kurzbeschreibung: Was ist die Anwendung, für wen ist sie gedacht, was
leistet sie in zwei bis drei Sätzen?]

Die Screenshots in diesem Handbuch wurden mit Beispieldaten für [Ort/Stadt]
erstellt. [Hinweis auf mögliche Abweichungen, z. B. Version oder Zeiten.]

![Hauptansicht](images/handbuch/[hauptansicht].png)

## Aufbau dieses Handbuchs

| Bereich | Inhalt |
| --- | --- |
| Erklärung | Was die Anwendung ist und wie die Hauptansicht aufgebaut ist |
| Tutorial | Erste Schritte und Einrichtung |
| How-to | Bedienung und typische Aufgaben |
| Referenz | Tastenkürzel, Einstellungen und gespeicherte Daten |
| Fehlerbehebung | Häufige Probleme und Lösungen |

## Die Hauptansicht (Erklärung)

[Beschreibung der Hauptansicht. Screenshot mit Alternativtext und kurzer
Bildunterschrift.]

- **Bereich 1:** [Was ist dort zu sehen?]
- **Bereich 2:** [Was ist dort zu sehen?]

## Erste Schritte (Tutorial)

1. [Voraussetzung nennen, z. B. Browser, Installation, Konto.]
2. [Schritt 1.]
3. [Schritt 2.]
4. [Ergebnis beschreiben: Was sieht der Benutzer danach?]

![Schritt 2](images/handbuch/[schritt-2].png)

## Bedienung (How-to)

### [Aufgabe 1, z. B. Dialog öffnen]

| Bedienelement | Funktion |
| --- | --- |
| [Symbol/Button] | [Wirkung] |
| [Symbol/Button] | [Wirkung] |

### [Aufgabe 2, z. B. Einstellungen ändern]

[Beschreibung der Aktion und der sichtbaren Rückmeldung.]

### Tastenkürzel

| Taste | Wirkung |
| --- | --- |
| `[Taste]` | [Wirkung] |

Hinweis: [Gültigkeitsbereich, z. B. nicht in Textfeldern.]

## Konfiguration (Referenz)

### [Bereich 1 der Einstellungen]

![Einstellungen](images/handbuch/[einstellungen].png)

- **[Option]:** [Bedeutung, Wertebereich, Standardwert.]
- **[Option]:** [Bedeutung, Wertebereich, Standardwert.]

### [Bereich 2 der Einstellungen]

[Beschreibung.]

## Datenschutz und gespeicherte Daten

- Lokal gespeichert: [z. B. Einstellungen im `localStorage`.]
- Externe Verbindungen: [Welche Dienste werden aufgerufen, warum?]
- [Hinweis zu sensiblen Daten, z. B. Token oder Standort.]

## Fehlerbehebung

| Problem | Lösung |
| --- | --- |
| [Problem] | [Lösung] |
| [Problem] | [Lösung] |

## Weitere Dokumentation

- [README](../README.md) – Überblick und Entwicklung
- [Architekturentscheidungen](decisions/README.md) – Entscheidungen und Gründe
- [AGENTS.md](../AGENTS.md) – Regeln für Mitwirkende und Agenten

## Screenshots erzeugen

Screenshots gehören nach `docs/images/handbuch/` und werden im Markdown
relativ eingebunden:

```markdown
![Bildbeschreibung](images/handbuch/dateiname.png)
```

PDF-Versionen werden bei Bedarf mit `npm run docs:pdf` erzeugt. Für eine
eigene Datei:

```sh
npm run docs:pdf -- docs/[dateiname].md
```
