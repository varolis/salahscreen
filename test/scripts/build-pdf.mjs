import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { marked } from "marked";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT_DIR = path.join(ROOT, "docs", "pdf");
const DEFAULT_INPUT = "docs/benutzerhandbuch.md";

const MIME = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml"
};

const PRINT_CSS = `
  @page { size: A4; margin: 18mm 16mm 20mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    color: #14213d;
    font-family: "Avenir Next", "Segoe UI", system-ui, -apple-system, sans-serif;
    font-size: 10.5pt;
    line-height: 1.55;
  }
  h1 { margin: 0 0 14pt; color: #143c8f; font-size: 24pt; line-height: 1.15; }
  h2 { margin: 20pt 0 8pt; color: #143c8f; font-size: 16pt; border-bottom: 1px solid #cdd9ee; padding-bottom: 4pt; page-break-after: avoid; }
  h3 { margin: 14pt 0 6pt; color: #0f3177; font-size: 12.5pt; page-break-after: avoid; }
  p, li { orphans: 3; widows: 3; }
  a { color: #143c8f; text-decoration: none; }
  img { display: block; max-width: 100%; height: auto; margin: 10pt auto 14pt; border: 1px solid #d5deec; border-radius: 8px; page-break-inside: avoid; }
  ul, ol { margin: 6pt 0 10pt; padding-left: 20pt; }
  li { margin-bottom: 3pt; }
  code { padding: 1px 4px; border-radius: 4px; background: #eef2f8; color: #0f3177; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.92em; }
  pre { padding: 10pt; border-radius: 8px; background: #0f2a3a; color: #ffffff; overflow: hidden; white-space: pre-wrap; page-break-inside: avoid; }
  pre code { padding: 0; background: none; color: inherit; }
  table { width: 100%; margin: 8pt 0 12pt; border-collapse: collapse; font-size: 9.5pt; }
  th, td { padding: 5pt 7pt; border: 1px solid #cdd9ee; text-align: left; vertical-align: top; }
  th { background: #eef4fb; color: #143c8f; }
  tr { page-break-inside: avoid; }
  h1 + p, h2 + p { margin-top: 0; }
  hr { border: none; border-top: 1px solid #cdd9ee; margin: 14pt 0; }
`;

function embedImages(html, markdownFile) {
  const baseDir = path.dirname(markdownFile);

  return html.replace(/<img\b[^>]*>/g, tag => tag.replace(/src="([^"]+)"/, (match, source) => {
    const imagePath = path.resolve(baseDir, source);

    if (!fs.existsSync(imagePath)) {
      console.warn(`Bild nicht gefunden: ${source}`);
      return match;
    }

    const mime = MIME[path.extname(imagePath).toLowerCase()] || "application/octet-stream";
    const data = fs.readFileSync(imagePath).toString("base64");
    return `src="data:${mime};base64,${data}"`;
  }));
}

function documentTitle(markdown, fallback) {
  const heading = markdown.match(/^#\s+(.+)$/m);
  return heading ? heading[1].trim() : fallback;
}

async function buildPdf(browser, inputRelative) {
  const input = path.resolve(ROOT, inputRelative);

  if (!fs.existsSync(input)) {
    throw new Error(`Markdown-Datei nicht gefunden: ${inputRelative}`);
  }

  const markdown = fs.readFileSync(input, "utf8");
  const title = documentTitle(markdown, path.basename(input, ".md"));
  const body = embedImages(marked.parse(markdown, { gfm: true }), input);
  const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>${title.replace(/[<>&]/g, "")}</title>
<style>${PRINT_CSS}</style>
</head>
<body>
${body}
</body>
</html>`;

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  const output = path.join(OUTPUT_DIR, `${path.basename(input, ".md")}.pdf`);
  await page.pdf({
    path: output,
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: '<div style="width:100%;text-align:center;font-size:8px;color:#556077"><span class="pageNumber"></span> / <span class="totalPages"></span></div>'
  });
  await page.close();
  console.log(`${path.relative(ROOT, output)} (${(fs.statSync(output).size / 1024).toFixed(0)} KB)`);
}

async function launch() {
  const channel = process.env.PLAYWRIGHT_CHANNEL || "chrome";

  try {
    return await chromium.launch({ channel, headless: true });
  } catch (error) {
    if (process.env.PLAYWRIGHT_CHANNEL) throw error;
    return chromium.launch({ headless: true });
  }
}

const inputs = process.argv.slice(2).length ? process.argv.slice(2) : [DEFAULT_INPUT];
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const browser = await launch();
try {
  for (const input of inputs) await buildPdf(browser, input);
} finally {
  await browser.close();
}
