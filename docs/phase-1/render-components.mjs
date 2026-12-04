/**
 * Lays out phase-1/components.svg on a fixed grid.
 * Relations match components.dot; positions are not left to Graphviz.
 *
 * From studio/:  npm run render:components
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

const C = {
  ink: "#3f3f46",
  text: "#18181b",
  fill: "#f4f4f4",
  cluster: "#a1a1aa",
  platform: "#52525b",
  muted: "#64748b",
  legendBg: "#ededed",
  white: "#ffffff",
};

const boxes = {
  host: { x: 56, y: 84, w: 168, h: 44, title: "Host App", kind: "component" },
  sdk: { x: 56, y: 160, w: 168, h: 52, title: "Client SDK", sub: "Kotlin / Swift", kind: "component" },
  customer: { x: 300, y: 84, w: 168, h: 44, title: "Customer API", kind: "external" },
  gateway: { x: 96, y: 322, w: 160, h: 44, title: "API Gateway", kind: "component" },
  orch: { x: 320, y: 322, w: 168, h: 44, title: "Orchestrator", kind: "component" },
  registry: { x: 548, y: 322, w: 168, h: 44, title: "Device Registry", kind: "component" },
  auth: { x: 776, y: 322, w: 140, h: 44, title: "Auth", kind: "component" },
  vault: { x: 980, y: 322, w: 168, h: 44, title: "Secrets Vault", kind: "component" },
  queue: { x: 320, y: 454, w: 168, h: 52, title: "Message Queue", kind: "store" },
  records: { x: 548, y: 454, w: 168, h: 52, title: "Device Records", kind: "store" },
  status: { x: 776, y: 454, w: 168, h: 52, title: "Status Store", kind: "store" },
  workers: { x: 320, y: 622, w: 168, h: 44, title: "Workers", kind: "component" },
  campaign: { x: 548, y: 622, w: 168, h: 44, title: "Campaign Expansion", kind: "component" },
  privacy: { x: 776, y: 622, w: 168, h: 44, title: "Privacy Workflow", kind: "component" },
  retry: { x: 980, y: 622, w: 168, h: 44, title: "Retry / DLQ", kind: "component" },
  contract: { x: 548, y: 734, w: 168, h: 52, title: "<<interface>>", sub: "IPushProvider", kind: "interface" },
  android: { x: 320, y: 734, w: 168, h: 52, title: "FCM Adapter", kind: "component" },
  ios: { x: 776, y: 734, w: 168, h: 52, title: "APNs Adapter", kind: "component" },
  fcm: { x: 320, y: 848, w: 168, h: 52, title: "FCM", kind: "external" },
  apns: { x: 776, y: 848, w: 168, h: 52, title: "APNs", kind: "external" },
};

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function cx(id) {
  const b = boxes[id];
  return b.x + b.w / 2;
}
function cy(id) {
  const b = boxes[id];
  return b.y + b.h / 2;
}
function north(id) {
  const b = boxes[id];
  return [b.x + b.w / 2, b.y];
}
function south(id) {
  const b = boxes[id];
  return [b.x + b.w / 2, b.y + b.h];
}
function west(id) {
  const b = boxes[id];
  return [b.x, b.y + b.h / 2];
}
function east(id) {
  const b = boxes[id];
  return [b.x + b.w, b.y + b.h / 2];
}

function cluster(x, y, w, h, label, color) {
  return `<g class="cluster">
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${color}"/>
  <text x="${x + 10}" y="${y + 16}" fill="${color}" font-family="Arial" font-size="13">${esc(label)}</text>
</g>`;
}

function componentShape(b) {
  const tab = 8;
  const { x, y, w, h } = b;
  const dash = b.kind === "external" ? ` stroke-dasharray="5 3"` : "";
  if (b.kind === "store") {
    const rx = w / 2;
    const ry = 8;
    return `<g>
  <path d="M${x} ${y + ry} C${x} ${y - 2} ${x + w} ${y - 2} ${x + w} ${y + ry} L${x + w} ${y + h - ry} C${x + w} ${y + h + 2} ${x} ${y + h + 2} ${x} ${y + h - ry} Z" fill="${C.fill}" stroke="${C.ink}"/>
  <ellipse cx="${x + rx}" cy="${y + ry}" rx="${rx}" ry="${ry}" fill="${C.fill}" stroke="${C.ink}"/>
</g>`;
  }
  if (b.kind === "interface") {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.fill}" stroke="${C.ink}"/>`;
  }
  return `<g>
  <rect x="${x + tab}" y="${y}" width="${w - tab}" height="${h}" fill="${C.fill}" stroke="${C.ink}"${dash}/>
  <rect x="${x}" y="${y + 8}" width="${tab + 4}" height="8" fill="${C.fill}" stroke="${C.ink}"${dash}/>
  <rect x="${x}" y="${y + h - 16}" width="${tab + 4}" height="8" fill="${C.fill}" stroke="${C.ink}"${dash}/>
</g>`;
}

function node(id) {
  const b = boxes[id];
  const titleY = b.sub ? b.y + b.h / 2 - 6 : b.y + b.h / 2 + 4;
  const sub = b.sub
    ? `<text x="${cx(id)}" y="${b.y + b.h / 2 + 12}" text-anchor="middle" font-family="Arial" font-size="12" fill="${C.text}">${esc(b.sub)}</text>`
    : "";
  return `<g id="${id}" class="node">
  <title>${id}</title>
  ${componentShape(b)}
  <text x="${cx(id)}" y="${titleY}" text-anchor="middle" font-family="Arial" font-size="13" fill="${C.text}">${esc(b.title)}</text>
  ${sub}
</g>`;
}

function marker(id, fill, open) {
  if (open) {
    return `<marker id="${id}" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
  <path d="M0,0 L10,4 L0,8" fill="none" stroke="${C.ink}" stroke-width="1.2"/>
</marker>`;
  }
  return `<marker id="${id}" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
  <path d="M0,0 L10,4 L0,8 Z" fill="${fill}" stroke="${fill}"/>
</marker>`;
}

function d(points) {
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
}

function edge(points, label, opts = {}) {
  const dash = opts.dotted ? "4 3" : "6 3";
  const solid = opts.solid;
  const color = opts.color ?? C.ink;
  let markerEnd = "";
  if (!opts.noEnd) {
    markerEnd = opts.realization
      ? "url(#real)"
      : opts.composition
        ? ""
        : opts.dotted
          ? "url(#dot)"
          : "url(#dep)";
  }
  const markerStart = opts.composition ? ` marker-start="url(#diamond)"` : "";
  const markerEndAttr = markerEnd ? ` marker-end="${markerEnd}"` : "";
  const style = solid ? `stroke="${color}"` : `stroke="${color}" stroke-dasharray="${dash}"`;
  const last = points[points.length - 1];
  const mid = opts.labelAt ?? [
    (points[0][0] + last[0]) / 2,
    Math.min(...points.map((p) => p[1])) - 6,
  ];
  const labelEl = label
    ? `<text x="${mid[0]}" y="${mid[1]}" text-anchor="middle" font-family="Arial" font-size="11" fill="${C.text}">${esc(label)}</text>`
    : "";
  return `<g class="edge">
  <path fill="none" ${style}${markerStart}${markerEndAttr} d="${d(points)}"/>
  ${labelEl}
</g>`;
}

const W = 1340;
const H = 1220;
const yAboveApi = 300;
const yApiMid = 344;
const yI5 = 386;
const yI10 = 400;
const yI12 = 412;
const yStoreBus9 = 548;
const yStoreBus5 = 536;
const yStoreBus10 = 560;
const xI5Rail = 250;

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Push Notification SDK component diagram">
  <title>Push Notification SDK | Component diagram</title>
  <rect width="100%" height="100%" fill="${C.white}"/>
  <text x="${W / 2}" y="28" text-anchor="middle" font-family="Arial" font-size="17" fill="${C.text}">Push Notification SDK | Component diagram</text>
  <defs>
    ${marker("dep", C.ink, true)}
    ${marker("dot", C.muted, false)}
    <marker id="real" markerWidth="12" markerHeight="10" refX="11" refY="5" orient="auto">
      <path d="M0,0 L12,5 L0,10 Z" fill="${C.white}" stroke="${C.ink}" stroke-width="1.1"/>
    </marker>
    <marker id="diamond" markerWidth="12" markerHeight="10" refX="1" refY="5" orient="auto">
      <path d="M0,5 L6,0 L12,5 L6,10 Z" fill="${C.ink}"/>
    </marker>
  </defs>

  ${cluster(40, 48, 200, 180, "Mobile app", C.cluster)}
  ${cluster(40, 248, 1220, 572, "Notification platform", C.platform)}
  ${cluster(72, 268, 1160, 116, "API role and shared modules", C.cluster)}
  ${cluster(300, 416, 700, 112, "PostgreSQL", C.cluster)}
  ${cluster(72, 572, 1160, 236, "Worker role", C.cluster)}

  ${edge([south("host"), north("sdk")], "embeds", { solid: true, composition: true, labelAt: [cx("host") + 42, 150] })}
  ${edge([east("sdk"), [88, cy("sdk")], [88, yApiMid], west("gateway")], "I2 / HTTPS", { labelAt: [128, 250] })}
  ${edge([south("customer"), [cx("customer"), 236], [cx("gateway"), 236], north("gateway")], "I1, I3 / HTTPS", { labelAt: [250, 228] })}

  ${edge([east("gateway"), west("orch")], "I6", { labelAt: [292, 318] })}
  ${edge([east("orch"), west("registry")], "I5", { labelAt: [524, 318] })}
  ${edge([east("auth"), west("vault")], "I12", { labelAt: [954, 318] })}
  ${edge([north("gateway"), [cx("gateway"), yAboveApi], [cx("registry"), yAboveApi], north("registry")], "I5", { labelAt: [400, 296] })}
  ${edge([north("gateway"), [cx("gateway") - 16, yAboveApi - 10], [cx("auth"), yAboveApi - 10], north("auth")], "I4", { labelAt: [620, 286] })}
  ${edge([north("orch"), [cx("orch"), yAboveApi - 20], [cx("vault"), yAboveApi - 20], north("vault")], "I12", { labelAt: [760, 276] })}

  ${edge([south("registry"), north("records")], "I7", { labelAt: [cx("registry") + 16, 422] })}
  ${edge([south("orch"), north("queue")], "I9", { labelAt: [cx("orch") + 16, 422] })}
  ${edge([south("orch"), [cx("orch"), yI10], [cx("status"), yI10], north("status")], "I10", { labelAt: [640, 396] })}

  ${edge([north("workers"), [cx("workers"), yStoreBus9]], "", { noEnd: true })}
  ${edge([north("campaign"), [cx("campaign"), yStoreBus9], [cx("queue"), yStoreBus9]], "", { noEnd: true })}
  ${edge([north("privacy"), [cx("privacy"), yStoreBus9], [cx("queue"), yStoreBus9]], "", { noEnd: true })}
  ${edge([north("retry"), [cx("retry"), yStoreBus9], [cx("queue"), yStoreBus9]], "", { noEnd: true })}
  ${edge([[cx("queue"), yStoreBus9], south("queue")], "I9", { labelAt: [cx("queue") - 16, 532] })}

  ${edge([north("workers"), [cx("workers"), yStoreBus5], [xI5Rail, yStoreBus5]], "", { noEnd: true })}
  ${edge([north("campaign"), [cx("campaign"), yStoreBus5], [xI5Rail, yStoreBus5]], "", { noEnd: true })}
  ${edge([north("privacy"), [cx("privacy"), yStoreBus5], [xI5Rail, yStoreBus5]], "", { noEnd: true })}
  ${edge([north("retry"), [cx("retry"), yStoreBus5], [xI5Rail, yStoreBus5]], "", { noEnd: true })}
  ${edge([[xI5Rail, yStoreBus5], [xI5Rail, yI5], [boxes.registry.x, yI5], [boxes.registry.x, south("registry")[1]]], "I5", { labelAt: [268, 380] })}

  ${edge([north("privacy"), [cx("privacy"), yStoreBus10]], "", { noEnd: true })}
  ${edge([north("workers"), [cx("workers"), yStoreBus10], [cx("status"), yStoreBus10]], "", { noEnd: true })}
  ${edge([north("campaign"), [cx("campaign"), yStoreBus10], [cx("status"), yStoreBus10]], "", { noEnd: true })}
  ${edge([[cx("status"), yStoreBus10], south("status")], "I10", { labelAt: [cx("status") + 18, 532] })}

  ${edge([south("workers"), [cx("workers"), 694], [cx("retry"), 694], south("retry")], "I8", { labelAt: [860, 690] })}
  ${edge([south("workers"), [cx("workers"), 714], [cx("contract"), 714], north("contract")], "I11", { labelAt: [448, 710] })}
  ${edge([east("android"), west("contract")], "realize", { realization: true, labelAt: [508, 758] })}
  ${edge([west("ios"), east("contract")], "realize", { realization: true, labelAt: [744, 758] })}

  ${edge([west("android"), [56, cy("android")], [56, yI12], [cx("vault"), yI12], south("vault")], "I12", { labelAt: [180, 408] })}
  ${edge([east("ios"), [1244, cy("ios")], [1244, cy("vault")], east("vault")], "I12", { labelAt: [1222, 500] })}

  ${edge([south("android"), north("fcm")], "I13 / HTTP v1", { labelAt: [cx("android") + 52, 826] })}
  ${edge([south("ios"), north("apns")], "I14 / HTTP/2", { labelAt: [cx("ios") + 48, 826] })}

  ${edge([west("fcm"), [18, cy("fcm")], [18, cy("sdk")], west("sdk")], "Android OS delivery", { dotted: true, color: C.muted, labelAt: [112, 830] })}
  ${edge([east("apns"), [1318, cy("apns")], [1318, 42], [east("sdk")[0] + 24, 42], [east("sdk")[0] + 24, cy("sdk")], east("sdk")], "iOS delivery", { dotted: true, color: C.muted, labelAt: [1200, 38] })}

  ${node("host")}
  ${node("sdk")}
  ${node("customer")}
  ${node("gateway")}
  ${node("orch")}
  ${node("registry")}
  ${node("auth")}
  ${node("vault")}
  ${node("queue")}
  ${node("records")}
  ${node("status")}
  ${node("workers")}
  ${node("campaign")}
  ${node("privacy")}
  ${node("retry")}
  ${node("android")}
  ${node("contract")}
  ${node("ios")}
  ${node("fcm")}
  ${node("apns")}

  <g class="legend">
    <rect x="40" y="1000" width="720" height="176" fill="${C.white}" stroke="#71717a"/>
    <rect x="40" y="1000" width="720" height="24" fill="${C.legendBg}" stroke="#71717a"/>
    <text x="50" y="1017" font-family="Arial" font-size="13" font-weight="bold" fill="${C.text}">Legend</text>
    <text x="50" y="1044" font-family="Arial" font-size="12" fill="${C.text}">Dashed + open arrow — Dependency. I1–I14 name contracts in the report.</text>
    <text x="50" y="1064" font-family="Arial" font-size="12" fill="${C.text}">Dashed + hollow triangle — Interface realization (adapter → IPushProvider).</text>
    <text x="50" y="1084" font-family="Arial" font-size="12" fill="${C.text}">Solid + filled diamond — Composition: Host App embeds Client SDK.</text>
    <text x="50" y="1104" font-family="Arial" font-size="12" fill="${C.text}">Dotted arrow — Provider delivery through the mobile OS (best-effort).</text>
    <text x="50" y="1124" font-family="Arial" font-size="12" fill="${C.text}">Worker → stores — Workers, Campaign, Privacy, and Retry each use I5 / I9 / I10 (Retry: I5 and I9).</text>
    <text x="50" y="1144" font-family="Arial" font-size="12" fill="${C.text}">Shapes — Tabbed box: component. Cylinder: logical store. Dashed box: external system.</text>
  </g>
</svg>
`;

const out = join(here, "components.svg");
writeFileSync(out, svg);
console.log(`Wrote ${out}`);
