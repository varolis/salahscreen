import fs from "node:fs";
import path from "node:path";
import {
  ROOT,
  createChecks,
  launchBrowser,
  mockPrayerApi,
  newPage,
  openApp,
  readJson,
  startServer,
  waitForApp,
  weekData,
} from "./helpers.mjs";

const server = await startServer();
const browser = await launchBrowser();
const { check, finish } = createChecks("Funktionstests");

const versionFile = readJson("version.json");
check(/^\d+\.\d+\.\d+$/.test(versionFile.version), "version.json enthält eine Version (Major.Minor.Patch)");
{
  const source = fs.readFileSync(path.join(ROOT, "assets/js/salahscreen.js"), "utf8");
  const appVersion = /const APP_VERSION = "([^"]+)"/.exec(source);
  check(Boolean(appVersion) && appVersion[1] === versionFile.version,
    "APP_VERSION und version.json stimmen überein");
}

{
  const manifest = readJson("manifest.json");
  check(manifest.id === "salahscreen", "Manifest-ID ist salahscreen");
  check(fs.existsSync(path.join(ROOT, manifest.start_url)), "Manifest-Startseite existiert");
  for (const icon of manifest.icons) {
    check(fs.existsSync(path.join(ROOT, icon.src)), `Manifest-Icon ${icon.src} existiert`);
  }
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)]
    .map(match => match[1])
    .filter(url => !url.startsWith("data:"));
  const missing = refs.filter(url => !fs.existsSync(path.join(ROOT, url.split("?")[0])));
  check(missing.length === 0, "Alle Dateien aus index.html existieren", missing.join(" | "));
}

/* Korrekturdatei: jede ID muss in der Städteliste existieren. */
{
  const cities = readJson("data/diyanet_stadtliste.json");
  const correctionDoc = readJson("data/city-corrections.json");
  check(Array.isArray(correctionDoc.corrections) && correctionDoc.corrections.length > 0, "Städtekorrekturen vorhanden");
  for (const correction of correctionDoc.corrections) {
    const target = cities.find((city) => String(city.id) === String(correction.id));
    check(Boolean(target), `Korrektur-ID ${correction.id} existiert in der Städteliste`);
    check(typeof correction.city === "string" && correction.city.length > 0, `Korrektur-ID ${correction.id} nennt einen Stadtnamen`);
  }
}

