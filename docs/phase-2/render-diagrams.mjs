/**
 * Renders docs/phase-2/diagrams/*.puml to SVG.
 * Requires Java and tools/plantuml.jar.
 *
 *   node docs/phase-2/render-diagrams.mjs
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const diagrams = join(here, "diagrams");
const jar = join(here, "../../tools/plantuml.jar");

if (!existsSync(jar)) {
  console.error("Missing tools/plantuml.jar");
  process.exit(1);
}

const sources = readdirSync(diagrams).filter((name) => name.endsWith(".puml"));
const result = spawnSync(
  "java",
  ["-jar", jar, "-tsvg", "-charset", "UTF-8", ...sources.map((name) => join(diagrams, name))],
  { stdio: "inherit" },
);

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

console.log(`Rendered ${sources.length} diagrams`);
