/**
 * Renders phase-2/diagrams/*.svg on explicit grids matching the .mmd sources.
 * Each SVG includes UML 2.5.1 compartments, relationship markers, and a legend.
 *
 * From studio/:  npm run render:classes
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const diagramDir = join(here, "diagrams");

const FONT_UI = "Arial, Helvetica, sans-serif";
const FONT_MONO = "Consolas, 'Liberation Mono', monospace";

const C = {
  ink: "#3f3f46",
  text: "#18181b",
  muted: "#52525b",
  border: "#3f3f46",
  cluster: "#71717a",
  platform: "#3f3f46",
  classFill: "#f8fafc",
  interfaceFill: "#f0fdf4",
  abstractFill: "#eff6ff",
  enumFill: "#fefce8",
  voFill: "#f4f4f5",
  packageFill: "#f4f4f5",
  externalFill: "#ffffff",
  headerDivider: "#d4d4d8",
  legendBg: "#ededed",
  white: "#ffffff",
};

const CHAR_W_MONO = 6.35;
const CHAR_W_TITLE = 7.4;
const CHAR_W_STEREO = 6.0;
const PAD_X = 14;
const LINE_H = 15;
const SECTION_PAD_Y = 7;

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function measureBox(spec) {
  const stereoW = spec.stereo ? (`<<${spec.stereo}>>`).length * CHAR_W_STEREO : 0;
  const titleW = spec.name.length * CHAR_W_TITLE + 8;
  const attrW = (spec.attrs ?? []).reduce((m, s) => Math.max(m, s.length * CHAR_W_MONO), 0);
  const methW = (spec.methods ?? []).reduce((m, s) => Math.max(m, s.length * CHAR_W_MONO), 0);
  const minW = spec.minW ?? 170;
  const w = Math.max(minW, Math.ceil(Math.max(stereoW, titleW, attrW, methW) + PAD_X * 2));

  const headerH = spec.stereo ? 40 : 28;
  const attrs = spec.attrs ?? [];
  const methods = spec.methods ?? [];
  const showCompartments = !spec.compact && (attrs.length > 0 || methods.length > 0);
  const attrH = attrs.length > 0 ? attrs.length * LINE_H + SECTION_PAD_Y * 2 : 0;
  const methH = methods.length > 0 ? methods.length * LINE_H + SECTION_PAD_Y * 2 : 0;
  const bodyH = showCompartments ? attrH + methH : (spec.sub ? spec.sub.length * LINE_H + SECTION_PAD_Y * 2 : 0);
  const h = headerH + bodyH;
  return { w, h, headerH, attrH, methH, showCompartments };
}

function fillFor(stereo) {
  switch (stereo) {
    case "interface":
      return C.interfaceFill;
    case "abstract":
      return C.abstractFill;
    case "enumeration":
      return C.enumFill;
    case "valueObject":
      return C.voFill;
    case "external":
      return C.externalFill;
    case "package":
      return C.packageFill;
    default:
      return C.classFill;
  }
}

function renderMarkerDefs() {
  return `<defs>
  <marker id="arrow-open" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
    <path d="M 1 1 L 11 6 L 1 11" fill="none" stroke="${C.ink}" stroke-width="1.3"/>
  </marker>
  <marker id="arrow-triangle" viewBox="0 0 14 14" refX="13" refY="7" markerWidth="11" markerHeight="11" orient="auto-start-reverse">
    <path d="M 1 1 L 13 7 L 1 13 Z" fill="${C.white}" stroke="${C.ink}" stroke-width="1.3"/>
  </marker>
  <marker id="diamond-filled" viewBox="0 0 16 12" refX="1" refY="6" markerWidth="12" markerHeight="10" orient="auto-start-reverse">
    <path d="M 1 6 L 8 1 L 15 6 L 8 11 Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="1.1"/>
  </marker>
  <marker id="diamond-hollow" viewBox="0 0 16 12" refX="1" refY="6" markerWidth="12" markerHeight="10" orient="auto-start-reverse">
    <path d="M 1 6 L 8 1 L 15 6 L 8 11 Z" fill="${C.white}" stroke="${C.ink}" stroke-width="1.1"/>
  </marker>
</defs>`;
}

function renderBox(b) {
  const fill = fillFor(b.stereo);
  const dash = b.stereo === "external" ? ` stroke-dasharray="6 3"` : "";
  const isAbstract = b.stereo === "abstract";
  const fontStyle = isAbstract ? ` font-style="italic"` : "";
  const parts = [];

  if (b.stereo === "package") {
    const tabW = Math.min(82, Math.max(52, b.w * 0.3));
    parts.push(`<rect x="${b.x}" y="${b.y - 12}" width="${tabW}" height="12" fill="${fill}" stroke="${C.border}" stroke-width="1.2"/>`);
  }

  parts.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${fill}" stroke="${C.border}" stroke-width="1.2"${dash}/>`);

  if (b.stereo) {
    parts.push(
      `<text x="${b.x + b.w / 2}" y="${b.y + 14}" text-anchor="middle" font-family="${FONT_UI}" font-size="10.2" fill="${C.muted}">&lt;&lt;${esc(b.stereo)}&gt;&gt;</text>`
    );
    parts.push(
      `<text x="${b.x + b.w / 2}" y="${b.y + 30}" text-anchor="middle" font-family="${FONT_UI}" font-size="12.5" font-weight="700"${fontStyle} fill="${C.text}">${esc(b.name)}</text>`
    );
  } else {
    parts.push(
      `<text x="${b.x + b.w / 2}" y="${b.y + 19}" text-anchor="middle" font-family="${FONT_UI}" font-size="12.5" font-weight="700" fill="${C.text}">${esc(b.name)}</text>`
    );
  }

  const lineStartY = b.y + b.headerH;
  if (b.showCompartments) {
    let curY = lineStartY;
    const attrs = b.attrs ?? [];
    const methods = b.methods ?? [];

    if (attrs.length > 0) {
      parts.push(`<line x1="${b.x}" y1="${curY}" x2="${b.x + b.w}" y2="${curY}" stroke="${C.headerDivider}" stroke-width="1"/>`);
      curY += SECTION_PAD_Y;
      for (const a of attrs) {
        parts.push(`<text x="${b.x + PAD_X - 4}" y="${curY + 10}" font-family="${FONT_MONO}" font-size="10.4" fill="${C.text}">${esc(a)}</text>`);
        curY += LINE_H;
      }
      curY += SECTION_PAD_Y;
    }

    if (methods.length > 0) {
      parts.push(`<line x1="${b.x}" y1="${curY}" x2="${b.x + b.w}" y2="${curY}" stroke="${C.headerDivider}" stroke-width="1"/>`);
      curY += SECTION_PAD_Y;
      for (const m of methods) {
        const isAbsMethod = m.includes(")*");
        const cleanM = isAbsMethod ? m.replace(")*", ")") : m;
        const mStyle = isAbsMethod ? ` font-style="italic"` : "";
        parts.push(`<text x="${b.x + PAD_X - 4}" y="${curY + 10}" font-family="${FONT_MONO}" font-size="10.4"${mStyle} fill="${C.text}">${esc(cleanM)}</text>`);
        curY += LINE_H;
      }
    }
  } else if (b.sub && b.sub.length > 0) {
    let curY = lineStartY;
    parts.push(`<line x1="${b.x}" y1="${curY}" x2="${b.x + b.w}" y2="${curY}" stroke="${C.headerDivider}" stroke-width="1"/>`);
    curY += SECTION_PAD_Y;
    for (const line of b.sub) {
      parts.push(`<text x="${b.x + b.w / 2}" y="${curY + 10}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" fill="${C.muted}">${esc(line)}</text>`);
      curY += LINE_H;
    }
  }

  return `<g id="${esc(b.name)}" class="uml-node">\n  ${parts.join("\n  ")}\n</g>`;
}

function anchor(b, side, t = 0.5) {
  switch (side) {
    case "top":
      return [b.x + b.w * t, b.y];
    case "bottom":
      return [b.x + b.w * t, b.y + b.h];
    case "left":
      return [b.x, b.y + b.h * t];
    case "right":
      return [b.x + b.w, b.y + b.h * t];
    default:
      return [b.x + b.w / 2, b.y + b.h / 2];
  }
}

function renderHaloText(x, y, text, size = 10, color = C.text) {
  return `<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT_UI}" font-size="${size}" fill="${color}" stroke="${C.white}" stroke-width="3.5" paint-order="stroke">${esc(text)}</text>`;
}

function renderEdge(edge, placed, ctx) {
  const fromBox = placed.get(edge.from);
  const toBox = placed.get(edge.to);
  if (!fromBox || !toBox) {
    throw new Error(`Edge references missing node: ${edge.from} -> ${edge.to}`);
  }
  const p1 = anchor(fromBox, edge.fromSide ?? "bottom", edge.fromT ?? 0.5);
  const p2 = anchor(toBox, edge.toSide ?? "top", edge.toT ?? 0.5);
  const rawVia = typeof edge.via === "function" ? edge.via(placed, ctx) : (edge.via ?? []);
  const pts = [p1, ...rawVia, p2];
  const d = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

  let dash = "";
  let markerStart = "";
  let markerEnd = "";

  switch (edge.kind) {
    case "dependency":
      dash = ` stroke-dasharray="5 3.5"`;
      markerEnd = ` marker-end="url(#arrow-open)"`;
      break;
    case "realization":
      dash = ` stroke-dasharray="5 3.5"`;
      markerEnd = ` marker-end="url(#arrow-triangle)"`;
      break;
    case "inheritance":
      markerEnd = ` marker-end="url(#arrow-triangle)"`;
      break;
    case "association":
      markerEnd = ` marker-end="url(#arrow-open)"`;
      break;
    case "composition":
      markerStart = ` marker-start="url(#diamond-filled)"`;
      break;
    case "aggregation":
      markerStart = ` marker-start="url(#diamond-hollow)"`;
      break;
    default:
      break;
  }

  const pathSvg = `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="1.25"${dash}${markerStart}${markerEnd}/>`;
  const labels = [];

  if (edge.label) {
    let lx;
    let ly;
    if (typeof edge.labelAt === "function") {
      [lx, ly] = edge.labelAt(placed, ctx, pts);
    } else if (edge.labelAt) {
      [lx, ly] = edge.labelAt;
    } else {
      const midIdx = Math.floor(pts.length / 2);
      const a = pts[midIdx - 1];
      const b = pts[midIdx];
      lx = (a[0] + b[0]) / 2;
      ly = (a[1] + b[1]) / 2 - 6;
    }
    labels.push(renderHaloText(lx, ly, edge.label, 9.8, C.muted));
  }

  const defaultMultPos = (pt, side) => {
    switch (side) {
      case "left": return [pt[0] - 16, pt[1] + 13];
      case "right": return [pt[0] + 16, pt[1] + 13];
      case "top": return [pt[0] + 14, pt[1] - 8];
      default: return [pt[0] + 16, pt[1] + 14];
    }
  };

  if (edge.multFrom) {
    const [mx, my] = typeof edge.multFromAt === "function" ? edge.multFromAt(placed, ctx) : (edge.multFromAt ?? defaultMultPos(p1, edge.fromSide ?? "bottom"));
    labels.push(renderHaloText(mx, my, edge.multFrom, 9.5, C.text));
  }
  if (edge.multTo) {
    const [mx, my] = typeof edge.multToAt === "function" ? edge.multToAt(placed, ctx) : (edge.multToAt ?? defaultMultPos(p2, edge.toSide ?? "top"));
    labels.push(renderHaloText(mx, my, edge.multTo, 9.5, C.text));
  }

  return { pathSvg, labels };
}

function renderLegend(x, y, width) {
  const rowY = y + 36;
  const col = width / 3;
  const items = [
    { x: x + 16, y: rowY, line: `stroke-dasharray="5 3.5"`, end: `marker-end="url(#arrow-open)"`, text: "Dependency (..>)" },
    { x: x + 16 + col, y: rowY, line: `stroke-dasharray="5 3.5"`, end: `marker-end="url(#arrow-triangle)"`, text: "Realization (..|>)" },
    { x: x + 16 + col * 2, y: rowY, line: "", end: `marker-end="url(#arrow-triangle)"`, text: "Inheritance (<|--)" },
    { x: x + 16, y: rowY + 22, line: "", end: `marker-end="url(#arrow-open)"`, text: "Association (-->)" },
    { x: x + 16 + col, y: rowY + 22, line: "", start: `marker-start="url(#diamond-filled)"`, text: "Composition (*--)" },
    { x: x + 16 + col * 2, y: rowY + 22, line: "", start: `marker-start="url(#diamond-hollow)"`, text: "Aggregation (o--)" },
  ];

  const swatchLines = items
    .map(
      (it) => `<line x1="${it.x}" y1="${it.y}" x2="${it.x + 42}" y2="${it.y}" stroke="${C.ink}" stroke-width="1.25" ${it.line} ${it.start ?? ""} ${it.end ?? ""}/>
    <text x="${it.x + 50}" y="${it.y + 4}" font-family="${FONT_UI}" font-size="10.5" fill="${C.text}">${esc(it.text)}</text>`
    )
    .join("\n    ");

  const sw = [
    { label: "Interface", fill: C.interfaceFill, x: x + 16 },
    { label: "Abstract", fill: C.abstractFill, x: x + 106 },
    { label: "Enumeration", fill: C.enumFill, x: x + 196 },
    { label: "Value Object", fill: C.voFill, x: x + 306 },
    { label: "Class / Service", fill: C.classFill, x: x + 416 },
    { label: "External", fill: C.externalFill, x: x + 536, dash: true },
  ];

  const colorSwatches = sw
    .map(
      (s) => `<rect x="${s.x}" y="${rowY + 37}" width="16" height="12" fill="${s.fill}" stroke="${C.ink}" stroke-width="1"${s.dash ? ' stroke-dasharray="3 2"' : ""}/>
    <text x="${s.x + 22}" y="${rowY + 47}" font-family="${FONT_UI}" font-size="10" fill="${C.muted}">${esc(s.label)}</text>`
    )
    .join("\n    ");

  return `<g class="legend">
    <rect x="${x}" y="${y}" width="${width}" height="96" fill="${C.white}" stroke="#71717a" stroke-width="1"/>
    <rect x="${x}" y="${y}" width="${width}" height="22" fill="${C.legendBg}" stroke="#71717a" stroke-width="1"/>
    <text x="${x + 12}" y="${y + 15}" font-family="${FONT_UI}" font-size="11" font-weight="700" fill="${C.text}">UML 2.5.1 Notation Legend</text>
    ${swatchLines}
    ${colorSwatches}
  </g>`;
}

/**
 * Lays out rows left-to-right with automatic vertical row spacing and checks collisions.
 */
