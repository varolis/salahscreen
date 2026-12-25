import AxeBuilder from "@axe-core/playwright";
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
const { check, finish } = createChecks("Barrierefreiheit (axe-core)");

async function scan(page, label) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  const details = result.violations
    .map((violation) => `${violation.id} (${violation.impact}, ${violation.nodes.length}): ${violation.nodes
      .slice(0, 3)
      .map((node) => node.target.join(" "))
      .join(" | ")}`)
    .join("\n      ");
  check(result.violations.length === 0, `${label}: keine Verstöße`, details);
}

try {
  for (const language of ["de", "tr", "ar"]) {
    const { context, page } = await newPage(browser, {
      language,
      extraStorage: { weatherCity: JSON.stringify({ id: "11002", city: "Berlin", lat: 52.52, lon: 13.4 }) },
    });
    await mockPrayerApi(page, weekData());
    await openApp(page, server.url);
    await waitForApp(page);
    check((await page.evaluate(() => document.documentElement.lang)) === language,
      `${language}: Sprachdatei ist aktiv`);
    if (language === "ar") {
      check((await page.evaluate(() => document.documentElement.dir)) === "rtl",
        "ar: Schreibrichtung RTL ist aktiv");
    }
    await scan(page, `Hauptansicht (${language})`);

    await page.click("#settingsButton");
    await scan(page, `Einstellungen (${language})`);

    await page.click("#settingsQibla");
    await scan(page, `Kıble-Dialog (${language})`);
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");

    await page.click("#helpButton");
    check(await page.isVisible("#helpModal"), `Hilfe-Dialog öffnet sich (${language})`);
    await scan(page, `Hilfe-Dialog (${language})`);
    await page.keyboard.press("Escape");

    await page.keyboard.press("m");
    check(await page.isVisible("#muteIndicator"), `Mute-Symbol sichtbar (${language})`);
    await scan(page, `Hauptansicht stumm (${language})`);
    await page.keyboard.press("m");
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}

finish();
