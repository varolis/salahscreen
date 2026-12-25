# ADR-012: Tastenkürzel, Stummschaltung und Vollbild in der installierten App

## Status

Accepted

## Date

2026-12-25

## Context

Auf einem Laptop oder Rechner mit Tastatur soll man Vollbild und Ton schnell
umschalten können, ohne die Einstellungen zu öffnen. Gleichzeitig soll man
sehen, wenn der Ton stummgeschaltet ist. Die installierte App blendete den
Vollbild-Eintrag in den Einstellungen bisher aus, weil `setupFullscreen()`
für `isInstalledApp()` abbrach; auf macOS ist die installierte App aber
nicht immer im Vollbild, sodass der Eintrag dort fehlte.

Oben in der Mitte erscheint bereits der Update-Hinweis. Das neue Mute-Symbol
darf sich mit ihm nicht überlappen.

## Decision

### Tastenkürzel

`setupShortcuts()` hört auf `keydown`:

- `F` schaltet Vollbild ein oder aus (in eingebetteten Seiten per
  `postMessage` an die Elternseite, sonst über `toggleFullscreen()`)
- `M` schaltet die Stummschaltung um

Kürzel werden ignoriert, wenn `Ctrl`, `Cmd` oder `Alt` gedrückt ist, bei
wiederholten Tastendrücken und wenn der Fokus in einem Textfeld, einer
Textarea, einem `select` oder einem editierbaren Bereich liegt. Checkboxen,
Schalter und Buttons blockieren die Kürzel nicht.

### Stummschaltung

`audioMuted` liegt in `localStorage["audioMuted"]` (`"on"`/`"off"`), Standard
ist Ton an. Ist er auf `"on"`, wird kein Gebetston abgespielt: `queueSound()`
und `playSound()` brechen ab, ein laufender Ton wird über `stopSound()`
angehalten und der Hinweis zum Freischalten des Tons entfällt. Die Lautstärke
bleibt unverändert gespeichert.

In den Einstellungen im Bereich Ezan und Smartswitch gibt es die Checkbox
„Audio stummschalten“. Zusätzlich erscheint bei Stummschaltung oben in der
Mitte ein rundes Mute-Symbol (MDI `volume-off`, bernsteinfarben). Es ist als
Button umgesetzt und hebt die Stummschaltung beim Klick auf. Das Symbol bleibt
auch im Vollbild sichtbar, weil es die Rückmeldung für die Taste `M` ist.

Das Mute-Symbol und der Update-Hinweis liegen in einem gemeinsamen Container
`.topCenter` (fixed, oben mittig, Spalte mit 8 px Abstand). Der Update-Hinweis
ist im Vollbild weiterhin ausgeblendet, das Mute-Symbol nicht.

### Vollbild-Eintrag in der installierten App

`setupFullscreen()` zeigt den Button, wenn `isFullscreenSupported()` gilt,
unabhängig davon, ob die App installiert ist. Nur wenn der Browser gar kein
Vollbild anbietet (z. B. iOS-Safari im Standalone-Modus), bleibt er
ausgeblendet. `isInstalledApp()` wird weiterhin für die Update-Prüfung
verwendet (ADR-010).

## Alternatives Considered

### Nur Schaltflächen in den Einstellungen

- Vorteil: keine Tastaturbelegung nötig.
- Nachteil: Vollbild und Ton wären während der Anzeige nur umständlich
  erreichbar.
- Verworfen.

### Mute-Symbol im Vollbild ausblenden

- Vorteil: ruhigeres Vollbild.
- Nachteil: Gerade im Vollbild ist die Rückmeldung nach `M` wichtig; sonst
  bliebe unklar, ob der Ton aus ist.
- Verworfen.

## Consequences

- Die Tasten `F` und `M` sind belegt, solange kein Textfeld den Fokus hat.
- Der Zustand der Stummschaltung überlebt Neustarts über `localStorage`.
- `tests/functional.mjs` prüft `M`, das Symbol, die Einstellung, den
  Klick zum Aufheben, den Tastenschutz im Suchfeld, `F` (über einen
  Spion am Vollbild-Umschalter) und den Vollbild-Eintrag in der installierten
  Simulation.
