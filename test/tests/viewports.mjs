import {
  createChecks,
  launchBrowser,
  mockPrayerApi,
  newPage,
  openApp,
  startServer,
  waitForApp,
  weekData,
} from "./helpers.mjs";

const server = await startServer();
const browser = await launchBrowser();
const { check, finish } = createChecks("Viewport- und Überlaufprüfungen");

const sizes = [
  [360, 640, "Telefon klein"],
  [390, 844, "Telefon"],
  [768, 1024, "Tablet hochkant"],
  [1280, 800, "Laptop"],
  [1920, 1080, "Full HD"],
  [3840, 2160, "4K-TV"],
];

async function overflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

try {
  for (const [width, height, label] of sizes) {
    const { context, page, errors } = await newPage(browser, {
      width,
      height,
      extraStorage: { weatherCity: JSON.stringify({ id: "11002", city: "Berlin", lat: 52.52, lon: 13.4 }) },
    });
    await mockPrayerApi(page, weekData());
    await openApp(page, server.url);
    await waitForApp(page);

    check((await overflow(page)) <= 0, `${label} (${width}×${height}): Hauptansicht ohne seitlichen Überlauf`);

    await page.click("#settingsButton");
    check((await overflow(page)) <= 0, `${label}: Einstellungen ohne seitlichen Überlauf`);
    await page.keyboard.press("Escape");

    await page.click("#qiblaButton");
    const box = await page.locator("#qiblaModal .qiblaContent").boundingBox();
    check(box !== null && box.x >= 0 && box.x + box.width <= width, `${label}: Kıble-Dialog passt in die Breite`);
    await page.keyboard.press("Escape");

    await page.click("#helpButton");
    const helpBox = await page.locator("#helpModal .helpContent").boundingBox();
    check(helpBox !== null && helpBox.x >= 0 && helpBox.x + helpBox.width <= width, `${label}: Hilfe-Dialog passt in die Breite`);
    const helpScroll = await page.locator("#helpModal .helpContent").evaluate(el => getComputedStyle(el).overflowY);
    check(helpScroll === "auto" || helpScroll === "scroll", `${label}: Hilfe-Dialog ist scrollbar`);
    check(errors.length === 0, `${label}: keine JavaScript-Fehler`, errors.join("\n       "));
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}

finish();