function layoutRows(rows, opts = {}) {
  const padX = opts.padX ?? 48;
  const colGap = opts.colGap ?? 44;
  const rowGap = opts.rowGap ?? 68;
  const startY = opts.startY ?? 76;

  const placed = new Map();
  let curY = startY;
  let maxRowW = 0;

  for (const row of rows) {
    const gap = row.gap ?? colGap;
    const measured = row.items.map((spec) => ({ spec, ...measureBox(spec) }));
    const totalW = measured.reduce((sum, m) => sum + m.w, 0) + gap * Math.max(0, measured.length - 1);
    maxRowW = Math.max(maxRowW, totalW);
    const maxH = measured.reduce((m, item) => Math.max(m, item.h), 0);
    row._measured = measured;
    row._totalW = totalW;
    row._y = curY + (row.offsetY ?? 0);
    row._maxH = maxH;
    curY = row._y + maxH + (row.afterGap ?? rowGap);
  }

  const canvasW = Math.max(opts.minWidth ?? 960, maxRowW + padX * 2);

  for (const row of rows) {
    let curX = row.align === "left" ? padX : (canvasW - row._totalW) / 2;
    const gap = row.gap ?? colGap;
    for (const m of row._measured) {
      const yPos = row._y + (row.vAlign === "center" ? (row._maxH - m.h) / 2 : 0);
      placed.set(m.spec.name, {
        ...m.spec,
        x: Math.round(curX),
        y: Math.round(yPos),
        w: m.w,
        h: m.h,
        headerH: m.headerH,
        attrH: m.attrH,
        methH: m.methH,
        showCompartments: m.showCompartments,
      });
      curX += m.w + gap;
    }
  }

  // Collision check
  const all = [...placed.values()];
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const a = all[i];
      const b = all[j];
      const overlapX = a.x < b.x + b.w && a.x + a.w > b.x;
      const overlapY = a.y < b.y + b.h && a.y + a.h > b.y;
      if (overlapX && overlapY) {
        throw new Error(`Box overlap detected: ${a.name} overlaps ${b.name}`);
      }
    }
  }

  return { placed, canvasW, contentBottom: curY - rowGap };
}

