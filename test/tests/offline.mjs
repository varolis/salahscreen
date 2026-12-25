import {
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
const { check, finish } = createChecks("Offline- und Service-Worker-Tests");

const sw = await (await fetch(`${server.url}/sw.js`)).text();
const version = /const VERSION = "(\d+)"/.exec(sw)[1];
const cacheName = `salahscreen-v${version}`;

try {
  const { context, page, errors } = await newPage(browser);
  await mockPrayerApi(page, weekData());
  await openApp(page, server.url);
  await waitForApp(page);

  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction((name) => caches.has(name), cacheName, { timeout: 15000 });

  const cached = await page.evaluate(async (name) => {
    const cache = await caches.open(name);
    return (await cache.keys()).map((request) => new URL(request.url).pathname + new URL(request.url).search);
  }, cacheName);

  for (const file of ["/assets/js/sprache.js", "/assets/js/salahscreen.js", "/assets/js/salahscreen-places.js", "/assets/js/salahscreen-actions.js", "/assets/js/salahscreen-smartswitch.js", "/assets/js/salahscreen-app.js", "/assets/css/salahscreen.css", "/data/diyanet_stadtliste.json", "/data/city-corrections.json", "/sprachen/de.json"]) {
    const found = cached.some((entry) => entry.startsWith(file));
    check(found, `Cache enthält ${file}`);
  }

  check(readJson("data/city-corrections.json").corrections.length > 0, "Korrekturdatei ist in der Vorlage vorhanden");

  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 15000 });
  server.failPath("/sprachen/de.json");
  const fallbackStatus = await page.evaluate(() => fetch("sprachen/de.json", { cache: "no-store" }).then(response => response.status));
  server.failPath("/sprachen/de.json", false);
  check(fallbackStatus === 200, "Serverfehler: networkFirst liefert die gespeicherte Sprachdatei");

  await context.setOffline(true);
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(1000);
  check((await page.textContent("#cityName")).trim() !== "…", "Offline: Seite startet mit gespeicherter Stadt");
  check(await page.isVisible("#qiblaButton"), "Offline: Kompass-Button sichtbar");
  check(errors.length === 0, "Offline: keine JavaScript-Fehler", errors.join("\n       "));
  await context.close();
} finally {
  await browser.close();
  await server.close();
}

finish();
