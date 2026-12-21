/**
 * Inlines the six Phase 2 SVG diagrams into index.html so the report
 * still shows every figure when the HTML file is opened on its own.
 *
 * From the repo root:  node docs/phase-2/embed-report-diagrams.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const reportPath = join(here, "index.html");

function escapeAttr(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");
}

function inlineSvg(svgText, prefix) {
  let svg = svgText.replace(/^\uFEFF/, "").replace(/^<\?xml[^>]*>\s*/u, "").trim();
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  const unique = [...new Set(ids)].sort((a, b) => b.length - a.length);
  for (const id of unique) {
    const next = `${prefix}-${id}`;
    svg = svg.replaceAll(`id="${id}"`, `id="${next}"`);
    svg = svg.replaceAll(`url(#${id})`, `url(#${next})`);
    svg = svg.replaceAll(`href="#${id}"`, `href="#${next}"`);
    svg = svg.replaceAll(`xlink:href="#${id}"`, `xlink:href="#${next}"`);
  }
  svg = svg.replace(/<svg\b([^>]*)>/, (_match, attrs) => {
    const cleaned = attrs
      .replace(/\swidth="[^"]*"/, "")
      .replace(/\sheight="[^"]*"/, "");
    return `<svg${cleaned}>`;
  });
  return svg;
}

function prefixFor(diagramPath) {
  const file = diagramPath.split("/").pop() || diagramPath;
  return file.replace(/\.svg$/i, "").replace(/[^a-zA-Z0-9]+/g, "-");
}

let html = readFileSync(reportPath, "utf8");

html = html.replace(
  /<div class="diagram-box"(?: data-diagram="([^"]+)" data-label="([^"]*)")?>\s*(?:<img src="([^"]+)" alt="([^"]*)">|<svg[\s\S]*?<\/svg>)\s*<\/div>/g,
  (_match, dataDiagram, dataLabel, imgSrc, imgAlt) => {
    const diagram = dataDiagram || imgSrc;
    const label = dataLabel || imgAlt || "";
    if (!diagram) {
      throw new Error("Diagram box is missing its SVG path");
    }
    const svgPath = join(here, diagram);
    const svg = inlineSvg(readFileSync(svgPath, "utf8"), prefixFor(diagram));
    return `<div class="diagram-box" data-diagram="${diagram}" data-label="${escapeAttr(label)}">\n          ${svg}\n        </div>`;
  },
);

const boxes = [...html.matchAll(/class="diagram-box"/g)];
if (boxes.length !== 6) {
  throw new Error(`Expected 6 diagram boxes, found ${boxes.length}`);
}
if (html.includes("<img ")) {
  throw new Error("Report still contains an img tag after embedding diagrams");
}

writeFileSync(reportPath, html, "utf8");
console.log(`Embedded 6 diagrams into ${reportPath}`);