try {
  /* Hauptansicht, Kıble-Dialog und Einstellungen */
  {
    const { context, page, errors } = await newPage(browser, {
      extraStorage: { weatherCity: JSON.stringify({ id: "11002", city: "Berlin", lat: 52.52, lon: 13.4 }) },
    });
    await mockPrayerApi(page, weekData());
    await openApp(page, server.url);
    await waitForApp(page);

    check((await page.textContent("#cityName")).includes("Berlin"), "Stadtname wird angezeigt");
    check((await page.textContent("#nextPrayerName")).trim() !== "-", "Nächstes Gebet wird angezeigt");
    check((await page.textContent("#appVersion")).trim() === "v" + versionFile.version, "Version steht unten rechts");

    await page.click("#qiblaButton");
    check(await page.isVisible("#qiblaModal"), "Kompass öffnet den Kıble-Dialog");
    check(/^Kâbe yönü: 13[0-9]°$/.test(await page.textContent("#qiblaBearing")), "Peilung für Berlin ist etwa 137°");
    check((await page.textContent("#qiblaCity")).startsWith("Berlin"), "Kıble-Dialog nennt die Stadt");
    check((await page.locator("#qiblaModal .qiblaScale text").count()) === 11, "Kompassrose zeigt die Gradskala");
    check((await page.getAttribute("#qiblaModal [role='dialog']", "aria-labelledby")) === "qiblaTitle", "Kıble-Dialog ist beschriftet");
    await page.keyboard.press("Escape");
    check(!(await page.isVisible("#qiblaModal")), "Escape schließt den Kıble-Dialog");

    await page.click("#settingsButton");
    check(await page.isVisible("#settingsModal"), "Einstellungen öffnen");
    check((await page.getAttribute("#settingsModal .modal", "role")) === "dialog", "Einstellungen sind ein Dialog");
    await page.keyboard.press("Shift+Tab");
    check(await page.evaluate(() => Boolean(document.activeElement.closest("#settingsModal .modal"))), "Umschalt+Tab bleibt in den Einstellungen");
    check(/^13[0-9]°$/.test(await page.textContent("#qiblaInfo")), "Kıble-Eintrag zeigt die Gradzahl");
    await page.click("#settingsQibla");
    check(await page.isVisible("#qiblaModal"), "Kıble-Eintrag öffnet den Dialog");
    check(await page.isVisible("#settingsModal"), "Einstellungen bleiben darunter offen");
    await page.keyboard.press("Escape");
    check(!(await page.isVisible("#qiblaModal")), "Escape schließt nur den Kıble-Dialog");
    check(await page.isVisible("#settingsModal"), "Einstellungen bleiben nach dem ersten Escape offen");
    await page.keyboard.press("Escape");
    check(!(await page.isVisible("#settingsModal")), "Zweites Escape schließt die Einstellungen");

    await page.evaluate(() => window.showPrayerAlert("Akşam", "18:00"));
    check(await page.isVisible("#prayerAlert"), "Gebetsalarm zeigt sich als Vollbild");
    check((await page.getAttribute("#prayerAlert", "role")) === "alertdialog", "Gebetsalarm ist als Alertdialog ausgezeichnet");
    check(await page.isVisible("#alertCompass .qiblaRose"), "Gebetsalarm zeigt die Kompassrose");
    const alertNeedle = await page.getAttribute("#alertCompass .qiblaNeedle", "transform");
    check(/^rotate\(13[0-9]\.\d 100 100\)$/.test(alertNeedle || ""), "Kompassnadel im Alarm zeigt nach Kıble", alertNeedle);
    const alertKaaba = await page.getAttribute("#alertCompass .qiblaKaabaShape", "transform");
    check(/^translate\(/.test(alertKaaba || ""), "Kaaba-Symbol sitzt im Alarm auf der Peilung");
    await page.click("#prayerAlert");
    check(!(await page.isVisible("#prayerAlert")), "Klick schließt den Gebetsalarm");

    check(errors.length === 0, "Keine JavaScript-Fehler auf der Hauptansicht", errors.join("\n       "));
    await context.close();
  }

  /* Kompass auf der Hauptseite ein- und ausschalten */
  {
    const { context, page, errors } = await newPage(browser);
    await mockPrayerApi(page, weekData());
    await openApp(page, server.url);
    await waitForApp(page);

    check(await page.isVisible("#qiblaButton"), "Kompass ist standardmäßig auf der Hauptseite sichtbar");
    await page.click("#qiblaButton");
    check(await page.isChecked("#qiblaShowButton"), "Schalter für den Kompass ist standardmäßig an");
    check(await page.isVisible("#qiblaModal"), "Schalter liegt im Kıble-Dialog");
    await page.uncheck("#qiblaShowButton");
    check(!(await page.isVisible("#qiblaButton")), "Ausgeschaltet: Kompass ist auf der Hauptseite ausgeblendet");
    const logoLeft = await page.evaluate(() => {
      const logo = document.querySelector(".brandIcon").getBoundingClientRect().x;
      const name = document.querySelector(".brandName").getBoundingClientRect().x;
      return logo < name;
    });
    check(logoLeft, "Ausgeschaltet: das Logo steht wieder links vom Namen");

    await page.reload({ waitUntil: "load" });
    await waitForApp(page);
    check(!(await page.isVisible("#qiblaButton")), "Die Einstellung bleibt nach dem Neuladen erhalten");

    await page.click("#settingsButton");
    await page.click("#settingsQibla");
    await page.check("#qiblaShowButton");
    check(await page.isVisible("#qiblaButton"), "Eingeschaltet: Kompass wieder sichtbar");
    check(errors.length === 0, "Keine JavaScript-Fehler beim Umschalten", errors.join("\n       "));
    await context.close();
  }

  /* Vollbild blendet Zahnrad und WLAN-Symbol aus */
  {
    const { context, page, errors } = await newPage(browser);
    await mockPrayerApi(page, weekData());
    await openApp(page, server.url);
    await waitForApp(page);

    await page.click("#settingsButton");
    await page.click("#fullscreenButton");
    await page.waitForFunction(() => document.fullscreenElement !== null &&
      document.documentElement.dataset.fullscreen === "true");

    check((await page.getAttribute("html", "data-fullscreen")) === "true", "Vollbild ist aktiv");
    check(!(await page.isVisible("#settingsButton")), "Vollbild: Zahnrad ausgeblendet");
    check(!(await page.isVisible("#helpButton")), "Vollbild: Hilfe-Symbol ausgeblendet");
    check(!(await page.isVisible("#networkIcon")), "Vollbild: WLAN-Symbol ausgeblendet");
    check(!(await page.isVisible("#appVersion")), "Vollbild: Versionsnummer ausgeblendet");

    await page.evaluate(() => document.exitFullscreen());
    await page.waitForFunction(() => document.fullscreenElement === null &&
      document.documentElement.dataset.fullscreen === "false");
    check(await page.isVisible("#settingsButton"), "Vollbild beendet: Zahnrad wieder sichtbar");
    check(await page.isVisible("#helpButton"), "Vollbild beendet: Hilfe-Symbol wieder sichtbar");
    check(await page.isVisible("#networkIcon"), "Vollbild beendet: WLAN-Symbol wieder sichtbar");
    check(await page.isVisible("#appVersion"), "Vollbild beendet: Version wieder sichtbar");
    check(errors.length === 0, "Keine JavaScript-Fehler beim Vollbild", errors.join("\n       "));
    await context.close();
  }

  /* Tastenkürzel und Stummschaltung */
  {
    const { context, page, errors } = await newPage(browser);
    await mockPrayerApi(page, weekData());
    await openApp(page, server.url);
    await waitForApp(page);

    check(!(await page.isVisible("#muteIndicator")), "Standardmäßig kein Mute-Symbol");
    await page.keyboard.press("m");
    check(await page.isVisible("#muteIndicator"), "M zeigt das Mute-Symbol oben in der Mitte");
    check((await page.evaluate(() => localStorage.getItem("audioMuted"))) === "on", "Stummschaltung wird gespeichert");

    await page.click("#settingsButton");
    check(await page.isChecked("#audioMuteToggle"), "Einstellung zeigt die Stummschaltung an");
    await page.keyboard.press("Escape");

    await page.click("#settingsButton");
    await page.click("#citySettings > summary");
    await page.fill("#citySearch", "m");
    check(await page.isVisible("#muteIndicator"), "M im Suchfeld schaltet die Stummschaltung nicht um");
    await page.keyboard.press("Escape");

    await page.click("#muteIndicator");
    check(!(await page.isVisible("#muteIndicator")), "Klick auf das Mute-Symbol hebt die Stummschaltung auf");
    check((await page.evaluate(() => localStorage.getItem("audioMuted"))) === "off", "Ton wieder an gespeichert");

    await page.evaluate(() => {
      window.__fsCalls = 0;
      window.__toggleFullscreenOrig = window.toggleFullscreen;
      window.toggleFullscreen = () => { window.__fsCalls += 1; };
    });
    await page.keyboard.press("f");
    check((await page.evaluate(() => window.__fsCalls)) === 1, "F ruft den Vollbild-Umschalter auf");
    await page.evaluate(() => { window.toggleFullscreen = window.__toggleFullscreenOrig; });

    await page.click("#helpButton");
    check(await page.isVisible("#helpModal"), "Fragezeichen öffnet die Hilfe");
    check((await page.locator("#helpModal .shortcutList li").count()) === 5, "Hilfe listet alle Tastenkürzel");
    check((await page.textContent("#helpTitle")).trim().length > 0, "Hilfe hat eine Überschrift");
    await page.keyboard.press("Tab");
    check((await page.evaluate(() => document.activeElement.id)) === "helpClose", "Tab bleibt im Hilfe-Dialog");
    await page.keyboard.press("Shift+Tab");
    check((await page.evaluate(() => document.activeElement.id)) === "helpClose", "Umschalt+Tab bleibt im Hilfe-Dialog");
    await page.keyboard.press("Escape");
    check(!(await page.isVisible("#helpModal")), "Escape schließt die Hilfe");

    await page.keyboard.press("h");
    check(await page.isVisible("#helpModal"), "H öffnet die Hilfe");
    await page.keyboard.press("Escape");
    check(!(await page.isVisible("#helpModal")), "Escape schließt die Hilfe nach H");

    check(await page.isVisible("#qiblaButton"), "Kompass ist vor Q sichtbar");
    await page.keyboard.press("q");
    check(!(await page.isVisible("#qiblaButton")), "Q blendet den Kompass auf der Hauptseite aus");
    check((await page.evaluate(() => localStorage.getItem("qiblaButton"))) === "off", "Q speichert das Ausblenden");
    check(!(await page.isVisible("#qiblaModal")), "Q öffnet nicht den Kıble-Dialog");
    await page.keyboard.press("q");
    check(await page.isVisible("#qiblaButton"), "Q blendet den Kompass wieder ein");
    check((await page.evaluate(() => localStorage.getItem("qiblaButton"))) === "on", "Q speichert das Einblenden");

    check(errors.length === 0, "Keine JavaScript-Fehler bei den Tastenkürzeln", errors.join("\n       "));
    await context.close();
  }

  /* Erster Start ohne Stadt: Standort bestimmen oder Städtesuche zeigen */
  {
    const { context, page, errors } = await newPage(browser, { city: null });
    await context.grantPermissions(["geolocation"], { origin: server.url });
    await context.setGeolocation({ latitude: 52.52, longitude: 13.405 });
    await mockPrayerApi(page, weekData());
    await openApp(page, server.url);
    await waitForApp(page);

    check((await page.textContent("#cityName")).includes("Berlin"), "Standort Berlin wählt Berlin");
    check((await page.evaluate(() => localStorage.getItem("selectedCityId"))) === "11002", "Nächste Stadt wird gespeichert");
    check(!(await page.isVisible("#settingsModal")), "Bei erfolgreichem Standort öffnet sich keine Städtesuche");
    check(errors.length === 0, "Keine JavaScript-Fehler bei der Standorterkennung", errors.join("\n       "));
    await context.close();
  }
  {
    const { context, page, errors } = await newPage(browser, { city: null });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "geolocation", {
        configurable: true,
        value: { getCurrentPosition(success, error) { error({ code: 1 }); } }
      });
    });
    await mockPrayerApi(page, weekData());
    await openApp(page, server.url);
    await page.waitForSelector("#settingsModal:not(.hidden)");

    check(await page.isVisible("#settingsModal"), "Ohne Standort öffnen sich die Einstellungen");
    check((await page.getAttribute("#citySettings", "open")) !== null, "Städtebereich ist aufgeklappt");
    check((await page.evaluate(() => localStorage.getItem("selectedCityId"))) === null, "Ohne Standort bleibt keine Stadt gespeichert");
    check(errors.length === 0, "Keine JavaScript-Fehler beim abgelehnten Standort", errors.join("\n       "));
    await context.close();
  }

  /* Version, Update-Hinweis und automatische Prüfung in der installierten App */
  {
    const { context, page, errors } = await newPage(browser, { language: "de" });
    await page.addInitScript(() => {
      const real = window.matchMedia.bind(window);
      window.matchMedia = query => query.includes("display-mode: standalone")
        ? { matches: true, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }
        : real(query);
    });
    const versionRequests = [];
    await page.route("**/version.json*", route => {
      versionRequests.push(route.request().url());
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ version: "9.9" }) });
    });
    await mockPrayerApi(page, weekData());
    await openApp(page, server.url);
    await waitForApp(page);
    await page.waitForSelector("#updateNotice:not(.hidden)");

    check(versionRequests.length >= 1, "Installierte App lädt version.json vom Ursprung");
    check((await page.textContent("#updateNoticeText")).includes("v9.9"), "Update-Hinweis nennt die neue Version");
    check((await page.textContent("#updateReloadButton")).trim().length > 0, "Update-Hinweis hat eine Neu-laden-Schaltfläche");
    check(await page.isChecked("#updateCheckToggle"), "Automatische Update-Prüfung ist standardmäßig an");

    const comparison = await page.evaluate(() => [
      window.compareVersions("0.2", "0.1"),
      window.compareVersions("0.10", "0.9"),
      window.compareVersions("0.1", "0.1"),
      window.compareVersions("v1.0", "0.9")
    ]);
    check(comparison.join(",") === "1,1,0,1", "Versionsvergleich zählt numerisch", comparison.join(","));

    await page.evaluate(() => { document.documentElement.dataset.fullscreen = "true"; });
    check(!(await page.isVisible("#updateNotice")), "Im Vollbild: kein Update-Hinweis");
    check(!(await page.isVisible("#appVersion")), "Im Vollbild: keine Versionsnummer");
    await page.evaluate(() => { document.documentElement.dataset.fullscreen = "false"; });
    check(await page.isVisible("#updateNotice"), "Nach dem Vollbild: Update-Hinweis wieder sichtbar");

    await page.click("#settingsButton");
    check(await page.isVisible("#fullscreenButton"), "Installierte App zeigt den Vollbild-Eintrag");
    await page.uncheck("#updateCheckToggle");
    check((await page.evaluate(() => localStorage.getItem("versionCheck"))) === "off", "Abschalten der Update-Prüfung wird gespeichert");
    await page.keyboard.press("Escape");
    await page.reload({ waitUntil: "load" });
    await waitForApp(page);
    const requestsAfterReload = versionRequests.length;
    await page.waitForTimeout(600);
    check(versionRequests.length === requestsAfterReload, "Ausgeschaltet: keine automatische Update-Anfrage");
    check(!(await page.isVisible("#updateNotice")), "Ausgeschaltet: kein Update-Hinweis");
    check(errors.length === 0, "Keine JavaScript-Fehler bei der Update-Prüfung", errors.join("\n       "));
    await context.close();
  }

  /* Erweiterter Smartswitch-Modus: Methode, Header, Token, Body */
  {
    const actions = {
      Imsak: [], Gunes: [], Ogle: [], Ikindi: [], Aksam: [], Yatsi: []
    };
    actions.Ogle = [{
      id: "adv1", type: "switch", on: true, offset: 0,
      url: "https://switch.example.test/light",
      method: "PUT", timeout: 5,
      headers: [{ name: "X-Test", value: "1" }, { name: "Bad Name", value: "x" }],
      authType: "bearer", token: "geheim", body: '{"prayer":"{prayer}","city":"{city}"}'
    }];
    const { context, page, errors } = await newPage(browser, {
      extraStorage: { prayerActions: JSON.stringify({ volume: 1, items: actions }) },
    });
    await mockPrayerApi(page, weekData());
    const requests = [];
    await page.route("**/switch.example.test/**", (route) => {
      const request = route.request();
      requests.push({
        method: request.method(),
        headers: request.headers(),
        body: request.postData(),
      });
      route.fulfill({ status: 200, contentType: "text/plain", body: "ok" });
    });
    await openApp(page, server.url);
    await waitForApp(page);

    await page.click("#settingsButton");
    await page.click("#actionSettings > summary");
    await page.locator("details.actionGroup").nth(2).locator("summary").click();
    const row = page.locator(".actionRow[data-id='adv1']");
    check(await row.locator(".advancedSwitch").evaluate((el) => el.classList.contains("hidden")), "Erweiterter Bereich ist standardmäßig zugeklappt");
    await row.locator("button", { hasText: "⚙" }).click();
    check(await row.locator(".advancedSwitch").isVisible(), "Zahnrad öffnet die erweiterten Optionen");
    check((await row.locator("select").first().inputValue()) === "PUT", "Methode PUT wird angezeigt");
    check((await row.locator("input[type='password']").inputValue()) === "geheim", "Token ist im Passwortfeld gespeichert");

    await row.locator("button", { hasText: "▶" }).click();
    await page.waitForFunction(() => document.querySelector("#statusMessage") && !document.querySelector("#statusMessage").classList.contains("hidden"));
    await page.waitForTimeout(300);
    check(requests.length === 1, "Test sendet genau eine Anfrage");
    const sent = requests[0] || { headers: {} };
    check(sent.method === "PUT", "Anfrage nutzt die Methode PUT");
    check(sent.headers["authorization"] === "Bearer geheim", "Bearer-Token wird als Authorization-Header gesendet");
    check(sent.headers["x-test"] === "1", "Eigener Header wird gesendet");
    check(sent.headers["bad name"] === undefined, "Ungültiger Header-Name wird nicht gesendet");
    check(sent.body === '{"prayer":"Öğle","city":"BERLIN"}', "Body ersetzt {prayer} und {city}", sent.body);

    check(errors.length === 0, "Keine JavaScript-Fehler im erweiterten Modus", errors.join("\n       "));
    await context.close();
  }

  /* Städtesuche zeigt die korrigierte Schreibweise */
  {
    const { context, page, errors } = await newPage(browser);
    await mockPrayerApi(page, weekData());
    await openApp(page, server.url);
    await waitForApp(page);

    await page.click("#settingsButton");
    await page.click("#citySettings > summary");
    await page.fill("#citySearch", "falkens");
    const results = await page.locator(".cityItem").allTextContents();
    check(results.some((text) => text.startsWith("FALKENSEE")), "Städtesuche zeigt FALKENSEE (Korrektur von 10091)");
    check(!results.some((text) => text.startsWith("FALKENSE /")), "Alte Schreibweise FALKENSE taucht nicht mehr auf");
    check(errors.length === 0, "Keine JavaScript-Fehler bei der Städtesuche", errors.join("\n       "));
    await context.close();
  }

  /* Sprachwechsel auf Deutsch */
  {
    const { context, page, errors } = await newPage(browser, { language: null });
    await mockPrayerApi(page, weekData());
    await openApp(page, server.url);
    await waitForApp(page);

    await page.click("#settingsButton");
    await page.selectOption("#languageSelect", "de");
    await page.waitForFunction(() => document.documentElement.lang === "de");
    check((await page.textContent("#settingsModal h2")).trim() === "Einstellungen", "Sprachwechsel übersetzt die Einstellungen");
    check((await page.getAttribute("#qiblaButton", "aria-label")) === "Kible-Richtung", "Kompass-Button ist auf Deutsch beschriftet");
    check(errors.length === 0, "Keine JavaScript-Fehler beim Sprachwechsel", errors.join("\n       "));
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}

finish();
