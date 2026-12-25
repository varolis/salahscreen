import {
  LANGS,
  createChecks,
  readJson,
} from "./helpers.mjs";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./helpers.mjs";

const { check, finish } = createChecks("i18n-Tests");

const english = readJson("sprachen/en.json");
const keys = Object.keys(english);
const placeholders = (text) => (text.match(/\{\w+\}/g) || []).sort().join(",");

/* Alle Sprachen aus lang.json, die ohne // aktiv sind, brauchen eine Datei */
const languageList = fs.readFileSync(path.join(ROOT, "sprachen/lang.json"), "utf8")
  .split("\n")
  .filter((line) => !line.trim().startsWith("//"))
  .join("\n");
const active = [...languageList.matchAll(/"(\w+)"\s*:\s*\{/g)].map((match) => match[1]);
for (const code of active) {
  check(fs.existsSync(path.join(ROOT, "sprachen", `${code}.json`)), `Sprachdatei für ${code} vorhanden`);
}

for (const code of LANGS) {
  const texts = readJson(`sprachen/${code}.json`);
  const missing = keys.filter((key) => !(typeof texts[key] === "string" && texts[key].trim()));
  check(missing.length === 0, `${code}: alle Schlüssel übersetzt`, missing.slice(0, 5).join(" | "));

  const broken = keys.filter((key) => texts[key] && placeholders(texts[key]) !== placeholders(key));
  check(broken.length === 0, `${code}: Platzhalter wie in der Vorlage`, broken.slice(0, 5).join(" | "));
}

const vorlage = readJson("sprachen/vorlage.json");
check(Object.keys(vorlage).length >= keys.length, "Vorlage enthält alle Schlüssel");

const ar = readJson("sprachen/ar.json");
check(/"ar"\s*:\s*\{[^}]*"dir"\s*:\s*"rtl"/.test(languageList), "Arabisch ist als RTL markiert");
check(Boolean(ar["Qibla direction"]), "Arabische Übersetzung der Kıble-Texte vorhanden");

const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const dataT = [...html.matchAll(/data-t>\s*([^<]+?)\s*</g)].map((match) => match[1].trim().replace(/\s+/g, " "));
const unknown = dataT.filter((text) => text && !(text in english) && !/^[✕■…\-—]$/.test(text));
check(unknown.length === 0, "Alle festen Texte in index.html stehen in en.json", unknown.slice(0, 5).join(" | "));

finish();