function buildSvg(def) {
  const { placed, canvasW, contentBottom } = layoutRows(def.rows, def.layout);
  const legendW = Math.min(canvasW - 80, 690);
  const legendX = Math.round((canvasW - legendW) / 2);
  const legendY = Math.round(contentBottom + (def.legendGap ?? 54));
  const canvasH = legendY + 120;

  const extraGroups = def.clusters ? def.clusters(placed) : "";
  const ctx = { canvasW, contentBottom, rows: def.rows };
  const renderedEdges = def.edges.map((e) => renderEdge(e, placed, ctx));
  const edgesSvg = renderedEdges.map((r) => r.pathSvg).join("\n  ");
  const labelsSvg = renderedEdges.flatMap((r) => r.labels).join("\n  ");
  const nodesSvg = [...placed.values()].map(renderBox).join("\n  ");

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${canvasW} ${canvasH}" width="${canvasW}" height="${canvasH}" role="img" aria-label="${esc(def.title)}">
  <title>${esc(def.title)}</title>
  ${renderMarkerDefs()}
  <rect x="0" y="0" width="${canvasW}" height="${canvasH}" fill="${C.white}"/>
  <text x="${canvasW / 2}" y="34" text-anchor="middle" font-family="${FONT_UI}" font-size="16" font-weight="700" fill="${C.text}">${esc(def.title)}</text>
  <text x="${canvasW / 2}" y="53" text-anchor="middle" font-family="${FONT_UI}" font-size="11" fill="${C.muted}">${esc(def.subtitle)}</text>
  ${extraGroups}
  <g class="uml-edges">
  ${edgesSvg}
  </g>
  <g class="uml-nodes">
  ${nodesSvg}
  </g>
  <g class="uml-labels">
  ${labelsSvg}
  </g>
  ${renderLegend(legendX, legendY, legendW)}
</svg>
`;
  return { svg, placed };
}

function verifyAgainstMermaid(def, placed) {
  const mmd = readFileSync(join(diagramDir, `${def.id}.mmd`), "utf8");
  const declared = [...mmd.matchAll(/^\s*class\s+([A-Za-z0-9_]+)/gm)].map((m) => m[1]);
  const missing = declared.filter((name) => !placed.has(name));
  const extra = [...placed.keys()].filter((name) => !declared.includes(name));
  if (missing.length > 0 || extra.length > 0) {
    throw new Error(`${def.id}: mismatch vs .mmd (missing=[${missing.join(", ")}], extra=[${extra.join(", ")}])`);
  }
}

function midX(b, t = 0.5) { return b.x + b.w * t; }
function midY(b, t = 0.5) { return b.y + b.h * t; }
function rightRail(canvasW, offset = 22) { return canvasW - offset; }
function leftRail(offset = 22) { return offset; }
function rowGapY(rows, idx, frac = 0.5) {
  const top = rows[idx]._y + rows[idx]._maxH;
  const bot = rows[idx + 1]._y;
  return Math.round(top + (bot - top) * frac);
}

const diagrams = [
  {
    id: "00-package-overview",
    title: "Push Notification SDK | Package Overview",
    subtitle: "Logical package boundaries aligned with Phase 1 roles (API, shared modules, PostgreSQL stores, Workers, SDK)",
    layout: { minWidth: 1040, colGap: 64, rowGap: 84, startY: 96, padX: 72 },
    legendGap: 52,
    rows: [
      {
        items: [
          { name: "HostApp", stereo: "component", minW: 190 },
          { name: "ClientSdk", stereo: "package", sub: ["PushClientSdk", "Contracts & Transport"], minW: 210 },
          { name: "CustomerBackend", stereo: "external", minW: 190 },
        ],
        vAlign: "center",
        afterGap: 112,
      },
      {
        items: [
          {
            name: "ApiAuthOrchestration",
            stereo: "package",
            sub: ["ApiGateway, RateLimiter", "IAuthService, ISecretsVault", "NotificationOrchestrator", "AppProvisioningService"],
            minW: 260,
          },
          {
            name: "DeviceRegistryPrivacy",
            stereo: "package",
            sub: ["DeviceRegistry, IDeviceRepository", "Installation, ConsentRecord", "AudienceSelector hierarchy", "PrivacyWorkflow, ErasureJob"],
            minW: 270,
          },
        ],
        gap: 108,
        afterGap: 92,
      },
      {
        items: [
          {
            name: "QueueExpansionRetry",
            stereo: "package",
            sub: ["BaseJob hierarchy, IJobQueueRepository", "IStatusRepository, DispatchWorker", "CampaignExpansionWorker", "RetryCoordinator, CircuitBreaker, DLQ"],
            minW: 285,
          },
          {
            name: "ProvidersPayload",
            stereo: "package",
            sub: ["IPushProvider, IPushProviderFactory", "ProviderRegistry, BasePushAdapter", "FcmAdapter, ApnsAdapter, FakePushProvider", "NotificationMessage, DeliveryOutcome"],
            minW: 290,
          },
        ],
        gap: 108,
        afterGap: 92,
      },
      {
        items: [
          { name: "FCM", stereo: "external", sub: ["HTTP v1 / OAuth 2.0"], minW: 195 },
          { name: "APNs", stereo: "external", sub: ["HTTP/2 / JWT Token"], minW: 195 },
        ],
        gap: 120,
      },
    ],
    clusters(placed) {
      const a = placed.get("ApiAuthOrchestration");
      const b = placed.get("DeviceRegistryPrivacy");
      const c = placed.get("QueueExpansionRetry");
      const d = placed.get("ProvidersPayload");
      const left = Math.min(a.x, c.x) - 34;
      const right = Math.max(b.x + b.w, d.x + d.w) + 34;
      const top = Math.min(a.y, b.y) - 42;
      const bottom = Math.max(c.y + c.h, d.y + d.h) + 28;
      return `<g class="cluster">
    <rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" fill="none" stroke="${C.platform}" stroke-width="1.2" stroke-dasharray="6 4"/>
    <text x="${left + 12}" y="${top + 18}" font-family="${FONT_UI}" font-size="11.5" font-weight="700" fill="${C.platform}">NotificationPlatform (Modular Monolith)</text>
  </g>`;
    },
    edges: [
      { from: "HostApp", to: "ClientSdk", kind: "composition", fromSide: "right", toSide: "left", label: "embeds", labelAt: (p) => [(p.get("HostApp").x + p.get("HostApp").w + p.get("ClientSdk").x) / 2, midY(p.get("HostApp")) - 8] },
      { from: "ClientSdk", to: "ApiAuthOrchestration", kind: "dependency", fromSide: "bottom", toSide: "top", fromT: 0.4, toT: 0.65, via: (p, c) => [[midX(p.get("ClientSdk"), 0.4), rowGapY(c.rows, 0, 0.34)], [midX(p.get("ApiAuthOrchestration"), 0.65), rowGapY(c.rows, 0, 0.34)]], label: "I2 / HTTPS", labelAt: (p, c) => [(midX(p.get("ClientSdk"), 0.4) + midX(p.get("ApiAuthOrchestration"), 0.65)) / 2, rowGapY(c.rows, 0, 0.34) - 6] },
      { from: "CustomerBackend", to: "ApiAuthOrchestration", kind: "dependency", fromSide: "bottom", toSide: "top", fromT: 0.5, toT: 0.25, via: (p, c) => [[midX(p.get("CustomerBackend")), rowGapY(c.rows, 0, 0.16)], [midX(p.get("ApiAuthOrchestration"), 0.25), rowGapY(c.rows, 0, 0.16)]], label: "I1, I3 / HTTPS", labelAt: (p, c) => [midX(p.get("CustomerBackend")) - 110, rowGapY(c.rows, 0, 0.16) - 6] },
      { from: "ApiAuthOrchestration", to: "DeviceRegistryPrivacy", kind: "dependency", fromSide: "right", toSide: "left", label: "I5 / registry", labelAt: (p) => [(p.get("ApiAuthOrchestration").x + p.get("ApiAuthOrchestration").w + p.get("DeviceRegistryPrivacy").x) / 2, midY(p.get("ApiAuthOrchestration")) - 7] },
      { from: "ApiAuthOrchestration", to: "QueueExpansionRetry", kind: "dependency", fromSide: "bottom", toSide: "top", fromT: 0.42, toT: 0.38, label: "I9, I10 / enqueue & status", labelAt: (p, c) => [midX(p.get("ApiAuthOrchestration"), 0.42) - 54, rowGapY(c.rows, 1, 0.55)] },
      { from: "QueueExpansionRetry", to: "DeviceRegistryPrivacy", kind: "dependency", fromSide: "top", toSide: "bottom", fromT: 0.72, toT: 0.28, via: (p, c) => [[midX(p.get("QueueExpansionRetry"), 0.72), rowGapY(c.rows, 1, 0.46)], [midX(p.get("DeviceRegistryPrivacy"), 0.28), rowGapY(c.rows, 1, 0.46)]], label: "I5 / consent & token rev", labelAt: (p, c) => [(midX(p.get("QueueExpansionRetry"), 0.72) + midX(p.get("DeviceRegistryPrivacy"), 0.28)) / 2, rowGapY(c.rows, 1, 0.46) - 6] },
      { from: "QueueExpansionRetry", to: "ProvidersPayload", kind: "dependency", fromSide: "right", toSide: "left", label: "I11 / send", labelAt: (p) => [(p.get("QueueExpansionRetry").x + p.get("QueueExpansionRetry").w + p.get("ProvidersPayload").x) / 2, midY(p.get("QueueExpansionRetry")) - 7] },
      { from: "ProvidersPayload", to: "ApiAuthOrchestration", kind: "dependency", fromSide: "right", toSide: "top", fromT: 0.35, toT: 0.85, via: (p, c) => [[rightRail(c.canvasW, 44), midY(p.get("ProvidersPayload"), 0.35)], [rightRail(c.canvasW, 44), rowGapY(c.rows, 0, 0.52)], [midX(p.get("ApiAuthOrchestration"), 0.85), rowGapY(c.rows, 0, 0.52)]], label: "I12 / vault secrets", labelAt: (p, c) => [rightRail(c.canvasW, 145), rowGapY(c.rows, 0, 0.52) - 6] },
      { from: "ProvidersPayload", to: "FCM", kind: "dependency", fromSide: "bottom", toSide: "top", fromT: 0.25, toT: 0.5, via: (p, c) => [[midX(p.get("ProvidersPayload"), 0.25), rowGapY(c.rows, 2, 0.46)], [midX(p.get("FCM")), rowGapY(c.rows, 2, 0.46)]], label: "I13 / HTTP v1", labelAt: (p, c) => [midX(p.get("FCM")) + 80, rowGapY(c.rows, 2, 0.46) - 6] },
      { from: "ProvidersPayload", to: "APNs", kind: "dependency", fromSide: "bottom", toSide: "top", fromT: 0.72, toT: 0.5, via: (p, c) => [[midX(p.get("ProvidersPayload"), 0.72), rowGapY(c.rows, 2, 0.66)], [midX(p.get("APNs")), rowGapY(c.rows, 2, 0.66)]], label: "I14 / HTTP/2", labelAt: (p, c) => [(midX(p.get("ProvidersPayload"), 0.72) + midX(p.get("APNs"))) / 2 + 10, rowGapY(c.rows, 2, 0.66) - 6] },
    ],
  },
  {
    id: "01-api-auth-orchestration",
    title: "Diagram 1 | API, Auth, Vault & Orchestration",
    subtitle: "Contracts I1–I4, I6, and I12: entry boundary, app-scoped credentials, idempotency, and atomic acceptance",
    layout: { minWidth: 1200, colGap: 36, rowGap: 72, startY: 82, padX: 90 },
    rows: [
      {
        items: [
          { name: "AuthScope", stereo: "enumeration", attrs: ["NOTIFICATION_SEND", "NOTIFICATION_READ", "DEVICE_REGISTER", "CONSENT_WRITE", "EVENT_REPORT", "APP_PROVISION", "PRIVACY_ERASE"] },
          { name: "CredentialStatus", stereo: "enumeration", attrs: ["ACTIVE", "ROTATING", "REVOKED", "EXPIRED"] },
          { name: "RolePrincipal", stereo: "enumeration", attrs: ["API_ROLE", "DISPATCH_WORKER", "FCM_ADAPTER", "APNS_ADAPTER", "ADMIN_OPERATOR"] },
          { name: "AppId", stereo: "valueObject", attrs: ["+UUID value"], methods: ["+equals(other: AppId) bool"] },
          { name: "IdempotencyKey", stereo: "valueObject", attrs: ["+String value"], methods: ["+validate() bool"] },
        ],
        vAlign: "center",
      },
      {
        items: [
          { name: "BaseCredential", stereo: "abstract", attrs: ["#UUID credentialId", "#AppId appId", "#Set<AuthScope> scopes", "#CredentialStatus status", "#Instant expiresAt"], methods: ["+isValidAt(now: Instant) bool", "+hasScope(scope: AuthScope) bool", "+getCredentialKind()* String"] },
          { name: "IAuthService", stereo: "interface", methods: ["+authenticate(rawToken: String, required: AuthScope) AuthContext", "+rotateApiKey(appId: AppId, overlapSeconds: int) String", "+revokeKey(credentialId: UUID) void"] },
          { name: "ISecretsVault", stereo: "interface", methods: ["+getSecret(role: RolePrincipal, appId: AppId, key: String) SecretValue", "+putProviderCredential(appId: AppId, provider: ProviderType, secret: ByteArray) void", "+getSigningMaterial(appId: AppId) ByteArray"] },
        ],
        gap: 48,
        afterGap: 78,
      },
      {
        items: [
          { name: "ApiKeyCredential", attrs: ["-String keyHash", "-Instant rotationOverlapUntil"], methods: ["+matchesHash(hash: String) bool", "+isWithinOverlap(now: Instant) bool", "+getCredentialKind() String"] },
          { name: "ClientTokenCredential", attrs: ["-String subjectId", "-UUID installationId", "-String issuer"], methods: ["+isBoundTo(installationId: UUID) bool", "+getCredentialKind() String"] },
          { name: "AuthContext", stereo: "valueObject", attrs: ["+AppId appId", "+String subjectId", "+UUID installationId", "+Set<AuthScope> scopes"], methods: ["+hasScope(scope: AuthScope) bool"] },
          { name: "SecretValue", stereo: "valueObject", attrs: ["-ByteArray encryptedBytes", "+int version", "+ProviderType provider"] },
        ],
        gap: 32,
        afterGap: 84,
      },
      {
        items: [
          { name: "RateLimiter", attrs: ["-Map<AppId,int> perAppLimits"], methods: ["+tryAcquire(appId: AppId, scope: AuthScope) bool"] },
          { name: "ApiGateway", attrs: ["-IAuthService auth", "-RateLimiter rateLimiter", "-NotificationOrchestrator orchestrator", "-DeviceRegistry registry"], methods: ["+postNotification(token: String, req: SendNotificationRequest) AcceptedNotificationDto", "+getNotificationStatus(token: String, messageId: UUID) NotificationStatusDto", "+postDeviceRegistration(token: String, req: RegistrationRequest) UUID", "+putConsent(token: String, installationId: UUID, req: ConsentUpdateRequest) void", "+postNotificationEvent(token: String, event: PlatformEvent) void", "+postAppProvision(token: String, req: AppProvisionRequest) void", "+postPrivacyErasure(token: String, subjectId: String) UUID"] },
          { name: "AppProvisioningService", attrs: ["-ISecretsVault vault", "-IAuthService auth"], methods: ["+provisionApp(ctx: AuthContext, req: AppProvisionRequest) void", "+rotateAppKey(ctx: AuthContext) String"] },
        ],
        gap: 44,
        afterGap: 84,
      },
      {
        items: [
          { name: "UnitOfWork", methods: ["+executeInTransaction(work: Action) void"], minW: 210 },
          { name: "NotificationOrchestrator", attrs: ["-DeviceRegistry registry", "-IJobQueueRepository queueRepo", "-IStatusRepository statusRepo", "-IIdempotencyStore idempotencyStore", "-AppProvisioningService provisioning", "-IPrivacyErasureCoordinator privacy", "-UnitOfWork unitOfWork"], methods: ["+acceptSend(ctx: AuthContext, req: SendNotificationRequest) AcceptedNotificationDto", "+queryStatus(ctx: AuthContext, messageId: UUID) NotificationStatusDto", "+recordClientEvent(ctx: AuthContext, event: PlatformEvent) void", "+requestErasure(ctx: AuthContext, subjectId: String) UUID"] },
          { name: "IIdempotencyStore", stereo: "interface", methods: ["+find(appId: AppId, key: IdempotencyKey) IdempotencyRecord", "+save(record: IdempotencyRecord) void"] },
        ],
        gap: 38,
        afterGap: 78,
      },
      {
        items: [
          { name: "SendNotificationRequest", stereo: "valueObject", attrs: ["+IdempotencyKey idempotencyKey", "+AudienceSelector selector", "+RichPayload payload", "+PayloadPriority priority", "+int ttlSeconds"] },
          { name: "AcceptedNotificationDto", stereo: "valueObject", attrs: ["+UUID messageId", "+String statusUrl", "+Instant acceptedAt"] },
          { name: "NotificationStatusDto", stereo: "valueObject", attrs: ["+UUID messageId", "+NotificationStatus status", "+AggregateCounts counts"] },
          { name: "IdempotencyRecord", attrs: ["+AppId appId", "+IdempotencyKey key", "+String payloadHash", "+UUID messageId", "+Instant createdAt"], methods: ["+matchesPayload(hash: String) bool"] },
          { name: "AppProvisionRequest", stereo: "valueObject", attrs: ["+AppId appId", "+String registrationKey", "+ProviderType providerType", "+ByteArray rawCredential"] },
        ],
        gap: 24,
        vAlign: "center",
      },
    ],
    edges: [
      { from: "ApiKeyCredential", to: "BaseCredential", kind: "inheritance", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.35, via: (p, c) => [[midX(p.get("ApiKeyCredential")), rowGapY(c.rows, 1, 0.5)], [midX(p.get("BaseCredential"), 0.35), rowGapY(c.rows, 1, 0.5)]] },
      { from: "ClientTokenCredential", to: "BaseCredential", kind: "inheritance", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.72, via: (p, c) => [[midX(p.get("ClientTokenCredential")), rowGapY(c.rows, 1, 0.7)], [midX(p.get("BaseCredential"), 0.72), rowGapY(c.rows, 1, 0.7)]] },
      { from: "BaseCredential", to: "AuthScope", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.2, toT: 0.5, via: (p, c) => [[midX(p.get("BaseCredential"), 0.2), rowGapY(c.rows, 0, 0.4)], [midX(p.get("AuthScope")), rowGapY(c.rows, 0, 0.4)]] },
      { from: "BaseCredential", to: "CredentialStatus", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.48, toT: 0.5, via: (p, c) => [[midX(p.get("BaseCredential"), 0.48), rowGapY(c.rows, 0, 0.6)], [midX(p.get("CredentialStatus")), rowGapY(c.rows, 0, 0.6)]] },
      { from: "BaseCredential", to: "AppId", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.8, toT: 0.5, via: (p, c) => [[midX(p.get("BaseCredential"), 0.8), rowGapY(c.rows, 0, 0.8)], [midX(p.get("AppId")), rowGapY(c.rows, 0, 0.8)]] },
      { from: "IAuthService", to: "BaseCredential", kind: "dependency", fromSide: "left", toSide: "right", label: "verifies" },
      { from: "IAuthService", to: "AuthContext", kind: "dependency", fromSide: "bottom", toSide: "top", fromT: 0.55, toT: 0.5, via: (p, c) => [[midX(p.get("IAuthService"), 0.55), rowGapY(c.rows, 1, 0.5)], [midX(p.get("AuthContext")), rowGapY(c.rows, 1, 0.5)]], label: "returns" },
      { from: "IAuthService", to: "ISecretsVault", kind: "dependency", fromSide: "right", toSide: "left", label: "I12 signing" },
      { from: "ISecretsVault", to: "SecretValue", kind: "dependency", fromSide: "bottom", toSide: "top", fromT: 0.55, toT: 0.5, via: (p, c) => [[midX(p.get("ISecretsVault"), 0.55), rowGapY(c.rows, 1, 0.5)], [midX(p.get("SecretValue")), rowGapY(c.rows, 1, 0.5)]], label: "returns" },
      { from: "ISecretsVault", to: "RolePrincipal", kind: "dependency", fromSide: "top", toSide: "bottom", fromT: 0.35, toT: 0.5, via: (p, c) => [[midX(p.get("ISecretsVault"), 0.35), rowGapY(c.rows, 0, 0.55)], [midX(p.get("RolePrincipal")), rowGapY(c.rows, 0, 0.55)]], label: "enforces" },
      { from: "ApiGateway", to: "IAuthService", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.35, toT: 0.25, via: (p, c) => [[midX(p.get("ApiGateway"), 0.35), rowGapY(c.rows, 2, 0.35)], [rightRail(c.canvasW, 48), rowGapY(c.rows, 2, 0.35)], [rightRail(c.canvasW, 48), rowGapY(c.rows, 1, 0.28)], [midX(p.get("IAuthService"), 0.25), rowGapY(c.rows, 1, 0.28)]], label: "I4", labelAt: (p, c) => [midX(p.get("ApiGateway"), 0.35) + 40, rowGapY(c.rows, 2, 0.35) - 6] },
      { from: "ApiGateway", to: "RateLimiter", kind: "association", fromSide: "left", toSide: "right" },
      { from: "ApiGateway", to: "NotificationOrchestrator", kind: "association", fromSide: "bottom", toSide: "top", fromT: 0.5, toT: 0.5, label: "I6" },
      { from: "NotificationOrchestrator", to: "UnitOfWork", kind: "association", fromSide: "left", toSide: "right", label: "atomic" },
      { from: "NotificationOrchestrator", to: "IIdempotencyStore", kind: "association", fromSide: "right", toSide: "left", label: "dedup" },
      { from: "NotificationOrchestrator", to: "AppProvisioningService", kind: "association", fromSide: "right", toSide: "bottom", fromT: 0.22, toT: 0.5, via: (p, c) => [[rightRail(c.canvasW, 66), midY(p.get("NotificationOrchestrator"), 0.22)], [rightRail(c.canvasW, 66), rowGapY(c.rows, 3, 0.45)], [midX(p.get("AppProvisioningService")), rowGapY(c.rows, 3, 0.45)]] },
      { from: "IIdempotencyStore", to: "IdempotencyRecord", kind: "dependency", fromSide: "bottom", toSide: "top", fromT: 0.5, toT: 0.5, via: (p, c) => [[midX(p.get("IIdempotencyStore")), rowGapY(c.rows, 4, 0.55)], [midX(p.get("IdempotencyRecord")), rowGapY(c.rows, 4, 0.55)]], label: "stores" },
      { from: "AppProvisioningService", to: "ISecretsVault", kind: "association", fromSide: "right", toSide: "right", fromT: 0.5, toT: 0.65, via: (p, c) => [[rightRail(c.canvasW, 24), midY(p.get("AppProvisioningService"))], [rightRail(c.canvasW, 24), midY(p.get("ISecretsVault"), 0.65)]], label: "I12", labelAt: (p, c) => [rightRail(c.canvasW, 24) - 14, (midY(p.get("AppProvisioningService")) + midY(p.get("ISecretsVault"), 0.65)) / 2] },
      { from: "AppProvisioningService", to: "IAuthService", kind: "association", fromSide: "top", toSide: "right", fromT: 0.35, toT: 0.85, via: (p, c) => [[midX(p.get("AppProvisioningService"), 0.35), rowGapY(c.rows, 2, 0.72)], [rightRail(c.canvasW, 36), rowGapY(c.rows, 2, 0.72)], [rightRail(c.canvasW, 36), rowGapY(c.rows, 1, 0.2)], [midX(p.get("IAuthService"), 0.92), rowGapY(c.rows, 1, 0.2)]] },
      { from: "AppProvisioningService", to: "AppProvisionRequest", kind: "dependency", fromSide: "right", toSide: "top", fromT: 0.82, toT: 0.5, via: (p, c) => [[rightRail(c.canvasW, 18), midY(p.get("AppProvisioningService"), 0.82)], [rightRail(c.canvasW, 18), rowGapY(c.rows, 4, 0.28)], [midX(p.get("AppProvisionRequest")), rowGapY(c.rows, 4, 0.28)]], label: "consumes", labelAt: (p, c) => [midX(p.get("AppProvisionRequest")), rowGapY(c.rows, 4, 0.28) - 6] },
      { from: "ApiGateway", to: "SendNotificationRequest", kind: "dependency", fromSide: "left", toSide: "top", fromT: 0.85, toT: 0.5, via: (p, c) => [[leftRail(22), midY(p.get("ApiGateway"), 0.85)], [leftRail(22), rowGapY(c.rows, 4, 0.35)], [midX(p.get("SendNotificationRequest")), rowGapY(c.rows, 4, 0.35)]], label: "accepts", labelAt: (p, c) => [leftRail(22) + 60, rowGapY(c.rows, 4, 0.35) - 6] },
      { from: "ApiGateway", to: "AcceptedNotificationDto", kind: "dependency", fromSide: "left", toSide: "top", fromT: 0.65, toT: 0.5, via: (p, c) => [[leftRail(38), midY(p.get("ApiGateway"), 0.65)], [leftRail(38), rowGapY(c.rows, 4, 0.65)], [midX(p.get("AcceptedNotificationDto")), rowGapY(c.rows, 4, 0.65)]], label: "202", labelAt: (p, c) => [midX(p.get("AcceptedNotificationDto")), rowGapY(c.rows, 4, 0.65) - 6] },
      { from: "ApiGateway", to: "NotificationStatusDto", kind: "dependency", fromSide: "left", toSide: "top", fromT: 0.45, toT: 0.5, via: (p, c) => [[leftRail(54), midY(p.get("ApiGateway"), 0.45)], [leftRail(54), rowGapY(c.rows, 4, 0.85)], [midX(p.get("NotificationStatusDto")), rowGapY(c.rows, 4, 0.85)]], label: "returns", labelAt: (p, c) => [midX(p.get("NotificationStatusDto")), rowGapY(c.rows, 4, 0.85) - 6] },
    ],
  },
  {
    id: "02-device-registry-privacy",
    title: "Diagram 2 | Device Registry, Audience & Privacy",
    subtitle: "Contracts I5, I7, and I10: encrypted tokens, revision-safe invalidation, audience selectors, and 24-hour erasure",
    layout: { minWidth: 1200, colGap: 36, rowGap: 72, startY: 82, padX: 74 },
    rows: [
      {
        items: [
          { name: "PlatformType", stereo: "enumeration", attrs: ["ANDROID", "IOS"] },
          { name: "ConsentState", stereo: "enumeration", attrs: ["OPTED_IN", "OPTED_OUT", "UNKNOWN"] },
          { name: "AudienceSelectorKind", stereo: "enumeration", attrs: ["USER", "SINGLE_INSTALLATION", "EXPLICIT_LIST", "TOPIC", "TAG"] },
          { name: "ErasureStatus", stereo: "enumeration", attrs: ["ACCEPTED", "BLOCKING_WRITES", "PURGING_LIVE", "WAITING_BACKUP_EXPIRY", "COMPLETED", "FAILED"] },
          { name: "SubjectId", stereo: "valueObject", attrs: ["+String opaqueValue"] },
          { name: "AudiencePage", stereo: "valueObject", attrs: ["+List<UUID> installationIds", "+UUID cursor", "+bool hasMore"] },
        ],
        gap: 24,
        vAlign: "center",
      },
      {
        items: [
          { name: "AudienceSelector", stereo: "abstract", attrs: ["#AppId appId", "#long revision"], methods: ["+getKind()* AudienceSelectorKind", "+validate()* bool"] },
          { name: "TokenRevision", stereo: "valueObject", attrs: ["+long value"], methods: ["+next() TokenRevision", "+matches(other: TokenRevision) bool"] },
          { name: "EncryptedToken", stereo: "valueObject", attrs: ["+ByteArray ciphertext", "+int keyVersion", "+String algorithm"] },
        ],
        gap: 56,
        afterGap: 72,
      },
      {
        items: [
          { name: "UserSelector", attrs: ["-SubjectId subjectId"], methods: ["+getKind() AudienceSelectorKind", "+validate() bool"] },
          { name: "SingleInstallationSelector", attrs: ["-UUID installationId"], methods: ["+getKind() AudienceSelectorKind", "+validate() bool"] },
          { name: "ExplicitListSelector", attrs: ["-UUID listRefId"], methods: ["+getKind() AudienceSelectorKind", "+validate() bool"] },
          { name: "TopicSelector", attrs: ["-String topicName"], methods: ["+getKind() AudienceSelectorKind", "+validate() bool"] },
          { name: "TagSelector", attrs: ["-Map<String,String> requiredTags"], methods: ["+getKind() AudienceSelectorKind", "+validate() bool"] },
        ],
        gap: 28,
        afterGap: 78,
      },
      {
        items: [
          { name: "ConsentRecord", attrs: ["+AppId appId", "+UUID installationId", "+String topic", "+ConsentState state", "+Instant changedAt"], methods: ["+allowsDispatch() bool"] },
          { name: "Installation", attrs: ["+UUID installationId", "+AppId appId", "+SubjectId subjectId", "+PlatformType platform", "+EncryptedToken token", "+TokenRevision tokenRevision", "+bool active", "+Instant updatedAt"], methods: ["+rotateToken(newToken: EncryptedToken) TokenRevision", "+invalidateIfRevision(rev: TokenRevision) bool"] },
          { name: "TopicSubscription", attrs: ["+AppId appId", "+UUID installationId", "+String topic", "+long revision", "+bool subscribed"] },
          { name: "TagAssignment", attrs: ["+AppId appId", "+UUID installationId", "+String key", "+String value", "+long revision"] },
        ],
        gap: 36,
        afterGap: 78,
      },
      {
        items: [
          { name: "IAudienceResolver", stereo: "interface", methods: ["+resolvePage(selector: AudienceSelector, afterId: UUID, limit: int) AudiencePage", "+currentRevision(appId: AppId) long"] },
          { name: "IDeviceRepository", stereo: "interface", methods: ["+upsertInstallation(inst: Installation) void", "+findActiveById(appId: AppId, id: UUID) Installation", "+getConsent(appId: AppId, id: UUID, topic: String) ConsentState", "+updateConsent(record: ConsentRecord) void", "+invalidateTokenRevision(id: UUID, rev: TokenRevision) bool", "+queryAudienceRange(selector: AudienceSelector, afterId: UUID, limit: int) AudiencePage", "+blockAndPurgeSubject(appId: AppId, subject: SubjectId) int"] },
          { name: "IPrivacyErasureCoordinator", stereo: "interface", methods: ["+initiateErasure(appId: AppId, subject: SubjectId) ErasureJob", "+processErasureStep(job: ErasureJob) ErasureStatus"] },
        ],
        gap: 34,
        afterGap: 74,
      },
      {
        items: [
          { name: "TokenEncryptor", attrs: ["-ISecretsVault vault"], methods: ["+encrypt(appId: AppId, rawToken: String) EncryptedToken", "+decrypt(appId: AppId, enc: EncryptedToken) String"] },
          { name: "DeviceRegistry", attrs: ["-IDeviceRepository repo", "-TokenEncryptor cipher"], methods: ["+registerOrRefresh(ctx: AuthContext, req: RegistrationRequest) UUID", "+setConsent(ctx: AuthContext, id: UUID, topic: String, state: ConsentState) void", "+canDispatchNow(appId: AppId, id: UUID, topic: String) bool", "+invalidateToken(id: UUID, rejectedRev: TokenRevision) bool", "+resolvePage(selector: AudienceSelector, afterId: UUID, limit: int) AudiencePage", "+currentRevision(appId: AppId) long"] },
          { name: "PrivacyWorkflow", attrs: ["-IDeviceRepository deviceRepo", "-IJobQueueRepository queueRepo", "-IStatusRepository statusRepo", "-DeadLetterStore dlq"], methods: ["+initiateErasure(appId: AppId, subject: SubjectId) ErasureJob", "+processErasureStep(job: ErasureJob) ErasureStatus", "+verifyBackupExpiry(job: ErasureJob, oldestRecoveryPoint: Instant) bool"] },
          { name: "ErasureJob", attrs: ["+UUID erasureId", "+AppId appId", "+SubjectId subjectId", "+ErasureStatus status", "+Instant requestedAt", "+Instant deadlineAt", "+Instant livePurgedAt"], methods: ["+markBlocked() void", "+markLivePurged(at: Instant) void", "+markCompleted() void"] },
        ],
        gap: 28,
        vAlign: "center",
      },
    ],
    edges: [
      { from: "UserSelector", to: "AudienceSelector", kind: "inheritance", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.12, via: (p, c) => [[midX(p.get("UserSelector")), rowGapY(c.rows, 1, 0.55)], [midX(p.get("AudienceSelector"), 0.12), rowGapY(c.rows, 1, 0.55)]] },
      { from: "SingleInstallationSelector", to: "AudienceSelector", kind: "inheritance", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.32, via: (p, c) => [[midX(p.get("SingleInstallationSelector")), rowGapY(c.rows, 1, 0.35)], [midX(p.get("AudienceSelector"), 0.32), rowGapY(c.rows, 1, 0.35)]] },
      { from: "ExplicitListSelector", to: "AudienceSelector", kind: "inheritance", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.5, via: (p, c) => [[midX(p.get("ExplicitListSelector")), rowGapY(c.rows, 1, 0.55)], [midX(p.get("AudienceSelector"), 0.5), rowGapY(c.rows, 1, 0.55)]] },
      { from: "TopicSelector", to: "AudienceSelector", kind: "inheritance", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.68, via: (p, c) => [[midX(p.get("TopicSelector")), rowGapY(c.rows, 1, 0.35)], [midX(p.get("AudienceSelector"), 0.68), rowGapY(c.rows, 1, 0.35)]] },
      { from: "TagSelector", to: "AudienceSelector", kind: "inheritance", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.88, via: (p, c) => [[midX(p.get("TagSelector")), rowGapY(c.rows, 1, 0.55)], [midX(p.get("AudienceSelector"), 0.88), rowGapY(c.rows, 1, 0.55)]] },
      { from: "AudienceSelector", to: "AudienceSelectorKind", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.5, via: (p, c) => [[midX(p.get("AudienceSelector")), rowGapY(c.rows, 0, 0.5)], [midX(p.get("AudienceSelectorKind")), rowGapY(c.rows, 0, 0.5)]] },
      { from: "Installation", to: "EncryptedToken", kind: "composition", fromSide: "right", toSide: "right", fromT: 0.15, toT: 0.5, via: (p, c) => [[rightRail(c.canvasW, 56), midY(p.get("Installation"), 0.15)], [rightRail(c.canvasW, 56), midY(p.get("EncryptedToken"))]] },
      { from: "Installation", to: "TokenRevision", kind: "composition", fromSide: "left", toSide: "left", fromT: 0.15, toT: 0.5, via: (p, c) => [[leftRail(54), midY(p.get("Installation"), 0.15)], [leftRail(54), rowGapY(c.rows, 1, 0.18)], [midX(p.get("TokenRevision")) - 135, rowGapY(c.rows, 1, 0.18)], [midX(p.get("TokenRevision")) - 135, midY(p.get("TokenRevision"))]] },
      { from: "Installation", to: "PlatformType", kind: "association", fromSide: "left", toSide: "left", fromT: 0.35, toT: 0.5, via: (p, c) => [[leftRail(38), midY(p.get("Installation"), 0.35)], [leftRail(38), midY(p.get("PlatformType"))]] },
      { from: "Installation", to: "SubjectId", kind: "association", fromSide: "right", toSide: "right", fromT: 0.3, toT: 0.5, via: (p, c) => [[rightRail(c.canvasW, 40), midY(p.get("Installation"), 0.3)], [rightRail(c.canvasW, 40), midY(p.get("SubjectId"))]] },
      { from: "Installation", to: "ConsentRecord", kind: "composition", fromSide: "left", toSide: "right", multFrom: "1", multTo: "0..*" },
      { from: "Installation", to: "TopicSubscription", kind: "composition", fromSide: "right", toSide: "left", fromT: 0.55, toT: 0.5, multFrom: "1", multTo: "0..*" },
      { from: "Installation", to: "TagAssignment", kind: "composition", fromSide: "bottom", toSide: "bottom", fromT: 0.82, toT: 0.5, via: (p, c) => [[midX(p.get("Installation"), 0.82), rowGapY(c.rows, 3, 0.22)], [midX(p.get("TagAssignment")), rowGapY(c.rows, 3, 0.22)]], multFrom: "1", multTo: "0..*" },
      { from: "ConsentRecord", to: "ConsentState", kind: "association", fromSide: "left", toSide: "bottom", fromT: 0.5, toT: 0.5, via: (p, c) => [[leftRail(22), midY(p.get("ConsentRecord"))], [leftRail(22), rowGapY(c.rows, 0, 0.32)], [midX(p.get("ConsentState")), rowGapY(c.rows, 0, 0.32)]] },
      { from: "DeviceRegistry", to: "IAudienceResolver", kind: "realization", fromSide: "top", toSide: "bottom", fromT: 0.25, toT: 0.5, via: (p, c) => [[midX(p.get("DeviceRegistry"), 0.25), rowGapY(c.rows, 4, 0.5)], [midX(p.get("IAudienceResolver")), rowGapY(c.rows, 4, 0.5)]] },
      { from: "DeviceRegistry", to: "IDeviceRepository", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.65, toT: 0.45, label: "I7" },
      { from: "DeviceRegistry", to: "TokenEncryptor", kind: "association", fromSide: "left", toSide: "right" },
      { from: "TokenEncryptor", to: "EncryptedToken", kind: "dependency", fromSide: "left", toSide: "right", fromT: 0.5, toT: 0.25, via: (p, c) => [[leftRail(10), midY(p.get("TokenEncryptor"))], [leftRail(10), 66], [rightRail(c.canvasW, 12), 66], [rightRail(c.canvasW, 12), midY(p.get("EncryptedToken"), 0.25)]], label: "produces", labelAt: (p, c) => [leftRail(10) + 46, 60] },
      { from: "IDeviceRepository", to: "Installation", kind: "dependency", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.5, via: (p, c) => [[midX(p.get("IDeviceRepository")), rowGapY(c.rows, 3, 0.58)], [midX(p.get("Installation")), rowGapY(c.rows, 3, 0.58)]], label: "persists" },
      { from: "IDeviceRepository", to: "AudiencePage", kind: "dependency", fromSide: "right", toSide: "right", fromT: 0.2, toT: 0.5, via: (p, c) => [[rightRail(c.canvasW, 24), midY(p.get("IDeviceRepository"), 0.2)], [rightRail(c.canvasW, 24), midY(p.get("AudiencePage"))]], label: "returns", labelAt: (p, c) => [rightRail(c.canvasW, 24) - 24, midY(p.get("AudiencePage")) + 40] },
      { from: "PrivacyWorkflow", to: "IPrivacyErasureCoordinator", kind: "realization", fromSide: "top", toSide: "bottom", fromT: 0.65, toT: 0.5, via: (p, c) => [[midX(p.get("PrivacyWorkflow"), 0.65), rowGapY(c.rows, 4, 0.45)], [midX(p.get("IPrivacyErasureCoordinator")), rowGapY(c.rows, 4, 0.45)]] },
      { from: "PrivacyWorkflow", to: "IDeviceRepository", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.2, toT: 0.85, via: (p, c) => [[midX(p.get("PrivacyWorkflow"), 0.2), rowGapY(c.rows, 4, 0.7)], [midX(p.get("IDeviceRepository"), 0.85), rowGapY(c.rows, 4, 0.7)]], label: "I5" },
      { from: "PrivacyWorkflow", to: "ErasureJob", kind: "dependency", fromSide: "right", toSide: "left", label: "drives" },
      { from: "ErasureJob", to: "ErasureStatus", kind: "association", fromSide: "right", toSide: "top", fromT: 0.35, toT: 0.5, via: (p, c) => [[rightRail(c.canvasW, 8), midY(p.get("ErasureJob"), 0.35)], [rightRail(c.canvasW, 8), 72], [midX(p.get("ErasureStatus")), 72]] },
    ],
  },
  {
    id: "03-queue-expansion-retry",
    title: "Diagram 3 | Message Queue, Expansion & Retry / DLQ",
    subtitle: "Contracts I8, I9, and I10: durable PostgreSQL leases, resumable checkpoints, backoff strategies, and circuit breaker",
    layout: { minWidth: 1220, colGap: 32, rowGap: 72, startY: 82, padX: 70 },
    rows: [
      {
        items: [
          { name: "JobLane", stereo: "enumeration", attrs: ["URGENT", "BULK", "EXPANSION", "ERASURE"] },
          { name: "JobStatus", stereo: "enumeration", attrs: ["READY", "LEASED", "COMPLETED", "RETRY_SCHEDULED", "SUPPRESSED", "DEAD_LETTERED"] },
          { name: "NotificationStatus", stereo: "enumeration", attrs: ["ACCEPTED", "EXPANDING", "QUEUED", "PROVIDER_ACCEPTED", "DELIVERED_OBSERVED", "OPENED_OBSERVED", "FAILED", "SUPPRESSED"] },
          { name: "CircuitState", stereo: "enumeration", attrs: ["CLOSED", "OPEN", "HALF_OPEN"] },
          { name: "FailureCategory", stereo: "enumeration", attrs: ["TRANSIENT", "RATE_LIMITED", "INVALID_TOKEN", "PERMANENT", "AMBIGUOUS"] },
        ],
        gap: 28,
        vAlign: "center",
      },
      {
        items: [
          { name: "BaseJob", stereo: "abstract", attrs: ["#UUID jobId", "#AppId appId", "#JobLane lane", "#JobStatus status", "#int attemptCount", "#int maxAttempts", "#Instant availableAt", "#Instant expiresAt", "#LeaseToken lease"], methods: ["+claim(lease: LeaseToken) void", "+isEligibleAt(now: Instant) bool", "+getJobKind()* String"] },
          { name: "LeaseToken", stereo: "valueObject", attrs: ["+UUID tokenId", "+String workerId", "+Instant expiresAt"], methods: ["+isExpired(now: Instant) bool"] },
          { name: "ExpansionCheckpoint", stereo: "valueObject", attrs: ["+UUID campaignId", "+UUID lastInstallationId", "+long revision", "+long materializedCount", "+Instant updatedAt"] },
          { name: "AggregateCounts", stereo: "valueObject", attrs: ["+long queued", "+long providerAccepted", "+long observedReceived", "+long observedOpened", "+long failed", "+long suppressed"] },
        ],
        gap: 32,
        afterGap: 72,
      },
      {
        items: [
          { name: "DirectDispatchJob", attrs: ["+UUID messageId", "+UUID installationId", "+TokenRevision tokenRevision", "+String dedupKey", "+String topic"], methods: ["+getJobKind() String"] },
          { name: "CampaignExpansionJob", attrs: ["+UUID campaignId", "+AudienceSelector selector", "+ExpansionCheckpoint checkpoint", "+int batchSize"], methods: ["+getJobKind() String"] },
          { name: "ErasureQueueJob", attrs: ["+UUID erasureId", "+SubjectId subjectId"], methods: ["+getJobKind() String"] },
          { name: "DeadLetterRecord", attrs: ["+UUID recordId", "+UUID jobId", "+AppId appId", "+SubjectId subjectId", "+String reasonCode", "+Instant failedAt"] },
        ],
        gap: 28,
        afterGap: 72,
      },
      {
        items: [
          { name: "IJobQueueRepository", stereo: "interface", methods: ["+enqueueBatch(jobs: List<BaseJob>) void", "+claimReady(lane: JobLane, workerId: String, leaseSec: int, limit: int) List<BaseJob>", "+completeIfLeaseMatches(jobId: UUID, lease: LeaseToken) bool", "+rescheduleIfLeaseMatches(jobId: UUID, lease: LeaseToken, nextAt: Instant) bool", "+saveCheckpointAndJobs(cp: ExpansionCheckpoint, jobs: List<DirectDispatchJob>) void", "+cancelPendingForSubject(appId: AppId, subject: SubjectId) int"] },
          { name: "IStatusRepository", stereo: "interface", methods: ["+recordAcceptance(messageId: UUID, appId: AppId, totalExpected: long) void", "+recordOutcome(messageId: UUID, installationId: UUID, status: NotificationStatus, reason: String) void", "+recordClientEvent(event: PlatformEvent) bool", "+getSummary(appId: AppId, messageId: UUID) AggregateCounts", "+eraseSubjectRecords(appId: AppId, subject: SubjectId) int"] },
        ],
        gap: 48,
        afterGap: 84,
      },
      {
        items: [
          { name: "IRetryBackoffStrategy", stereo: "interface", methods: ["+nextDelayMillis(attempt: int, providerHintMs: long) long"] },
          { name: "ExponentialJitterBackoff", attrs: ["-long baseMs", "-long maxMs", "-double jitterFactor"], methods: ["+nextDelayMillis(attempt: int, providerHintMs: long) long"] },
          { name: "ProviderRetryAfterBackoff", attrs: ["-IRetryBackoffStrategy fallback"], methods: ["+nextDelayMillis(attempt: int, providerHintMs: long) long"] },
          { name: "IClock", stereo: "interface", methods: ["+now() Instant"] },
        ],
        gap: 28,
        vAlign: "center",
        afterGap: 86,
      },
      {
        items: [
          { name: "CampaignExpansionWorker", attrs: ["-IJobQueueRepository queueRepo", "-IAudienceResolver audienceResolver", "-IStatusRepository statusRepo"], methods: ["+expandNextBatch(job: CampaignExpansionJob) bool"] },
          { name: "DispatchWorker", attrs: ["-String workerId", "-IJobQueueRepository queueRepo", "-IStatusRepository statusRepo", "-DeviceRegistry registry", "-ProviderRegistry providers", "-RetryCoordinator retry", "-Map<ProviderType,CircuitBreaker> breakers"], methods: ["+pollAndDispatch(lane: JobLane) int"] },
          { name: "RetryCoordinator", attrs: ["-IRetryBackoffStrategy strategy", "-IJobQueueRepository queueRepo", "-DeadLetterStore dlq", "-DeviceRegistry registry", "-IClock clock"], methods: ["+handleOutcome(job: DirectDispatchJob, outcome: DeliveryOutcome) void"] },
          { name: "CircuitBreaker", attrs: ["-ProviderType provider", "-CircuitState state", "-int failureCount", "-int failureThreshold", "-Instant openedAt", "-int coolDownSeconds"], methods: ["+allowRequest(now: Instant) bool", "+recordSuccess() void", "+recordFailure(now: Instant) void"] },
          { name: "DeadLetterStore", methods: ["+append(record: DeadLetterRecord) void", "+purgeSubject(appId: AppId, subject: SubjectId) int"] },
        ],
        gap: 36,
        vAlign: "center",
      },
    ],
    edges: [
      { from: "DirectDispatchJob", to: "BaseJob", kind: "inheritance", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.25, via: (p, c) => [[midX(p.get("DirectDispatchJob")), rowGapY(c.rows, 1, 0.45)], [midX(p.get("BaseJob"), 0.25), rowGapY(c.rows, 1, 0.45)]] },
      { from: "CampaignExpansionJob", to: "BaseJob", kind: "inheritance", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.55, via: (p, c) => [[midX(p.get("CampaignExpansionJob")), rowGapY(c.rows, 1, 0.62)], [midX(p.get("BaseJob"), 0.55), rowGapY(c.rows, 1, 0.62)]] },
      { from: "ErasureQueueJob", to: "BaseJob", kind: "inheritance", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.85, via: (p, c) => [[midX(p.get("ErasureQueueJob")), rowGapY(c.rows, 1, 0.78)], [midX(p.get("BaseJob"), 0.85), rowGapY(c.rows, 1, 0.78)]] },
      { from: "BaseJob", to: "JobLane", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.3, toT: 0.5, via: (p, c) => [[midX(p.get("BaseJob"), 0.3), rowGapY(c.rows, 0, 0.5)], [midX(p.get("JobLane")), rowGapY(c.rows, 0, 0.5)]] },
      { from: "BaseJob", to: "JobStatus", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.72, toT: 0.5, via: (p, c) => [[midX(p.get("BaseJob"), 0.72), rowGapY(c.rows, 0, 0.7)], [midX(p.get("JobStatus")), rowGapY(c.rows, 0, 0.7)]] },
      { from: "BaseJob", to: "LeaseToken", kind: "composition", fromSide: "right", toSide: "left", multFrom: "1", multTo: "0..1" },
      { from: "CampaignExpansionJob", to: "ExpansionCheckpoint", kind: "composition", fromSide: "top", toSide: "bottom", fromT: 0.75, toT: 0.5, via: (p, c) => [[midX(p.get("CampaignExpansionJob"), 0.75), rowGapY(c.rows, 1, 0.28)], [midX(p.get("ExpansionCheckpoint")), rowGapY(c.rows, 1, 0.28)]] },
      { from: "ExponentialJitterBackoff", to: "IRetryBackoffStrategy", kind: "realization", fromSide: "top", toSide: "top", fromT: 0.5, toT: 0.4, via: (p, c) => [[midX(p.get("ExponentialJitterBackoff")), rowGapY(c.rows, 3, 0.52)], [midX(p.get("IRetryBackoffStrategy"), 0.4), rowGapY(c.rows, 3, 0.52)]] },
      { from: "ProviderRetryAfterBackoff", to: "IRetryBackoffStrategy", kind: "realization", fromSide: "top", toSide: "top", fromT: 0.35, toT: 0.75, via: (p, c) => [[midX(p.get("ProviderRetryAfterBackoff"), 0.35), rowGapY(c.rows, 3, 0.3)], [midX(p.get("IRetryBackoffStrategy"), 0.75), rowGapY(c.rows, 3, 0.3)]] },
      { from: "ProviderRetryAfterBackoff", to: "IRetryBackoffStrategy", kind: "aggregation", fromSide: "bottom", toSide: "bottom", fromT: 0.35, toT: 0.5, via: (p, c) => [[midX(p.get("ProviderRetryAfterBackoff"), 0.35), rowGapY(c.rows, 4, 0.36)], [midX(p.get("IRetryBackoffStrategy")), rowGapY(c.rows, 4, 0.36)]], label: "fallback", labelAt: (p, c) => [(midX(p.get("ProviderRetryAfterBackoff"), 0.35) + midX(p.get("IRetryBackoffStrategy"))) / 2, rowGapY(c.rows, 4, 0.36) - 6] },
      { from: "DeadLetterStore", to: "DeadLetterRecord", kind: "composition", fromSide: "right", toSide: "right", fromT: 0.5, toT: 0.5, via: (p, c) => [[rightRail(c.canvasW, 20), midY(p.get("DeadLetterStore"))], [rightRail(c.canvasW, 20), midY(p.get("DeadLetterRecord"))]], multFrom: "1", multTo: "0..*" },
      { from: "RetryCoordinator", to: "IRetryBackoffStrategy", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.15, toT: 0.2, via: (p, c) => [[midX(p.get("RetryCoordinator"), 0.15), rowGapY(c.rows, 4, 0.58)], [midX(p.get("IRetryBackoffStrategy"), 0.2), rowGapY(c.rows, 4, 0.58)]] },
      { from: "RetryCoordinator", to: "IJobQueueRepository", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.45, toT: 0.85, via: (p, c) => [[midX(p.get("RetryCoordinator"), 0.45), rowGapY(c.rows, 4, 0.72)], [leftRail(42), rowGapY(c.rows, 4, 0.72)], [leftRail(42), rowGapY(c.rows, 3, 0.78)], [midX(p.get("IJobQueueRepository"), 0.85), rowGapY(c.rows, 3, 0.78)]], label: "I9", labelAt: (p, c) => [leftRail(42) + 18, rowGapY(c.rows, 3, 0.78) - 6] },
      { from: "RetryCoordinator", to: "DeadLetterStore", kind: "association", fromSide: "bottom", toSide: "bottom", fromT: 0.65, toT: 0.5, via: (p, c) => [[midX(p.get("RetryCoordinator"), 0.65), c.contentBottom + 22], [midX(p.get("DeadLetterStore")), c.contentBottom + 22]], label: "DLQ", labelAt: (p, c) => [(midX(p.get("DeadLetterStore")) + p.get("CircuitBreaker").x + p.get("CircuitBreaker").w) / 2, c.contentBottom + 16] },
      { from: "RetryCoordinator", to: "IClock", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.82, toT: 0.5, via: (p, c) => [[midX(p.get("RetryCoordinator"), 0.82), rowGapY(c.rows, 4, 0.22)], [midX(p.get("IClock")), rowGapY(c.rows, 4, 0.22)]] },
      { from: "DispatchWorker", to: "IJobQueueRepository", kind: "association", fromSide: "left", toSide: "left", fromT: 0.25, toT: 0.55, via: (p, c) => [[leftRail(24), midY(p.get("DispatchWorker"), 0.25)], [leftRail(24), midY(p.get("IJobQueueRepository"), 0.55)]], label: "I9 SKIP LOCKED", labelAt: (p, c) => [leftRail(24) + 52, midY(p.get("IJobQueueRepository"), 0.55) + 48] },
      { from: "DispatchWorker", to: "IStatusRepository", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.72, toT: 0.35, via: (p, c) => [[midX(p.get("DispatchWorker"), 0.72), rowGapY(c.rows, 4, 0.84)], [rightRail(c.canvasW, 44), rowGapY(c.rows, 4, 0.84)], [rightRail(c.canvasW, 44), rowGapY(c.rows, 3, 0.2)], [midX(p.get("IStatusRepository"), 0.35), rowGapY(c.rows, 3, 0.2)]], label: "I10", labelAt: (p, c) => [rightRail(c.canvasW, 44) - 18, midY(p.get("IRetryBackoffStrategy"))] },
      { from: "DispatchWorker", to: "RetryCoordinator", kind: "association", fromSide: "right", toSide: "left", label: "I8" },
      { from: "DispatchWorker", to: "CircuitBreaker", kind: "composition", fromSide: "bottom", toSide: "bottom", fromT: 0.5, toT: 0.5, via: (p, c) => [[midX(p.get("DispatchWorker")), c.contentBottom + 42], [midX(p.get("CircuitBreaker")), c.contentBottom + 42]], multFrom: "1", multTo: "1..*", multToAt: (p) => [midX(p.get("CircuitBreaker")) + 20, p.get("CircuitBreaker").y + p.get("CircuitBreaker").h + 15] },
      { from: "CampaignExpansionWorker", to: "IJobQueueRepository", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.35, toT: 0.22, via: (p, c) => [[leftRail(58), midY(p.get("CampaignExpansionWorker"), 0.1)], [leftRail(58), rowGapY(c.rows, 3, 0.4)], [midX(p.get("IJobQueueRepository"), 0.22), rowGapY(c.rows, 3, 0.4)]], label: "I9 checkpoint", labelAt: (p, c) => [leftRail(58) + 60, rowGapY(c.rows, 3, 0.4) - 6] },
      { from: "CampaignExpansionWorker", to: "IStatusRepository", kind: "association", fromSide: "bottom", toSide: "right", fromT: 0.35, toT: 0.72, via: (p, c) => [[midX(p.get("CampaignExpansionWorker"), 0.35), c.contentBottom + 56], [rightRail(c.canvasW, 34), c.contentBottom + 56], [rightRail(c.canvasW, 34), midY(p.get("IStatusRepository"), 0.72)]], label: "I10 progress", labelAt: (p, c) => [midX(p.get("CampaignExpansionWorker"), 0.35) + 80, c.contentBottom + 50] },
      { from: "IStatusRepository", to: "NotificationStatus", kind: "dependency", fromSide: "right", toSide: "top", fromT: 0.25, toT: 0.5, via: (p, c) => [[rightRail(c.canvasW, 46), midY(p.get("IStatusRepository"), 0.25)], [rightRail(c.canvasW, 46), 72], [midX(p.get("NotificationStatus")), 72]] },
      { from: "IStatusRepository", to: "AggregateCounts", kind: "dependency", fromSide: "top", toSide: "right", fromT: 0.82, toT: 0.5, via: (p, c) => [[midX(p.get("IStatusRepository"), 0.82), rowGapY(c.rows, 2, 0.5)], [rightRail(c.canvasW, 34), rowGapY(c.rows, 2, 0.5)], [rightRail(c.canvasW, 34), midY(p.get("AggregateCounts"))]] },
    ],
  },
  {
    id: "04-providers-payload",
    title: "Diagram 4 | Push Providers & Rich Notification Payload",
    subtitle: "Contracts I11, I13, and I14: Adapter, Template Method, and Registry/Factory patterns (ADR-003, QA3, AC9)",
    layout: { minWidth: 1120, colGap: 36, rowGap: 68, startY: 82, padX: 60 },
    rows: [
      {
        items: [
          { name: "ProviderType", stereo: "enumeration", attrs: ["FCM", "APNS", "FAKE"] },
          { name: "DeliveryOutcomeKind", stereo: "enumeration", attrs: ["ACCEPTED", "RETRYABLE_ERROR", "RATE_LIMITED", "INVALID_TOKEN", "PERMANENT_ERROR", "AMBIGUOUS_TIMEOUT"] },
          { name: "PayloadPriority", stereo: "enumeration", attrs: ["URGENT", "NORMAL"] },
        ],
        gap: 64,
        vAlign: "center",
      },
      {
        items: [
          { name: "ActionButton", stereo: "valueObject", attrs: ["+String id", "+String label", "+String deepLink"] },
          { name: "RichPayload", stereo: "valueObject", attrs: ["+String title", "+String body", "+String imageUrl", "+String deepLink", "+List<ActionButton> actions", "+Map<String,String> customData"], methods: ["+byteSizeUtf8() int", "+validateLimit(maxBytes: int) bool"] },
          { name: "NotificationMessage", stereo: "valueObject", attrs: ["+UUID messageId", "+AppId appId", "+UUID installationId", "+ProviderType provider", "+String token", "+TokenRevision tokenRevision", "+RichPayload payload", "+PayloadPriority priority", "+int ttlSeconds"] },
          { name: "DeliveryOutcome", stereo: "valueObject", attrs: ["+DeliveryOutcomeKind kind", "+String providerMessageId", "+NormalizedError error", "+Instant observedAt"], methods: ["+isSuccess() bool", "+shouldRetireToken() bool"] },
          { name: "NormalizedError", stereo: "valueObject", attrs: ["+FailureCategory category", "+String safeReasonCode", "+long retryAfterMs"] },
        ],
        gap: 54,
        vAlign: "center",
        afterGap: 76,
      },
      {
        items: [
          { name: "IPushProviderFactory", stereo: "interface", methods: ["+supports(type: ProviderType) bool", "+create(type: ProviderType, vault: ISecretsVault) IPushProvider"] },
          { name: "ProviderRegistry", attrs: ["-Map<ProviderType,IPushProvider> providers"], methods: ["+register(provider: IPushProvider) void", "+registerFromFactory(type: ProviderType, factory: IPushProviderFactory, vault: ISecretsVault) void", "+resolve(type: ProviderType) IPushProvider"] },
          { name: "IPushProvider", stereo: "interface", methods: ["+getProviderType() ProviderType", "+send(message: NotificationMessage) DeliveryOutcome", "+maxPayloadBytes() int"] },
        ],
        gap: 72,
        vAlign: "center",
        afterGap: 76,
      },
      {
        items: [
          { name: "RawProviderResponse", stereo: "valueObject", attrs: ["+int httpStatus", "+String body", "+String retryAfterHeader", "+bool timedOut"] },
          { name: "BasePushAdapter", stereo: "abstract", attrs: ["#ISecretsVault vault", "#ProviderType providerType"], methods: ["+send(message: NotificationMessage) DeliveryOutcome", "#validatePayload(message: NotificationMessage) void", "#fetchCredentials(appId: AppId)* SecretValue", "#serializeAndDispatch(message: NotificationMessage, creds: SecretValue)* RawProviderResponse", "#normalizeResponse(raw: RawProviderResponse)* DeliveryOutcome"] },
          { name: "FakePushProvider", attrs: ["-Queue<DeliveryOutcome> scriptedOutcomes", "+List<NotificationMessage> recordedMessages"], methods: ["+getProviderType() ProviderType", "+send(message: NotificationMessage) DeliveryOutcome", "+maxPayloadBytes() int"] },
        ],
        gap: 72,
        vAlign: "center",
        afterGap: 76,
      },
      {
        items: [
          { name: "FcmAdapter", attrs: ["-OAuthTokenCache oauthCache"], methods: ["+getProviderType() ProviderType", "+maxPayloadBytes() int", "#fetchCredentials(appId: AppId) SecretValue", "#serializeAndDispatch(message: NotificationMessage, creds: SecretValue) RawProviderResponse", "#normalizeResponse(raw: RawProviderResponse) DeliveryOutcome"] },
          { name: "ApnsAdapter", attrs: ["-ApnsJwtSigner jwtSigner"], methods: ["+getProviderType() ProviderType", "+maxPayloadBytes() int", "#fetchCredentials(appId: AppId) SecretValue", "#serializeAndDispatch(message: NotificationMessage, creds: SecretValue) RawProviderResponse", "#normalizeResponse(raw: RawProviderResponse) DeliveryOutcome"] },
        ],
        gap: 54,
      },
    ],
    edges: [
      { from: "RichPayload", to: "ActionButton", kind: "composition", fromSide: "left", toSide: "right", multFrom: "1", multTo: "0..*" },
      { from: "NotificationMessage", to: "RichPayload", kind: "composition", fromSide: "left", toSide: "right" },
      { from: "NotificationMessage", to: "ProviderType", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.3, toT: 0.5, via: (p, c) => [[midX(p.get("NotificationMessage"), 0.3), rowGapY(c.rows, 0, 0.38)], [midX(p.get("ProviderType")), rowGapY(c.rows, 0, 0.38)]] },
      { from: "NotificationMessage", to: "PayloadPriority", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.72, toT: 0.5, via: (p, c) => [[midX(p.get("NotificationMessage"), 0.72), rowGapY(c.rows, 0, 0.64)], [midX(p.get("PayloadPriority")), rowGapY(c.rows, 0, 0.64)]] },
      { from: "DeliveryOutcome", to: "DeliveryOutcomeKind", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.4, toT: 0.5, via: (p, c) => [[midX(p.get("DeliveryOutcome"), 0.4), rowGapY(c.rows, 0, 0.52)], [midX(p.get("DeliveryOutcomeKind")), rowGapY(c.rows, 0, 0.52)]] },
      { from: "DeliveryOutcome", to: "NormalizedError", kind: "composition", fromSide: "right", toSide: "left", multFrom: "1", multTo: "0..1" },
      { from: "ProviderRegistry", to: "IPushProviderFactory", kind: "dependency", fromSide: "left", toSide: "right", label: "creates via" },
      { from: "ProviderRegistry", to: "IPushProvider", kind: "aggregation", fromSide: "right", toSide: "left", multFrom: "1", multTo: "1..*", label: "manages", labelAt: (p) => [(p.get("ProviderRegistry").x + p.get("ProviderRegistry").w + p.get("IPushProvider").x) / 2, midY(p.get("ProviderRegistry")) - 9] },
      { from: "IPushProvider", to: "NotificationMessage", kind: "dependency", fromSide: "top", toSide: "bottom", fromT: 0.28, toT: 0.65, via: (p, c) => [[midX(p.get("IPushProvider"), 0.28), rowGapY(c.rows, 1, 0.38)], [midX(p.get("NotificationMessage"), 0.65), rowGapY(c.rows, 1, 0.38)]], label: "accepts" },
      { from: "IPushProvider", to: "DeliveryOutcome", kind: "dependency", fromSide: "top", toSide: "bottom", fromT: 0.72, toT: 0.45, via: (p, c) => [[midX(p.get("IPushProvider"), 0.72), rowGapY(c.rows, 1, 0.64)], [midX(p.get("DeliveryOutcome"), 0.45), rowGapY(c.rows, 1, 0.64)]], label: "returns" },
      { from: "BasePushAdapter", to: "IPushProvider", kind: "realization", fromSide: "top", toSide: "bottom", fromT: 0.68, toT: 0.32, via: (p, c) => [[midX(p.get("BasePushAdapter"), 0.68), rowGapY(c.rows, 2, 0.45)], [midX(p.get("IPushProvider"), 0.32), rowGapY(c.rows, 2, 0.45)]] },
      { from: "FakePushProvider", to: "IPushProvider", kind: "realization", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.78, via: (p, c) => [[midX(p.get("FakePushProvider")), rowGapY(c.rows, 2, 0.65)], [midX(p.get("IPushProvider"), 0.78), rowGapY(c.rows, 2, 0.65)]] },
      { from: "BasePushAdapter", to: "RawProviderResponse", kind: "dependency", fromSide: "left", toSide: "right", label: "normalizes" },
      { from: "FcmAdapter", to: "BasePushAdapter", kind: "inheritance", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.32, via: (p, c) => [[midX(p.get("FcmAdapter")), rowGapY(c.rows, 3, 0.46)], [midX(p.get("BasePushAdapter"), 0.32), rowGapY(c.rows, 3, 0.46)]] },
      { from: "ApnsAdapter", to: "BasePushAdapter", kind: "inheritance", fromSide: "top", toSide: "bottom", fromT: 0.5, toT: 0.7, via: (p, c) => [[midX(p.get("ApnsAdapter")), rowGapY(c.rows, 3, 0.66)], [midX(p.get("BasePushAdapter"), 0.7), rowGapY(c.rows, 3, 0.66)]] },
    ],
  },
  {
    id: "05-client-sdk",
    title: "Diagram 5 | Client SDK Contract (Kotlin / Swift)",
    subtitle: "Thin native mobile SDK facade, host app callbacks, permission gate, and event reporting (ADR-006, QA4)",
    layout: { minWidth: 1120, colGap: 36, rowGap: 72, startY: 82, padX: 70 },
    rows: [
      {
        items: [
          { name: "PermissionStatus", stereo: "enumeration", attrs: ["GRANTED", "DENIED", "NOT_DETERMINED", "PROVISIONAL"] },
          { name: "ClientEventType", stereo: "enumeration", attrs: ["RECEIVED", "OPENED", "ACTION_CLICKED"] },
          { name: "AppLifecycleState", stereo: "enumeration", attrs: ["FOREGROUND", "BACKGROUND", "TERMINATED"] },
        ],
        gap: 64,
        vAlign: "center",
      },
      {
        items: [
          { name: "SdkConfig", stereo: "valueObject", attrs: ["+String registrationKey", "+String apiBaseUrl", "+int maxBufferedEvents", "+long initTimeoutMs"] },
          { name: "DeviceSession", stereo: "valueObject", attrs: ["+String subjectId", "+String clientToken", "+UUID installationId", "+Instant expiresAt"] },
          { name: "NotificationPayloadView", stereo: "valueObject", attrs: ["+UUID messageId", "+String title", "+String body", "+String imageUrl", "+String deepLink", "+List<ActionButton> actions"] },
          { name: "PlatformEvent", stereo: "valueObject", attrs: ["+UUID eventId", "+UUID installationId", "+UUID messageId", "+ClientEventType eventType", "+String actionId", "+AppLifecycleState appState", "+Instant occurredAt"] },
        ],
        gap: 28,
        vAlign: "center",
        afterGap: 76,
      },
      {
        items: [
          { name: "HostApp", attrs: ["-PushClientSdk sdk"], methods: ["+onAppStart() void", "+navigateTo(deepLink: String) void"] },
          { name: "PushClientSdk", attrs: ["-SdkConfig config", "-IPermissionHandler permissionHandler", "-ITokenProvider tokenProvider", "-BaseSdkTransport transport", "-IEventReporter eventReporter", "-IDeepLinkValidator deepLinkValidator", "-INotificationCallback callback"], methods: ["+initializeAsync(config: SdkConfig, session: DeviceSession) void", "+requestPermissionAndRegister() PermissionStatus", "+updateSession(session: DeviceSession) void", "+setTopicConsent(topic: String, optedIn: bool) void", "+handleIncomingPush(view: NotificationPayloadView, state: AppLifecycleState) void", "+handleUserAction(view: NotificationPayloadView, actionId: String) void"] },
          { name: "INotificationCallback", stereo: "interface", methods: ["+onNotificationReceived(view: NotificationPayloadView, state: AppLifecycleState) void", "+onNotificationOpened(view: NotificationPayloadView, actionId: String) void", "+onPermissionChanged(status: PermissionStatus) void"] },
        ],
        gap: 68,
        vAlign: "center",
        afterGap: 80,
      },
      {
        items: [
          { name: "IPermissionHandler", stereo: "interface", methods: ["+currentStatus() PermissionStatus", "+requestPermission() PermissionStatus"] },
          { name: "ITokenProvider", stereo: "interface", methods: ["+fetchCurrentToken() String", "+onTokenRefreshed(listener: TokenListener) void"] },
          { name: "BaseSdkTransport", stereo: "abstract", attrs: ["#String baseUrl", "#DeviceSession session"], methods: ["+registerToken(token: String, platform: PlatformType) UUID", "+sendConsent(topic: String, optedIn: bool) void", "+postEvent(event: PlatformEvent) void", "#executeHttps(method: String, path: String, body: String)* HttpResult"] },
          { name: "IEventReporter", stereo: "interface", methods: ["+reportEvent(event: PlatformEvent) void", "+flushPending() void"] },
          { name: "IDeepLinkValidator", stereo: "interface", methods: ["+isAllowed(deepLink: String) bool"] },
        ],
        gap: 24,
        vAlign: "center",
      },
    ],
    edges: [
      { from: "HostApp", to: "PushClientSdk", kind: "composition", fromSide: "right", toSide: "left", label: "embeds" },
      { from: "HostApp", to: "INotificationCallback", kind: "realization", fromSide: "top", toSide: "top", fromT: 0.5, toT: 0.5, via: (p, c) => [[midX(p.get("HostApp")), rowGapY(c.rows, 1, 0.34)], [midX(p.get("INotificationCallback")), rowGapY(c.rows, 1, 0.34)]], label: "handles", labelAt: (p, c) => [(midX(p.get("HostApp")) + midX(p.get("INotificationCallback"))) / 2 - 40, rowGapY(c.rows, 1, 0.34) - 6] },
      { from: "HostApp", to: "IDeepLinkValidator", kind: "realization", fromSide: "bottom", toSide: "bottom", fromT: 0.5, toT: 0.5, via: (p, c) => [[midX(p.get("HostApp")), c.contentBottom + 26], [midX(p.get("IDeepLinkValidator")), c.contentBottom + 26]], label: "validates links", labelAt: (p, c) => [(midX(p.get("HostApp")) + midX(p.get("IDeepLinkValidator"))) / 2, c.contentBottom + 20] },
      { from: "PushClientSdk", to: "SdkConfig", kind: "composition", fromSide: "top", toSide: "bottom", fromT: 0.2, toT: 0.5, via: (p, c) => [[midX(p.get("PushClientSdk"), 0.2), rowGapY(c.rows, 1, 0.6)], [midX(p.get("SdkConfig")), rowGapY(c.rows, 1, 0.6)]] },
      { from: "PushClientSdk", to: "DeviceSession", kind: "aggregation", fromSide: "top", toSide: "bottom", fromT: 0.45, toT: 0.5, via: (p, c) => [[midX(p.get("PushClientSdk"), 0.45), rowGapY(c.rows, 1, 0.78)], [midX(p.get("DeviceSession")), rowGapY(c.rows, 1, 0.78)]] },
      { from: "PushClientSdk", to: "INotificationCallback", kind: "dependency", fromSide: "right", toSide: "left", label: "notifies" },
      { from: "PushClientSdk", to: "IPermissionHandler", kind: "association", fromSide: "bottom", toSide: "top", fromT: 0.14, toT: 0.5, via: (p, c) => [[midX(p.get("PushClientSdk"), 0.14), rowGapY(c.rows, 2, 0.3)], [midX(p.get("IPermissionHandler")), rowGapY(c.rows, 2, 0.3)]] },
      { from: "PushClientSdk", to: "ITokenProvider", kind: "association", fromSide: "bottom", toSide: "top", fromT: 0.34, toT: 0.5, via: (p, c) => [[midX(p.get("PushClientSdk"), 0.34), rowGapY(c.rows, 2, 0.5)], [midX(p.get("ITokenProvider")), rowGapY(c.rows, 2, 0.5)]] },
      { from: "PushClientSdk", to: "BaseSdkTransport", kind: "association", fromSide: "bottom", toSide: "top", fromT: 0.56, toT: 0.5, via: (p, c) => [[midX(p.get("PushClientSdk"), 0.56), rowGapY(c.rows, 2, 0.65)], [midX(p.get("BaseSdkTransport")), rowGapY(c.rows, 2, 0.65)]], label: "I2 HTTPS" },
      { from: "PushClientSdk", to: "IEventReporter", kind: "association", fromSide: "bottom", toSide: "top", fromT: 0.78, toT: 0.5, via: (p, c) => [[midX(p.get("PushClientSdk"), 0.78), rowGapY(c.rows, 2, 0.5)], [midX(p.get("IEventReporter")), rowGapY(c.rows, 2, 0.5)]] },
      { from: "PushClientSdk", to: "IDeepLinkValidator", kind: "association", fromSide: "bottom", toSide: "top", fromT: 0.92, toT: 0.35, via: (p, c) => [[midX(p.get("PushClientSdk"), 0.92), rowGapY(c.rows, 2, 0.3)], [midX(p.get("IDeepLinkValidator"), 0.35), rowGapY(c.rows, 2, 0.3)]] },
      { from: "IEventReporter", to: "BaseSdkTransport", kind: "association", fromSide: "left", toSide: "right" },
      { from: "IEventReporter", to: "PlatformEvent", kind: "dependency", fromSide: "top", toSide: "right", fromT: 0.82, toT: 0.5, via: (p, c) => [[midX(p.get("IEventReporter"), 0.82), rowGapY(c.rows, 2, 0.14)], [rightRail(c.canvasW, 24), rowGapY(c.rows, 2, 0.14)], [rightRail(c.canvasW, 24), midY(p.get("PlatformEvent"))]], label: "sends", labelAt: (p, c) => [rightRail(c.canvasW, 24) - 22, midY(p.get("INotificationCallback"))] },
      { from: "PlatformEvent", to: "ClientEventType", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.3, toT: 0.5, via: (p, c) => [[midX(p.get("PlatformEvent"), 0.3), rowGapY(c.rows, 0, 0.42)], [midX(p.get("ClientEventType")), rowGapY(c.rows, 0, 0.42)]] },
      { from: "PlatformEvent", to: "AppLifecycleState", kind: "association", fromSide: "top", toSide: "bottom", fromT: 0.7, toT: 0.5, via: (p, c) => [[midX(p.get("PlatformEvent"), 0.7), rowGapY(c.rows, 0, 0.65)], [midX(p.get("AppLifecycleState")), rowGapY(c.rows, 0, 0.65)]] },
      { from: "IPermissionHandler", to: "PermissionStatus", kind: "dependency", fromSide: "left", toSide: "left", fromT: 0.5, toT: 0.5, via: (p, c) => [[leftRail(24), midY(p.get("IPermissionHandler"))], [leftRail(24), midY(p.get("PermissionStatus"))]], label: "returns", labelAt: (p, c) => [leftRail(24) + 28, midY(p.get("HostApp"))] },
      { from: "INotificationCallback", to: "NotificationPayloadView", kind: "dependency", fromSide: "top", toSide: "bottom", fromT: 0.25, toT: 0.5, via: (p, c) => [[midX(p.get("INotificationCallback"), 0.25), rowGapY(c.rows, 1, 0.55)], [midX(p.get("NotificationPayloadView")), rowGapY(c.rows, 1, 0.55)]], label: "delivers" },
    ],
  },
];

for (const def of diagrams) {
  const { svg, placed } = buildSvg(def);
  verifyAgainstMermaid(def, placed);
  const outPath = join(diagramDir, `${def.id}.svg`);
  writeFileSync(outPath, svg, "utf8");
  console.log(`Wrote ${outPath} (${placed.size} nodes)`);
}
