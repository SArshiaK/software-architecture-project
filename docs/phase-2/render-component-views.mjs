/**
 * Renders one focused class view per official Phase 1 component.
 * Class members are copied from the Phase 2 model; neighboring collaborators
 * are shown by name so each click stays inside that component.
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
const catalog = {
  AuthScope: { stereo: "enumeration", attrs: ["NOTIFICATION_SEND", "NOTIFICATION_READ", "DEVICE_REGISTER", "CONSENT_WRITE", "EVENT_REPORT", "APP_PROVISION", "PRIVACY_ERASE"] },
  CredentialStatus: { stereo: "enumeration", attrs: ["ACTIVE", "ROTATING", "REVOKED", "EXPIRED"] },
  RolePrincipal: { stereo: "enumeration", attrs: ["API_ROLE", "DISPATCH_WORKER", "FCM_ADAPTER", "APNS_ADAPTER", "ADMIN_OPERATOR"] },
  AppId: { stereo: "valueObject", attrs: ["+UUID value"], methods: ["+equals(other: AppId) bool"] },
  IdempotencyKey: { stereo: "valueObject", attrs: ["+String value"], methods: ["+validate() bool"] },
  BaseCredential: { stereo: "abstract", attrs: ["#UUID credentialId", "#AppId appId", "#Set<AuthScope> scopes", "#CredentialStatus status", "#Instant expiresAt"], methods: ["+isValidAt(now: Instant) bool", "+hasScope(scope: AuthScope) bool", "+getCredentialKind()* String"] },
  IAuthService: { stereo: "interface", methods: ["+authenticate(rawToken: String, required: AuthScope) AuthContext", "+rotateApiKey(appId: AppId, overlapSeconds: int) String", "+revokeKey(credentialId: UUID) void"] },
  ISecretsVault: { stereo: "interface", methods: ["+getSecret(role: RolePrincipal, appId: AppId, key: String) SecretValue", "+putProviderCredential(appId: AppId, provider: ProviderType, secret: ByteArray) void", "+getSigningMaterial(appId: AppId) ByteArray"] },
  ApiKeyCredential: { attrs: ["-String keyHash", "-Instant rotationOverlapUntil"], methods: ["+matchesHash(hash: String) bool", "+isWithinOverlap(now: Instant) bool", "+getCredentialKind() String"] },
  ClientTokenCredential: { attrs: ["-String subjectId", "-UUID installationId", "-String issuer"], methods: ["+isBoundTo(installationId: UUID) bool", "+getCredentialKind() String"] },
  AuthContext: { stereo: "valueObject", attrs: ["+AppId appId", "+String subjectId", "+UUID installationId", "+Set<AuthScope> scopes"], methods: ["+hasScope(scope: AuthScope) bool"] },
  SecretValue: { stereo: "valueObject", attrs: ["-ByteArray encryptedBytes", "+int version", "+ProviderType provider"] },
  RateLimiter: { attrs: ["-Map<AppId,int> perAppLimits"], methods: ["+tryAcquire(appId: AppId, scope: AuthScope) bool"] },
  ApiGateway: { attrs: ["-IAuthService auth", "-RateLimiter rateLimiter", "-NotificationOrchestrator orchestrator", "-DeviceRegistry registry"], methods: ["+postNotification(token: String, req: SendNotificationRequest) AcceptedNotificationDto", "+getNotificationStatus(token: String, messageId: UUID) NotificationStatusDto", "+postDeviceRegistration(token: String, req: RegistrationRequest) UUID", "+putConsent(token: String, installationId: UUID, req: ConsentUpdateRequest) void", "+postNotificationEvent(token: String, event: PlatformEvent) void", "+postAppProvision(token: String, req: AppProvisionRequest) void", "+postPrivacyErasure(token: String, subjectId: String) UUID"] },
  AppProvisioningService: { attrs: ["-ISecretsVault vault", "-IAuthService auth"], methods: ["+provisionApp(ctx: AuthContext, req: AppProvisionRequest) void", "+rotateAppKey(ctx: AuthContext) String"] },
  UnitOfWork: { methods: ["+executeInTransaction(work: Action) void"], minW: 210 },
  NotificationOrchestrator: { attrs: ["-DeviceRegistry registry", "-IJobQueueRepository queueRepo", "-IStatusRepository statusRepo", "-IIdempotencyStore idempotencyStore", "-AppProvisioningService provisioning", "-IPrivacyErasureCoordinator privacy", "-UnitOfWork unitOfWork"], methods: ["+acceptSend(ctx: AuthContext, req: SendNotificationRequest) AcceptedNotificationDto", "+queryStatus(ctx: AuthContext, messageId: UUID) NotificationStatusDto", "+recordClientEvent(ctx: AuthContext, event: PlatformEvent) void", "+requestErasure(ctx: AuthContext, subjectId: String) UUID"] },
  IIdempotencyStore: { stereo: "interface", methods: ["+find(appId: AppId, key: IdempotencyKey) IdempotencyRecord", "+save(record: IdempotencyRecord) void"] },
  SendNotificationRequest: { stereo: "valueObject", attrs: ["+IdempotencyKey idempotencyKey", "+AudienceSelector selector", "+RichPayload payload", "+PayloadPriority priority", "+int ttlSeconds"] },
  AcceptedNotificationDto: { stereo: "valueObject", attrs: ["+UUID messageId", "+String statusUrl", "+Instant acceptedAt"] },
  NotificationStatusDto: { stereo: "valueObject", attrs: ["+UUID messageId", "+NotificationStatus status", "+AggregateCounts counts"] },
  IdempotencyRecord: { attrs: ["+AppId appId", "+IdempotencyKey key", "+String payloadHash", "+UUID messageId", "+Instant createdAt"], methods: ["+matchesPayload(hash: String) bool"] },
  AppProvisionRequest: { stereo: "valueObject", attrs: ["+AppId appId", "+String registrationKey", "+ProviderType providerType", "+ByteArray rawCredential"] },

  PlatformType: { stereo: "enumeration", attrs: ["ANDROID", "IOS"] },
  ConsentState: { stereo: "enumeration", attrs: ["OPTED_IN", "OPTED_OUT", "UNKNOWN"] },
  AudienceSelectorKind: { stereo: "enumeration", attrs: ["USER", "SINGLE_INSTALLATION", "EXPLICIT_LIST", "TOPIC", "TAG"] },
  ErasureStatus: { stereo: "enumeration", attrs: ["ACCEPTED", "BLOCKING_WRITES", "PURGING_LIVE", "WAITING_BACKUP_EXPIRY", "COMPLETED", "FAILED"] },
  SubjectId: { stereo: "valueObject", attrs: ["+String opaqueValue"] },
  AudiencePage: { stereo: "valueObject", attrs: ["+List<UUID> installationIds", "+UUID cursor", "+bool hasMore"] },
  AudienceSelector: { stereo: "abstract", attrs: ["#AppId appId", "#long revision"], methods: ["+getKind()* AudienceSelectorKind", "+validate()* bool"] },
  TokenRevision: { stereo: "valueObject", attrs: ["+long value"], methods: ["+next() TokenRevision", "+matches(other: TokenRevision) bool"] },
  EncryptedToken: { stereo: "valueObject", attrs: ["+ByteArray ciphertext", "+int keyVersion", "+String algorithm"] },
  UserSelector: { attrs: ["-SubjectId subjectId"], methods: ["+getKind() AudienceSelectorKind", "+validate() bool"] },
  SingleInstallationSelector: { attrs: ["-UUID installationId"], methods: ["+getKind() AudienceSelectorKind", "+validate() bool"] },
  ExplicitListSelector: { attrs: ["-UUID listRefId"], methods: ["+getKind() AudienceSelectorKind", "+validate() bool"] },
  TopicSelector: { attrs: ["-String topicName"], methods: ["+getKind() AudienceSelectorKind", "+validate() bool"] },
  TagSelector: { attrs: ["-Map<String,String> requiredTags"], methods: ["+getKind() AudienceSelectorKind", "+validate() bool"] },
  ConsentRecord: { attrs: ["+AppId appId", "+UUID installationId", "+String topic", "+ConsentState state", "+Instant changedAt"], methods: ["+allowsDispatch() bool"] },
  Installation: { attrs: ["+UUID installationId", "+AppId appId", "+SubjectId subjectId", "+PlatformType platform", "+EncryptedToken token", "+TokenRevision tokenRevision", "+bool active", "+Instant updatedAt"], methods: ["+rotateToken(newToken: EncryptedToken) TokenRevision", "+invalidateIfRevision(rev: TokenRevision) bool"] },
  TopicSubscription: { attrs: ["+AppId appId", "+UUID installationId", "+String topic", "+long revision", "+bool subscribed"] },
  TagAssignment: { attrs: ["+AppId appId", "+UUID installationId", "+String key", "+String value", "+long revision"] },
  IAudienceResolver: { stereo: "interface", methods: ["+resolvePage(selector: AudienceSelector, afterId: UUID, limit: int) AudiencePage", "+currentRevision(appId: AppId) long"] },
  IDeviceRepository: { stereo: "interface", methods: ["+upsertInstallation(inst: Installation) void", "+findActiveById(appId: AppId, id: UUID) Installation", "+getConsent(appId: AppId, id: UUID, topic: String) ConsentState", "+updateConsent(record: ConsentRecord) void", "+invalidateTokenRevision(id: UUID, rev: TokenRevision) bool", "+queryAudienceRange(selector: AudienceSelector, afterId: UUID, limit: int) AudiencePage", "+blockAndPurgeSubject(appId: AppId, subject: SubjectId) int"] },
  IPrivacyErasureCoordinator: { stereo: "interface", methods: ["+initiateErasure(appId: AppId, subject: SubjectId) ErasureJob", "+processErasureStep(job: ErasureJob) ErasureStatus"] },
  TokenEncryptor: { attrs: ["-ISecretsVault vault"], methods: ["+encrypt(appId: AppId, rawToken: String) EncryptedToken", "+decrypt(appId: AppId, enc: EncryptedToken) String"] },
  DeviceRegistry: { attrs: ["-IDeviceRepository repo", "-TokenEncryptor cipher"], methods: ["+registerOrRefresh(ctx: AuthContext, req: RegistrationRequest) UUID", "+setConsent(ctx: AuthContext, id: UUID, topic: String, state: ConsentState) void", "+canDispatchNow(appId: AppId, id: UUID, topic: String) bool", "+invalidateToken(id: UUID, rejectedRev: TokenRevision) bool", "+resolvePage(selector: AudienceSelector, afterId: UUID, limit: int) AudiencePage", "+currentRevision(appId: AppId) long"] },
  PrivacyWorkflow: { attrs: ["-IDeviceRepository deviceRepo", "-IJobQueueRepository queueRepo", "-IStatusRepository statusRepo", "-DeadLetterStore dlq"], methods: ["+initiateErasure(appId: AppId, subject: SubjectId) ErasureJob", "+processErasureStep(job: ErasureJob) ErasureStatus", "+verifyBackupExpiry(job: ErasureJob, oldestRecoveryPoint: Instant) bool"] },
  ErasureJob: { attrs: ["+UUID erasureId", "+AppId appId", "+SubjectId subjectId", "+ErasureStatus status", "+Instant requestedAt", "+Instant deadlineAt", "+Instant livePurgedAt"], methods: ["+markBlocked() void", "+markLivePurged(at: Instant) void", "+markCompleted() void"] },

  JobLane: { stereo: "enumeration", attrs: ["URGENT", "BULK", "EXPANSION", "ERASURE"] },
  JobStatus: { stereo: "enumeration", attrs: ["READY", "LEASED", "COMPLETED", "RETRY_SCHEDULED", "SUPPRESSED", "DEAD_LETTERED"] },
  NotificationStatus: { stereo: "enumeration", attrs: ["ACCEPTED", "EXPANDING", "QUEUED", "PROVIDER_ACCEPTED", "DELIVERED_OBSERVED", "OPENED_OBSERVED", "FAILED", "SUPPRESSED"] },
  CircuitState: { stereo: "enumeration", attrs: ["CLOSED", "OPEN", "HALF_OPEN"] },
  FailureCategory: { stereo: "enumeration", attrs: ["TRANSIENT", "RATE_LIMITED", "INVALID_TOKEN", "PERMANENT", "AMBIGUOUS"] },
  BaseJob: { stereo: "abstract", attrs: ["#UUID jobId", "#AppId appId", "#JobLane lane", "#JobStatus status", "#int attemptCount", "#int maxAttempts", "#Instant availableAt", "#Instant expiresAt", "#LeaseToken lease"], methods: ["+claim(lease: LeaseToken) void", "+isEligibleAt(now: Instant) bool", "+getJobKind()* String"] },
  LeaseToken: { stereo: "valueObject", attrs: ["+UUID tokenId", "+String workerId", "+Instant expiresAt"], methods: ["+isExpired(now: Instant) bool"] },
  ExpansionCheckpoint: { stereo: "valueObject", attrs: ["+UUID campaignId", "+UUID lastInstallationId", "+long revision", "+long materializedCount", "+Instant updatedAt"] },
  AggregateCounts: { stereo: "valueObject", attrs: ["+long queued", "+long providerAccepted", "+long observedReceived", "+long observedOpened", "+long failed", "+long suppressed"] },
  DirectDispatchJob: { attrs: ["+UUID messageId", "+UUID installationId", "+TokenRevision tokenRevision", "+String dedupKey", "+String topic"], methods: ["+getJobKind() String"] },
  CampaignExpansionJob: { attrs: ["+UUID campaignId", "+AudienceSelector selector", "+ExpansionCheckpoint checkpoint", "+int batchSize"], methods: ["+getJobKind() String"] },
  ErasureQueueJob: { attrs: ["+UUID erasureId", "+SubjectId subjectId"], methods: ["+getJobKind() String"] },
  DeadLetterRecord: { attrs: ["+UUID recordId", "+UUID jobId", "+AppId appId", "+SubjectId subjectId", "+String reasonCode", "+Instant failedAt"] },
  IJobQueueRepository: { stereo: "interface", methods: ["+enqueueBatch(jobs: List<BaseJob>) void", "+claimReady(lane: JobLane, workerId: String, leaseSec: int, limit: int) List<BaseJob>", "+completeIfLeaseMatches(jobId: UUID, lease: LeaseToken) bool", "+rescheduleIfLeaseMatches(jobId: UUID, lease: LeaseToken, nextAt: Instant) bool", "+saveCheckpointAndJobs(cp: ExpansionCheckpoint, jobs: List<DirectDispatchJob>) void", "+cancelPendingForSubject(appId: AppId, subject: SubjectId) int"] },
  IStatusRepository: { stereo: "interface", methods: ["+recordAcceptance(messageId: UUID, appId: AppId, totalExpected: long) void", "+recordOutcome(messageId: UUID, installationId: UUID, status: NotificationStatus, reason: String) void", "+recordClientEvent(event: PlatformEvent) bool", "+getSummary(appId: AppId, messageId: UUID) AggregateCounts", "+eraseSubjectRecords(appId: AppId, subject: SubjectId) int"] },
  IRetryBackoffStrategy: { stereo: "interface", methods: ["+nextDelayMillis(attempt: int, providerHintMs: long) long"] },
  ExponentialJitterBackoff: { attrs: ["-long baseMs", "-long maxMs", "-double jitterFactor"], methods: ["+nextDelayMillis(attempt: int, providerHintMs: long) long"] },
  ProviderRetryAfterBackoff: { attrs: ["-IRetryBackoffStrategy fallback"], methods: ["+nextDelayMillis(attempt: int, providerHintMs: long) long"] },
  IClock: { stereo: "interface", methods: ["+now() Instant"] },
  CampaignExpansionWorker: { attrs: ["-IJobQueueRepository queueRepo", "-IAudienceResolver audienceResolver", "-IStatusRepository statusRepo"], methods: ["+expandNextBatch(job: CampaignExpansionJob) bool"] },
  DispatchWorker: { attrs: ["-String workerId", "-IJobQueueRepository queueRepo", "-IStatusRepository statusRepo", "-DeviceRegistry registry", "-ProviderRegistry providers", "-RetryCoordinator retry", "-Map<ProviderType,CircuitBreaker> breakers"], methods: ["+pollAndDispatch(lane: JobLane) int"] },
  RetryCoordinator: { attrs: ["-IRetryBackoffStrategy strategy", "-IJobQueueRepository queueRepo", "-DeadLetterStore dlq", "-DeviceRegistry registry", "-IClock clock"], methods: ["+handleOutcome(job: DirectDispatchJob, outcome: DeliveryOutcome) void"] },
  CircuitBreaker: { attrs: ["-ProviderType provider", "-CircuitState state", "-int failureCount", "-int failureThreshold", "-Instant openedAt", "-int coolDownSeconds"], methods: ["+allowRequest(now: Instant) bool", "+recordSuccess() void", "+recordFailure(now: Instant) void"] },
  DeadLetterStore: { methods: ["+append(record: DeadLetterRecord) void", "+purgeSubject(appId: AppId, subject: SubjectId) int"] },

  ProviderType: { stereo: "enumeration", attrs: ["FCM", "APNS", "FAKE"] },
  DeliveryOutcomeKind: { stereo: "enumeration", attrs: ["ACCEPTED", "RETRYABLE_ERROR", "RATE_LIMITED", "INVALID_TOKEN", "PERMANENT_ERROR", "AMBIGUOUS_TIMEOUT"] },
  PayloadPriority: { stereo: "enumeration", attrs: ["URGENT", "NORMAL"] },
  ActionButton: { stereo: "valueObject", attrs: ["+String id", "+String label", "+String deepLink"] },
  RichPayload: { stereo: "valueObject", attrs: ["+String title", "+String body", "+String imageUrl", "+String deepLink", "+List<ActionButton> actions", "+Map<String,String> customData"], methods: ["+byteSizeUtf8() int", "+validateLimit(maxBytes: int) bool"] },
  NotificationMessage: { stereo: "valueObject", attrs: ["+UUID messageId", "+AppId appId", "+UUID installationId", "+ProviderType provider", "+String token", "+TokenRevision tokenRevision", "+RichPayload payload", "+PayloadPriority priority", "+int ttlSeconds"] },
  DeliveryOutcome: { stereo: "valueObject", attrs: ["+DeliveryOutcomeKind kind", "+String providerMessageId", "+NormalizedError error", "+Instant observedAt"], methods: ["+isSuccess() bool", "+shouldRetireToken() bool"] },
  NormalizedError: { stereo: "valueObject", attrs: ["+FailureCategory category", "+String safeReasonCode", "+long retryAfterMs"] },
  IPushProviderFactory: { stereo: "interface", methods: ["+supports(type: ProviderType) bool", "+create(type: ProviderType, vault: ISecretsVault) IPushProvider"] },
  ProviderRegistry: { attrs: ["-Map<ProviderType,IPushProvider> providers"], methods: ["+register(provider: IPushProvider) void", "+registerFromFactory(type: ProviderType, factory: IPushProviderFactory, vault: ISecretsVault) void", "+resolve(type: ProviderType) IPushProvider"] },
  IPushProvider: { stereo: "interface", methods: ["+getProviderType() ProviderType", "+send(message: NotificationMessage) DeliveryOutcome", "+maxPayloadBytes() int"] },
  RawProviderResponse: { stereo: "valueObject", attrs: ["+int httpStatus", "+String body", "+String retryAfterHeader", "+bool timedOut"] },
  BasePushAdapter: { stereo: "abstract", attrs: ["#ISecretsVault vault", "#ProviderType providerType"], methods: ["+send(message: NotificationMessage) DeliveryOutcome", "#validatePayload(message: NotificationMessage) void", "#fetchCredentials(appId: AppId)* SecretValue", "#serializeAndDispatch(message: NotificationMessage, creds: SecretValue)* RawProviderResponse", "#normalizeResponse(raw: RawProviderResponse)* DeliveryOutcome"] },
  FakePushProvider: { attrs: ["-Queue<DeliveryOutcome> scriptedOutcomes", "+List<NotificationMessage> recordedMessages"], methods: ["+getProviderType() ProviderType", "+send(message: NotificationMessage) DeliveryOutcome", "+maxPayloadBytes() int"] },
  FcmAdapter: { attrs: ["-OAuthTokenCache oauthCache"], methods: ["+getProviderType() ProviderType", "+maxPayloadBytes() int", "#fetchCredentials(appId: AppId) SecretValue", "#serializeAndDispatch(message: NotificationMessage, creds: SecretValue) RawProviderResponse", "#normalizeResponse(raw: RawProviderResponse) DeliveryOutcome"] },
  ApnsAdapter: { attrs: ["-ApnsJwtSigner jwtSigner"], methods: ["+getProviderType() ProviderType", "+maxPayloadBytes() int", "#fetchCredentials(appId: AppId) SecretValue", "#serializeAndDispatch(message: NotificationMessage, creds: SecretValue) RawProviderResponse", "#normalizeResponse(raw: RawProviderResponse) DeliveryOutcome"] },

  PermissionStatus: { stereo: "enumeration", attrs: ["GRANTED", "DENIED", "NOT_DETERMINED", "PROVISIONAL"] },
  ClientEventType: { stereo: "enumeration", attrs: ["RECEIVED", "OPENED", "ACTION_CLICKED"] },
  AppLifecycleState: { stereo: "enumeration", attrs: ["FOREGROUND", "BACKGROUND", "TERMINATED"] },
  SdkConfig: { stereo: "valueObject", attrs: ["+String registrationKey", "+String apiBaseUrl", "+int maxBufferedEvents", "+long initTimeoutMs"] },
  DeviceSession: { stereo: "valueObject", attrs: ["+String subjectId", "+String clientToken", "+UUID installationId", "+Instant expiresAt"] },
  NotificationPayloadView: { stereo: "valueObject", attrs: ["+UUID messageId", "+String title", "+String body", "+String imageUrl", "+String deepLink", "+List<ActionButton> actions"] },
  PlatformEvent: { stereo: "valueObject", attrs: ["+UUID eventId", "+UUID installationId", "+UUID messageId", "+ClientEventType eventType", "+String actionId", "+AppLifecycleState appState", "+Instant occurredAt"] },
  HostApp: { attrs: ["-PushClientSdk sdk"], methods: ["+onAppStart() void", "+navigateTo(deepLink: String) void"] },
  PushClientSdk: { attrs: ["-SdkConfig config", "-IPermissionHandler permissionHandler", "-ITokenProvider tokenProvider", "-BaseSdkTransport transport", "-IEventReporter eventReporter", "-IDeepLinkValidator deepLinkValidator", "-INotificationCallback callback"], methods: ["+initializeAsync(config: SdkConfig, session: DeviceSession) void", "+requestPermissionAndRegister() PermissionStatus", "+updateSession(session: DeviceSession) void", "+setTopicConsent(topic: String, optedIn: bool) void", "+handleIncomingPush(view: NotificationPayloadView, state: AppLifecycleState) void", "+handleUserAction(view: NotificationPayloadView, actionId: String) void"] },
  INotificationCallback: { stereo: "interface", methods: ["+onNotificationReceived(view: NotificationPayloadView, state: AppLifecycleState) void", "+onNotificationOpened(view: NotificationPayloadView, actionId: String) void", "+onPermissionChanged(status: PermissionStatus) void"] },
  IPermissionHandler: { stereo: "interface", methods: ["+currentStatus() PermissionStatus", "+requestPermission() PermissionStatus"] },
  ITokenProvider: { stereo: "interface", methods: ["+fetchCurrentToken() String", "+onTokenRefreshed(listener: TokenListener) void"] },
  BaseSdkTransport: { stereo: "abstract", attrs: ["#String baseUrl", "#DeviceSession session"], methods: ["+registerToken(token: String, platform: PlatformType) UUID", "+sendConsent(topic: String, optedIn: bool) void", "+postEvent(event: PlatformEvent) void", "#executeHttps(method: String, path: String, body: String)* HttpResult"] },
  IEventReporter: { stereo: "interface", methods: ["+reportEvent(event: PlatformEvent) void", "+flushPending() void"] },
  IDeepLinkValidator: { stereo: "interface", methods: ["+isAllowed(deepLink: String) bool"] },

  CustomerBackend: { stereo: "external", sub: ["Sends authenticated requests", "Queries message status"], minW: 230 },
  FCM: { stereo: "external", sub: ["HTTP v1 / OAuth 2.0"], minW: 195 },
  APNs: { stereo: "external", sub: ["HTTP/2 / JWT Token"], minW: 195 },
};

const views = [
  {
    id: "host",
    title: "Host App",
    subtitle: "Embeds PushClientSdk, supplies the user session, and handles notification open callbacks",
    own: ["HostApp"],
    rows: [
      ["IDeepLinkValidator", "HostApp", "INotificationCallback"],
      ["PushClientSdk", "NotificationPayloadView"],
      ["DeviceSession"],
    ],
    edges: [
      { from: "HostApp", to: "PushClientSdk", kind: "composition", label: "embeds" },
      { from: "HostApp", to: "INotificationCallback", kind: "realization", label: "handles" },
      { from: "HostApp", to: "IDeepLinkValidator", kind: "realization", label: "validates links" },
      { from: "PushClientSdk", to: "INotificationCallback", kind: "dependency", label: "notifies" },
      { from: "PushClientSdk", to: "DeviceSession", kind: "aggregation" },
      { from: "INotificationCallback", to: "NotificationPayloadView", kind: "dependency", label: "delivers" },
    ],
  },
  {
    id: "sdk",
    title: "Client SDK",
    subtitle: "Permission, native token refresh, registration, consent, and event reporting over HTTPS",
    own: ["PermissionStatus", "ClientEventType", "AppLifecycleState", "SdkConfig", "DeviceSession", "NotificationPayloadView", "PlatformEvent", "PushClientSdk", "INotificationCallback", "IPermissionHandler", "ITokenProvider", "BaseSdkTransport", "IEventReporter", "IDeepLinkValidator"],
    rows: [
      ["PermissionStatus", "ClientEventType", "AppLifecycleState"],
      ["SdkConfig", "DeviceSession", "NotificationPayloadView", "PlatformEvent"],
      ["PushClientSdk", "INotificationCallback"],
      ["IPermissionHandler", "ITokenProvider", "BaseSdkTransport", "IEventReporter", "IDeepLinkValidator"],
    ],
    edges: [
      { from: "PushClientSdk", to: "SdkConfig", kind: "composition" },
      { from: "PushClientSdk", to: "DeviceSession", kind: "aggregation" },
      { from: "PushClientSdk", to: "INotificationCallback", kind: "dependency", label: "notifies" },
      { from: "PushClientSdk", to: "IPermissionHandler", kind: "association" },
      { from: "PushClientSdk", to: "ITokenProvider", kind: "association" },
      { from: "PushClientSdk", to: "BaseSdkTransport", kind: "association", label: "I2 HTTPS" },
      { from: "PushClientSdk", to: "IEventReporter", kind: "association" },
      { from: "PushClientSdk", to: "IDeepLinkValidator", kind: "association" },
      { from: "IEventReporter", to: "BaseSdkTransport", kind: "association" },
      { from: "IEventReporter", to: "PlatformEvent", kind: "dependency", label: "sends" },
      { from: "PlatformEvent", to: "ClientEventType", kind: "association" },
      { from: "PlatformEvent", to: "AppLifecycleState", kind: "association" },
      { from: "IPermissionHandler", to: "PermissionStatus", kind: "dependency", label: "returns" },
      { from: "INotificationCallback", to: "NotificationPayloadView", kind: "dependency", label: "delivers" },
    ],
  },
  {
    id: "customer",
    title: "Customer API",
    subtitle: "Customer backend submits a send with an idempotency key and later reads aggregate status",
    own: ["CustomerBackend"],
    rows: [
      ["CustomerBackend"],
      ["ApiGateway"],
      ["IdempotencyKey", "SendNotificationRequest", "AcceptedNotificationDto", "NotificationStatusDto"],
    ],
    edges: [
      { from: "CustomerBackend", to: "ApiGateway", kind: "dependency", label: "I1, I3 / HTTPS" },
      { from: "ApiGateway", to: "SendNotificationRequest", kind: "dependency", label: "accepts" },
      { from: "ApiGateway", to: "AcceptedNotificationDto", kind: "dependency", label: "202" },
      { from: "ApiGateway", to: "NotificationStatusDto", kind: "dependency", label: "returns" },
      { from: "SendNotificationRequest", to: "IdempotencyKey", kind: "composition" },
    ],
  },
  {
    id: "gateway",
    title: "API Gateway",
    subtitle: "Public HTTPS boundary: rate limit, authenticate, then route send, status, registration, consent, and erasure",
    own: ["ApiGateway", "RateLimiter"],
    rows: [
      ["RateLimiter", "ApiGateway", "IAuthService"],
      ["AuthContext", "NotificationOrchestrator", "DeviceRegistry"],
    ],
    edges: [
      { from: "ApiGateway", to: "RateLimiter", kind: "association" },
      { from: "ApiGateway", to: "IAuthService", kind: "association", label: "I4" },
      { from: "ApiGateway", to: "NotificationOrchestrator", kind: "association", label: "I6" },
      { from: "ApiGateway", to: "DeviceRegistry", kind: "association", label: "register / consent" },
      { from: "IAuthService", to: "AuthContext", kind: "dependency", label: "returns" },
    ],
  },
  {
    id: "auth",
    title: "Auth",
    subtitle: "App-scoped customer API key or short-lived client credential, verified into AuthContext",
    own: ["AuthScope", "CredentialStatus", "AppId", "BaseCredential", "IAuthService", "ApiKeyCredential", "ClientTokenCredential", "AuthContext"],
    rows: [
      ["AuthScope", "CredentialStatus", "AppId"],
      ["BaseCredential", "IAuthService"],
      ["ApiKeyCredential", "ClientTokenCredential", "AuthContext"],
    ],
    edges: [
      { from: "ApiKeyCredential", to: "BaseCredential", kind: "inheritance" },
      { from: "ClientTokenCredential", to: "BaseCredential", kind: "inheritance" },
      { from: "BaseCredential", to: "AuthScope", kind: "association" },
      { from: "BaseCredential", to: "CredentialStatus", kind: "association" },
      { from: "BaseCredential", to: "AppId", kind: "association" },
      { from: "IAuthService", to: "BaseCredential", kind: "dependency", label: "verifies" },
      { from: "IAuthService", to: "AuthContext", kind: "dependency", label: "returns" },
    ],
  },
  {
    id: "vault",
    title: "Secrets Vault",
    subtitle: "Per-app encrypted provider credentials and signing material, read only by authorized roles",
    own: ["RolePrincipal", "ISecretsVault", "SecretValue"],
    rows: [
      ["RolePrincipal", "ProviderType"],
      ["ISecretsVault", "AppProvisioningService"],
      ["SecretValue", "AppProvisionRequest", "IAuthService"],
    ],
    edges: [
      { from: "ISecretsVault", to: "SecretValue", kind: "dependency", label: "returns" },
      { from: "ISecretsVault", to: "RolePrincipal", kind: "dependency", label: "enforces" },
      { from: "SecretValue", to: "ProviderType", kind: "association" },
      { from: "AppProvisioningService", to: "ISecretsVault", kind: "association", label: "I12" },
      { from: "AppProvisioningService", to: "IAuthService", kind: "association" },
      { from: "AppProvisioningService", to: "AppProvisionRequest", kind: "dependency", label: "stores credential" },
    ],
  },
  {
    id: "orch",
    title: "Orchestrator",
    subtitle: "Idempotent acceptance, atomic enqueue, scoped status, provisioning, and durable privacy requests",
    own: ["IdempotencyKey", "AppProvisioningService", "UnitOfWork", "NotificationOrchestrator", "IIdempotencyStore", "SendNotificationRequest", "AcceptedNotificationDto", "NotificationStatusDto", "IdempotencyRecord", "AppProvisionRequest"],
    rows: [
      ["UnitOfWork", "NotificationOrchestrator", "IIdempotencyStore"],
      ["AppProvisioningService", "IdempotencyRecord", "IdempotencyKey"],
      ["SendNotificationRequest", "AcceptedNotificationDto", "NotificationStatusDto", "AppProvisionRequest"],
      ["DeviceRegistry", "IPrivacyErasureCoordinator"],
      ["IJobQueueRepository", "IStatusRepository"],
    ],
    edges: [
      { from: "NotificationOrchestrator", to: "UnitOfWork", kind: "association", label: "atomic" },
      { from: "NotificationOrchestrator", to: "IIdempotencyStore", kind: "association", label: "dedup" },
      { from: "NotificationOrchestrator", to: "AppProvisioningService", kind: "association" },
      { from: "IIdempotencyStore", to: "IdempotencyRecord", kind: "dependency", label: "stores" },
      { from: "IdempotencyRecord", to: "IdempotencyKey", kind: "association" },
      { from: "SendNotificationRequest", to: "IdempotencyKey", kind: "composition" },
      { from: "NotificationOrchestrator", to: "SendNotificationRequest", kind: "dependency", label: "accepts" },
      { from: "NotificationOrchestrator", to: "AcceptedNotificationDto", kind: "dependency", label: "returns" },
      { from: "NotificationOrchestrator", to: "NotificationStatusDto", kind: "dependency", label: "status" },
      { from: "AppProvisioningService", to: "AppProvisionRequest", kind: "dependency", label: "consumes" },
      { from: "NotificationOrchestrator", to: "DeviceRegistry", kind: "association", label: "I5" },
      { from: "NotificationOrchestrator", to: "IJobQueueRepository", kind: "association", label: "I9" },
      { from: "NotificationOrchestrator", to: "IStatusRepository", kind: "association", label: "I10" },
      { from: "NotificationOrchestrator", to: "IPrivacyErasureCoordinator", kind: "association", label: "erasure" },
    ],
  },
  {
    id: "registry",
    title: "Device Registry",
    subtitle: "Registration, consent, revision-safe token invalidation, and versioned audience reads",
    own: ["AudienceSelectorKind", "AudiencePage", "AudienceSelector", "UserSelector", "SingleInstallationSelector", "ExplicitListSelector", "TopicSelector", "TagSelector", "IAudienceResolver", "TokenEncryptor", "DeviceRegistry"],
    rows: [
      ["AudienceSelectorKind", "AudienceSelector"],
      ["UserSelector", "SingleInstallationSelector", "ExplicitListSelector", "TopicSelector", "TagSelector"],
      ["TokenEncryptor", "DeviceRegistry", "AudiencePage", "IAudienceResolver"],
      ["IDeviceRepository", "ISecretsVault"],
    ],
    edges: [
      { from: "UserSelector", to: "AudienceSelector", kind: "inheritance" },
      { from: "SingleInstallationSelector", to: "AudienceSelector", kind: "inheritance" },
      { from: "ExplicitListSelector", to: "AudienceSelector", kind: "inheritance" },
      { from: "TopicSelector", to: "AudienceSelector", kind: "inheritance" },
      { from: "TagSelector", to: "AudienceSelector", kind: "inheritance" },
      { from: "AudienceSelector", to: "AudienceSelectorKind", kind: "association" },
      { from: "DeviceRegistry", to: "IAudienceResolver", kind: "realization" },
      { from: "DeviceRegistry", to: "TokenEncryptor", kind: "association" },
      { from: "DeviceRegistry", to: "IDeviceRepository", kind: "association", label: "I7" },
      { from: "IAudienceResolver", to: "AudiencePage", kind: "dependency", label: "returns" },
      { from: "IAudienceResolver", to: "AudienceSelector", kind: "dependency" },
      { from: "TokenEncryptor", to: "ISecretsVault", kind: "association" },
    ],
  },
  {
    id: "records",
    title: "Device Records",
    subtitle: "PostgreSQL installation, encrypted token, token revision, consent, and versioned memberships",
    own: ["PlatformType", "ConsentState", "SubjectId", "TokenRevision", "EncryptedToken", "ConsentRecord", "Installation", "TopicSubscription", "TagAssignment", "IDeviceRepository"],
    rows: [
      ["PlatformType", "ConsentState", "SubjectId", "TokenRevision", "EncryptedToken"],
      ["ConsentRecord", "Installation", "TopicSubscription", "TagAssignment"],
      ["IDeviceRepository"],
    ],
    edges: [
      { from: "Installation", to: "EncryptedToken", kind: "composition" },
      { from: "Installation", to: "TokenRevision", kind: "composition" },
      { from: "Installation", to: "PlatformType", kind: "association" },
      { from: "Installation", to: "SubjectId", kind: "association" },
      { from: "Installation", to: "ConsentRecord", kind: "composition", multFrom: "1", multTo: "0..*" },
      { from: "Installation", to: "TopicSubscription", kind: "composition", multFrom: "1", multTo: "0..*" },
      { from: "Installation", to: "TagAssignment", kind: "composition", multFrom: "1", multTo: "0..*" },
      { from: "ConsentRecord", to: "ConsentState", kind: "association" },
      { from: "IDeviceRepository", to: "Installation", kind: "dependency", label: "persists" },
    ],
  },
  {
    id: "status",
    title: "Status Store",
    subtitle: "Acceptance, campaign progress, per-target outcomes, observed events, and aggregate counters",
    own: ["NotificationStatus", "AggregateCounts", "IStatusRepository"],
    rows: [
      ["NotificationStatus"],
      ["IStatusRepository", "AggregateCounts"],
      ["NotificationStatusDto", "PlatformEvent"],
    ],
    edges: [
      { from: "IStatusRepository", to: "NotificationStatus", kind: "dependency" },
      { from: "IStatusRepository", to: "AggregateCounts", kind: "dependency", label: "returns" },
      { from: "IStatusRepository", to: "PlatformEvent", kind: "dependency", label: "records" },
      { from: "NotificationStatusDto", to: "NotificationStatus", kind: "association" },
      { from: "NotificationStatusDto", to: "AggregateCounts", kind: "composition" },
    ],
  },
  {
    id: "queue",
    title: "Message Queue",
    subtitle: "Durable PostgreSQL jobs with separate lanes, expiring leases, and one dispatch job per installation",
    own: ["JobLane", "JobStatus", "BaseJob", "LeaseToken", "DirectDispatchJob", "CampaignExpansionJob", "ErasureQueueJob", "IJobQueueRepository"],
    rows: [
      ["JobLane", "JobStatus", "LeaseToken"],
      ["BaseJob"],
      ["DirectDispatchJob", "CampaignExpansionJob", "ErasureQueueJob"],
      ["IJobQueueRepository"],
    ],
    edges: [
      { from: "DirectDispatchJob", to: "BaseJob", kind: "inheritance" },
      { from: "CampaignExpansionJob", to: "BaseJob", kind: "inheritance" },
      { from: "ErasureQueueJob", to: "BaseJob", kind: "inheritance" },
      { from: "BaseJob", to: "JobLane", kind: "association" },
      { from: "BaseJob", to: "JobStatus", kind: "association" },
      { from: "BaseJob", to: "LeaseToken", kind: "composition", multFrom: "1", multTo: "0..1" },
      { from: "IJobQueueRepository", to: "BaseJob", kind: "dependency", label: "leases" },
    ],
  },
  {
    id: "workers",
    title: "Workers",
    subtitle: "Claim a delivery job, recheck consent and token eligibility, send, then record the outcome",
    own: ["DispatchWorker"],
    rows: [
      ["DispatchWorker"],
      ["IJobQueueRepository", "DeviceRegistry", "ProviderRegistry"],
      ["IPushProvider", "RetryCoordinator", "CircuitBreaker", "IStatusRepository"],
      ["DirectDispatchJob", "DeliveryOutcome"],
    ],
    edges: [
      { from: "DispatchWorker", to: "IJobQueueRepository", kind: "association", label: "I9" },
      { from: "DispatchWorker", to: "DeviceRegistry", kind: "association", label: "I5 eligibility" },
      { from: "DispatchWorker", to: "ProviderRegistry", kind: "association" },
      { from: "ProviderRegistry", to: "IPushProvider", kind: "aggregation", label: "I11" },
      { from: "DispatchWorker", to: "RetryCoordinator", kind: "association", label: "I8" },
      { from: "DispatchWorker", to: "CircuitBreaker", kind: "composition", multFrom: "1", multTo: "1..*" },
      { from: "DispatchWorker", to: "IStatusRepository", kind: "association", label: "I10" },
      { from: "IJobQueueRepository", to: "DirectDispatchJob", kind: "dependency", label: "claims" },
      { from: "IPushProvider", to: "DeliveryOutcome", kind: "dependency", label: "returns" },
    ],
  },
  {
    id: "campaign",
    title: "Campaign Expansion",
    subtitle: "Resolve an app-scoped audience in bounded ranges and atomically write dispatch jobs with a checkpoint",
    own: ["ExpansionCheckpoint", "CampaignExpansionWorker"],
    rows: [
      ["CampaignExpansionWorker", "CampaignExpansionJob", "ExpansionCheckpoint"],
      ["IAudienceResolver", "AudienceSelector", "AudiencePage"],
      ["IJobQueueRepository", "IStatusRepository"],
    ],
    edges: [
      { from: "CampaignExpansionWorker", to: "CampaignExpansionJob", kind: "dependency", label: "expands" },
      { from: "CampaignExpansionJob", to: "ExpansionCheckpoint", kind: "composition" },
      { from: "CampaignExpansionJob", to: "AudienceSelector", kind: "association" },
      { from: "CampaignExpansionWorker", to: "IAudienceResolver", kind: "association", label: "I5" },
      { from: "IAudienceResolver", to: "AudiencePage", kind: "dependency", label: "returns" },
      { from: "CampaignExpansionWorker", to: "IJobQueueRepository", kind: "association", label: "I9 checkpoint" },
      { from: "CampaignExpansionWorker", to: "IStatusRepository", kind: "association", label: "I10 progress" },
    ],
  },
  {
    id: "privacy",
    title: "Privacy Workflow",
    subtitle: "Authorized erasure blocks new work, purges subject-linked copies, and waits for backup expiry",
    own: ["ErasureStatus", "IPrivacyErasureCoordinator", "PrivacyWorkflow", "ErasureJob"],
    rows: [
      ["ErasureStatus", "SubjectId"],
      ["IPrivacyErasureCoordinator", "PrivacyWorkflow", "ErasureJob"],
      ["IDeviceRepository", "DeadLetterStore"],
      ["IJobQueueRepository", "IStatusRepository"],
    ],
    edges: [
      { from: "PrivacyWorkflow", to: "IPrivacyErasureCoordinator", kind: "realization" },
      { from: "PrivacyWorkflow", to: "ErasureJob", kind: "dependency", label: "drives" },
      { from: "ErasureJob", to: "ErasureStatus", kind: "association" },
      { from: "ErasureJob", to: "SubjectId", kind: "association" },
      { from: "PrivacyWorkflow", to: "IDeviceRepository", kind: "association", label: "I5" },
      { from: "PrivacyWorkflow", to: "IJobQueueRepository", kind: "association", label: "I9 cancel" },
      { from: "PrivacyWorkflow", to: "IStatusRepository", kind: "association", label: "I10" },
      { from: "PrivacyWorkflow", to: "DeadLetterStore", kind: "association", label: "purge" },
    ],
  },
  {
    id: "retry",
    title: "Retry / DLQ",
    subtitle: "Backoff, circuit breaker, token invalidation, and durable dead-letter of terminal failures",
    own: ["CircuitState", "FailureCategory", "IRetryBackoffStrategy", "ExponentialJitterBackoff", "ProviderRetryAfterBackoff", "IClock", "CircuitBreaker", "DeadLetterStore", "DeadLetterRecord", "RetryCoordinator"],
    rows: [
      ["CircuitState", "FailureCategory", "IClock"],
      ["IRetryBackoffStrategy", "ExponentialJitterBackoff", "ProviderRetryAfterBackoff"],
      ["RetryCoordinator", "CircuitBreaker", "DeadLetterStore", "DeadLetterRecord"],
      ["DeliveryOutcome", "DeviceRegistry", "IJobQueueRepository"],
    ],
    edges: [
      { from: "ExponentialJitterBackoff", to: "IRetryBackoffStrategy", kind: "realization" },
      { from: "ProviderRetryAfterBackoff", to: "IRetryBackoffStrategy", kind: "realization" },
      { from: "ProviderRetryAfterBackoff", to: "IRetryBackoffStrategy", kind: "aggregation", label: "fallback" },
      { from: "RetryCoordinator", to: "IRetryBackoffStrategy", kind: "association" },
      { from: "RetryCoordinator", to: "IClock", kind: "association" },
      { from: "RetryCoordinator", to: "DeadLetterStore", kind: "association", label: "DLQ" },
      { from: "DeadLetterStore", to: "DeadLetterRecord", kind: "composition", multFrom: "1", multTo: "0..*" },
      { from: "RetryCoordinator", to: "DeliveryOutcome", kind: "dependency", label: "handles" },
      { from: "RetryCoordinator", to: "DeviceRegistry", kind: "association", label: "retire token" },
      { from: "RetryCoordinator", to: "IJobQueueRepository", kind: "association", label: "I9" },
      { from: "CircuitBreaker", to: "CircuitState", kind: "association" },
      { from: "DeliveryOutcome", to: "FailureCategory", kind: "dependency" },
    ],
  },
  {
    id: "contract",
    title: "IPushProvider",
    subtitle: "Normalized send contract, provider registry, template-method adapter, and rich payload",
    own: ["ProviderType", "DeliveryOutcomeKind", "PayloadPriority", "ActionButton", "RichPayload", "NotificationMessage", "DeliveryOutcome", "NormalizedError", "IPushProviderFactory", "ProviderRegistry", "IPushProvider", "RawProviderResponse", "BasePushAdapter", "FakePushProvider"],
    rows: [
      ["ProviderType", "DeliveryOutcomeKind", "PayloadPriority"],
      ["ActionButton", "RichPayload", "NotificationMessage", "DeliveryOutcome", "NormalizedError"],
      ["IPushProviderFactory", "ProviderRegistry", "IPushProvider"],
      ["RawProviderResponse", "BasePushAdapter", "FakePushProvider"],
    ],
    edges: [
      { from: "RichPayload", to: "ActionButton", kind: "composition", multFrom: "1", multTo: "0..*" },
      { from: "NotificationMessage", to: "RichPayload", kind: "composition" },
      { from: "NotificationMessage", to: "ProviderType", kind: "association" },
      { from: "NotificationMessage", to: "PayloadPriority", kind: "association" },
      { from: "DeliveryOutcome", to: "DeliveryOutcomeKind", kind: "association" },
      { from: "DeliveryOutcome", to: "NormalizedError", kind: "composition", multFrom: "1", multTo: "0..1" },
      { from: "ProviderRegistry", to: "IPushProviderFactory", kind: "dependency", label: "creates via" },
      { from: "ProviderRegistry", to: "IPushProvider", kind: "aggregation", multFrom: "1", multTo: "1..*", label: "manages" },
      { from: "IPushProvider", to: "NotificationMessage", kind: "dependency", label: "accepts" },
      { from: "IPushProvider", to: "DeliveryOutcome", kind: "dependency", label: "returns" },
      { from: "BasePushAdapter", to: "IPushProvider", kind: "realization" },
      { from: "FakePushProvider", to: "IPushProvider", kind: "realization" },
      { from: "BasePushAdapter", to: "RawProviderResponse", kind: "dependency", label: "normalizes" },
    ],
  },
  {
    id: "android",
    title: "FCM Adapter",
    subtitle: "Android adapter: OAuth 2.0 to FCM HTTP v1, payload conversion, and outcome mapping",
    own: ["FcmAdapter"],
    rows: [
      ["FcmAdapter"],
      ["BasePushAdapter", "IPushProvider"],
      ["ISecretsVault", "NotificationMessage", "RawProviderResponse", "DeliveryOutcome"],
      ["FCM"],
    ],
    edges: [
      { from: "FcmAdapter", to: "BasePushAdapter", kind: "inheritance" },
      { from: "BasePushAdapter", to: "IPushProvider", kind: "realization" },
      { from: "BasePushAdapter", to: "ISecretsVault", kind: "association", label: "I12" },
      { from: "IPushProvider", to: "NotificationMessage", kind: "dependency", label: "accepts" },
      { from: "IPushProvider", to: "DeliveryOutcome", kind: "dependency", label: "returns" },
      { from: "BasePushAdapter", to: "RawProviderResponse", kind: "dependency", label: "normalizes" },
      { from: "FcmAdapter", to: "FCM", kind: "dependency", label: "I13 / HTTP v1" },
    ],
  },
  {
    id: "ios",
    title: "APNs Adapter",
    subtitle: "iOS adapter: HTTP/2 with an APNs JWT, payload conversion, and response-reason mapping",
    own: ["ApnsAdapter"],
    rows: [
      ["ApnsAdapter"],
      ["BasePushAdapter", "IPushProvider"],
      ["ISecretsVault", "NotificationMessage", "RawProviderResponse", "DeliveryOutcome"],
      ["APNs"],
    ],
    edges: [
      { from: "ApnsAdapter", to: "BasePushAdapter", kind: "inheritance" },
      { from: "BasePushAdapter", to: "IPushProvider", kind: "realization" },
      { from: "BasePushAdapter", to: "ISecretsVault", kind: "association", label: "I12" },
      { from: "IPushProvider", to: "NotificationMessage", kind: "dependency", label: "accepts" },
      { from: "IPushProvider", to: "DeliveryOutcome", kind: "dependency", label: "returns" },
      { from: "BasePushAdapter", to: "RawProviderResponse", kind: "dependency", label: "normalizes" },
      { from: "ApnsAdapter", to: "APNs", kind: "dependency", label: "I14 / HTTP/2" },
    ],
  },
  {
    id: "fcm",
    title: "FCM",
    subtitle: "External Android provider. The FCM adapter calls it over HTTP v1 with OAuth 2.0",
    own: ["FCM"],
    rows: [
      ["FcmAdapter", "RawProviderResponse", "DeliveryOutcome"],
      ["FCM"],
    ],
    edges: [
      { from: "FcmAdapter", to: "FCM", kind: "dependency", label: "I13 / HTTP v1" },
      { from: "FcmAdapter", to: "RawProviderResponse", kind: "dependency", label: "receives" },
      { from: "FcmAdapter", to: "DeliveryOutcome", kind: "dependency", label: "maps" },
    ],
  },
  {
    id: "apns",
    title: "APNs",
    subtitle: "External iOS provider. The APNs adapter calls it over HTTP/2 with a provider token",
    own: ["ApnsAdapter"],
    rows: [
      ["ApnsAdapter", "RawProviderResponse", "DeliveryOutcome"],
      ["APNs"],
    ],
    edges: [
      { from: "ApnsAdapter", to: "APNs", kind: "dependency", label: "I14 / HTTP/2" },
      { from: "ApnsAdapter", to: "RawProviderResponse", kind: "dependency", label: "receives" },
      { from: "ApnsAdapter", to: "DeliveryOutcome", kind: "dependency", label: "maps" },
    ],
  },
];

function midX(b, t = 0.5) {
  return b.x + b.w * t;
}

function overlapsX(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x;
}

function sameRow(a, b) {
  return Math.abs(a.y - b.y) < 4 || (a.y < b.y + b.h && a.y + a.h > b.y);
}

function neighbors(a, b, placed) {
  if (!sameRow(a, b)) return false;
  const left = a.x < b.x ? a : b;
  const right = a.x < b.x ? b : a;
  return ![...placed.values()].some((box) => box !== a && box !== b && sameRow(box, a) && box.x > left.x + left.w - 1 && box.x + box.w < right.x + 1);
}

function annotate(rows, placed) {
  rows.forEach((row, ri) => {
    row.items.forEach((item, ci) => {
      const box = placed.get(item.name);
      box.row = ri;
      box.col = ci;
    });
  });
}

function autoRoute(edge, placed, canvasW) {
  const from = placed.get(edge.from);
  const to = placed.get(edge.to);
  if (edge.fromSide && edge.toSide) return edge;

  if (from.row === to.row && neighbors(from, to, placed)) {
    if (from.x < to.x) return { ...edge, fromSide: "right", toSide: "left" };
    return { ...edge, fromSide: "left", toSide: "right" };
  }

  if (from.row === to.row) {
    const rowBottom = Math.max(
      ...[...placed.values()].filter((box) => box.row === from.row).map((box) => box.y + box.h)
    );
    const rail = rowBottom + 22;
    return {
      ...edge,
      fromSide: "bottom",
      toSide: "bottom",
      via: [[midX(from), rail], [midX(to), rail]],
    };
  }

  const fromBelow = from.row > to.row;
  const fromSide = fromBelow ? "top" : "bottom";
  const toSide = fromBelow ? "bottom" : "top";
  const exitY = fromBelow ? from.y - 22 : from.y + from.h + 22;
  const enterY = fromBelow ? to.y + to.h + 22 : to.y - 22;

  if (Math.abs(from.row - to.row) === 1) {
    const gap = (exitY + enterY) / 2;
    return {
      ...edge,
      fromSide,
      toSide,
      via: [[midX(from), gap], [midX(to), gap]],
    };
  }

  const rail = midX(from) < canvasW / 2 ? 36 : canvasW - 36;
  return {
    ...edge,
    fromSide,
    toSide,
    via: [[midX(from), exitY], [rail, exitY], [rail, enterY], [midX(to), enterY]],
  };
}

function specFor(name) {
  const base = catalog[name];
  if (!base) throw new Error(`Unknown class ${name}`);
  return { name, ...base };
}

const expected = [
  "host", "sdk", "customer", "gateway", "orch", "registry", "auth", "vault",
  "queue", "records", "status", "workers", "campaign", "privacy", "retry",
  "android", "contract", "ios", "fcm", "apns",
];

const seenIds = views.map((view) => view.id);
if ([...seenIds].sort().join() !== [...expected].sort().join()) {
  throw new Error(`View ids do not match official components: ${seenIds.join(",")}`);
}

const used = new Set();
for (const view of views) {
  const names = view.rows.flat();
  for (const name of names) {
    if (!catalog[name]) throw new Error(`${view.id} references missing class ${name}`);
    used.add(name);
  }
  for (const name of view.own) {
    if (!names.includes(name)) throw new Error(`${view.id} owns ${name} but does not show it`);
  }
  for (const edge of view.edges) {
    if (!names.includes(edge.from) || !names.includes(edge.to)) {
      throw new Error(`${view.id} edge ${edge.from} -> ${edge.to} leaves the view`);
    }
  }

  const rows = view.rows.map((namesInRow) => ({
    items: namesInRow.map((name) => specFor(name)),
    vAlign: "center",
    gap: 36,
  }));
  const layout = { minWidth: 980, colGap: 36, rowGap: 86, startY: 88, padX: 88 };
  const preview = layoutRows(rows, layout);
  annotate(rows, preview.placed);
  const edges = view.edges.map((edge) => autoRoute(edge, preview.placed, preview.canvasW));
  const { svg, placed } = buildSvg({
    title: `${view.title} | class view`,
    subtitle: view.subtitle,
    layout,
    legendGap: 52,
    rows,
    edges,
  });
  const outPath = join(here, "views", `${view.id}.svg`);
  writeFileSync(outPath, svg, "utf8");
  console.log(`Wrote ${outPath} (${placed.size} nodes)`);
}

const missing = Object.keys(catalog).filter((name) => !used.has(name));
if (missing.length) {
  throw new Error(`Phase 2 classes missing from every view: ${missing.join(", ")}`);
}
