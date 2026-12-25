import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const LANGS = ["tr", "de", "en", "ar"];
export const BERLIN = "11002";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".mp3": "audio/mpeg",
};

/* Statischer Server für das Repository-Wurzelverzeichnis. */
export async function startServer() {
  const failedPaths = new Set();

  const server = http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const relative = pathname === "/" ? "/index.html" : pathname;
    const filePath = path.resolve(ROOT, "." + relative);

    if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) {
      response.writeHead(403);
      response.end("forbidden");
      return;
    }

    if (failedPaths.has(pathname)) {
      response.writeHead(404, { "Content-Type": "text/plain" });
      response.end("not found");
      return;
    }

    fs.readFile(filePath, (error, data) => {
      if (error) {
        response.writeHead(404, { "Content-Type": "text/plain" });
        response.end("not found");
        return;
      }
      response.writeHead(200, {
        "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      response.end(data);
    });
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  return {
    url: `http://127.0.0.1:${port}`,
    failPath(pathname, fail = true) {
      if (fail) failedPaths.add(pathname);
      else failedPaths.delete(pathname);
    },
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

export function createChecks(title) {
  const failures = [];
  let total = 0;

  return {
    check(condition, message, details) {
      total += 1;
      if (condition) {
        console.log(`  ok   ${message}`);
      } else {
        failures.push(message);
        console.log(`  FAIL ${message}`);
        if (details) console.log(`       ${details}`);
      }
    },
    finish() {
      console.log(`\n${title}: ${total - failures.length} von ${total} Prüfungen bestanden.`);
      if (failures.length) {
        process.exitCode = 1;
      }
    },
  };
}

export async function launchBrowser() {
  const channel = process.env.PLAYWRIGHT_CHANNEL || "chrome";
  try {
    return await chromium.launch({ channel, headless: true });
  } catch (error) {
    if (process.env.PLAYWRIGHT_CHANNEL) throw error;
    return chromium.launch({ headless: true });
  }
}

export function seedLanguage(language) {
  if (!language) return null;

  const list = JSON.parse(
    fs.readFileSync(path.join(ROOT, "sprachen/lang.json"), "utf8")
      .replace(/^\s*\/\/.*$/gm, "")
      .replace(/,(\s*\})/g, "$1")
  );
  const entry = list[language] || {};

  return JSON.stringify({
    code: language,
    name: entry.native || entry.english || language,
    dir: entry.dir === "rtl" ? "rtl" : "ltr",
    texts: readJson(`sprachen/${language}.json`)
  });
}

export async function newPage(browser, options = {}) {
  const {
    width = 1280,
    height = 800,
    city = BERLIN,
    language = null,
    extraStorage = {},
  } = options;

  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: "reduce",
    locale: "de-DE",
  });

  await context.addInitScript((seed) => {
    if (seed.city !== null && localStorage.getItem("selectedCityId") === null) {
      localStorage.setItem("selectedCityId", seed.city);
    }
    if (seed.language && localStorage.getItem("language") === null) {
      localStorage.setItem("language", seed.language);
    }
    for (const [key, value] of Object.entries(seed.extraStorage)) {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
    }
  }, { city, language: seedLanguage(language), extraStorage });

  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));

  return { context, page, errors };
}

export function prayerTimes(overrides = {}) {
  return {
    Imsak: "05:58",
    Gunes: "07:30",
    Ogle: "12:30",
    Ikindi: "15:30",
    Aksam: "18:00",
    Yatsi: "19:30",
    ...overrides,
  };
}

export function shortDate(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

export function prayerDay(date, times = prayerTimes()) {
  const pad = (value) => String(value).padStart(2, "0");
  return {
    MiladiTarihKisa: shortDate(date),
    HicriTarihKisa: "14.7.1448",
    HicriTarihUzun: "14 Recep 1448",
    MiladiTarihUzun: "x",
    MiladiTarihUzunIso8601: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T00:00:00.0000000+01:00`,
    GunesDogus: "08:14",
    GunesBatis: "15:53",
    KibleSaati: "08:51",
    ...times,
  };
}

/* Daten für sieben Tage um den 24.12.2026 */
export function weekData() {
  const data = [];
  for (let offset = -3; offset <= 3; offset += 1) {
    const day = new Date(2026, 11, 24);
    day.setDate(day.getDate() + offset);
    data.push(prayerDay(day));
  }
  return data;
}

export async function mockPrayerApi(page, data) {
  return page.route("**/ezanvakti.emushaf.net/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(data),
    })
  );
}

export async function openApp(page, baseUrl, query = "") {
  await page.goto(`${baseUrl}/index.html${query}`, { waitUntil: "load" });
}

export async function waitForApp(page) {
  await page.waitForSelector("#prayerTimes .prayerCard", { state: "visible", timeout: 15000 });
}

export function readJson(relative) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relative), "utf8"));
}
