export type Side = "left" | "right" | "top" | "bottom";

export type RelKind = "association" | "dependency" | "realization" | "composition";

export type NodeKind = "component" | "interface" | "external";

export type DiagramNode = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  stereo: string;
  kind: NodeKind;
};

export type EdgeSpec = {
  id: string;
  from: string;
  to: string;
  kind: RelKind;
  label: string;
  fromSide: Side;
  toSide: Side;
  fromT?: number;
  toT?: number;
  via?: [number, number][];
  labelAt: [number, number];
  fromMarker?: "diamond";
  multiplicity?: { from: string; to: string; fromAt: [number, number]; toAt: [number, number] };
};

export const diagramNodes: DiagramNode[] = [
  { id: "host", x: 32, y: 108, w: 168, h: 72, title: "Host App", stereo: "component", kind: "component" },
  { id: "sdk", x: 248, y: 108, w: 168, h: 72, title: "Client SDK", stereo: "component", kind: "component" },
  { id: "cust", x: 32, y: 268, w: 168, h: 72, title: "Customer API", stereo: "component", kind: "component" },
  { id: "gw", x: 480, y: 80, w: 188, h: 72, title: "API Gateway", stereo: "component", kind: "component" },
  { id: "auth", x: 716, y: 80, w: 168, h: 72, title: "Auth", stereo: "component", kind: "component" },
  { id: "vault", x: 932, y: 80, w: 180, h: 72, title: "Secrets Vault", stereo: "component", kind: "component" },
  { id: "reg", x: 480, y: 224, w: 188, h: 72, title: "Device Registry", stereo: "component", kind: "component" },
  { id: "orch", x: 716, y: 224, w: 188, h: 72, title: "Orchestrator", stereo: "component", kind: "component" },
  { id: "status", x: 944, y: 224, w: 168, h: 72, title: "Status Store", stereo: "component", kind: "component" },
  { id: "queue", x: 628, y: 368, w: 280, h: 72, title: "Message Queue", stereo: "component", kind: "component" },
  { id: "campaign", x: 976, y: 337, w: 168, h: 66, title: "Campaign Expansion", stereo: "component", kind: "component" },
  { id: "privacy", x: 976, y: 430, w: 168, h: 66, title: "Privacy Workflow", stereo: "component", kind: "component" },
  { id: "workers", x: 508, y: 512, w: 208, h: 72, title: "Workers", stereo: "component", kind: "component" },
  { id: "retry", x: 772, y: 512, w: 188, h: 72, title: "Retry / DLQ", stereo: "component", kind: "component" },
  { id: "port", x: 628, y: 656, w: 280, h: 64, title: "IPushProvider", stereo: "interface", kind: "interface" },
  { id: "fcmAd", x: 508, y: 784, w: 200, h: 72, title: "FCM Adapter", stereo: "component", kind: "component" },
  { id: "apnsAd", x: 772, y: 784, w: 200, h: 72, title: "APNs Adapter", stereo: "component", kind: "component" },
  { id: "fcm", x: 1260, y: 784, w: 140, h: 72, title: "FCM", stereo: "external", kind: "external" },
  { id: "apns", x: 1260, y: 884, w: 140, h: 72, title: "APNs", stereo: "external", kind: "external" },
];

export const platform = { x: 456, y: 36, w: 760, h: 900 };

export const edgeSpecs: EdgeSpec[] = [
  {
    id: "e-comp",
    from: "host",
    to: "sdk",
    kind: "composition",
    label: "embeds",
    fromSide: "right",
    toSide: "left",
    labelAt: [224, 98],
    fromMarker: "diamond",
  },
  {
    id: "e-sdk-gw",
    from: "sdk",
    to: "gw",
    kind: "dependency",
    label: "HTTPS",
    fromSide: "right",
    toSide: "left",
    labelAt: [448, 98],
  },
  {
    id: "e-cust-gw",
    from: "cust",
    to: "gw",
    kind: "dependency",
    label: "send",
    fromSide: "right",
    toSide: "left",
    fromT: 0.5,
    toT: 0.55,
    via: [
      [432, 304],
      [432, 120],
    ],
    labelAt: [360, 292],
  },
  {
    id: "e-gw-auth",
    from: "gw",
    to: "auth",
    kind: "dependency",
    label: "uses",
    fromSide: "right",
    toSide: "left",
    labelAt: [692, 70],
  },
  {
    id: "e-auth-vault",
    from: "auth",
    to: "vault",
    kind: "dependency",
    label: "secrets",
    fromSide: "right",
    toSide: "left",
    labelAt: [908, 70],
  },
  {
    id: "e-gw-reg",
    from: "gw",
    to: "reg",
    kind: "dependency",
    label: "token",
    fromSide: "bottom",
    toSide: "top",
    fromT: 0.35,
    toT: 0.35,
    labelAt: [590, 196],
  },
  {
    id: "e-gw-orch",
    from: "gw",
    to: "orch",
    kind: "dependency",
    label: "accept",
    fromSide: "bottom",
    toSide: "top",
    fromT: 0.82,
    toT: 0.45,
    via: [
      [634, 176],
      [801, 176],
    ],
    labelAt: [718, 166],
  },
  {
    id: "e-orch-reg",
    from: "orch",
    to: "reg",
    kind: "dependency",
    label: "resolve",
    fromSide: "left",
    toSide: "right",
    labelAt: [692, 250],
  },
  {
    id: "e-orch-status",
    from: "orch",
    to: "status",
    kind: "dependency",
    label: "create",
    fromSide: "right",
    toSide: "left",
    labelAt: [924, 250],
  },
  {
    id: "e-orch-queue",
    from: "orch",
    to: "queue",
    kind: "dependency",
    label: "enqueue",
    fromSide: "bottom",
    toSide: "top",
    fromT: 0.5,
    toT: 0.5,
    via: [
      [810, 332],
      [768, 332],
    ],
    labelAt: [848, 324],
  },
  {
    id: "e-queue-campaign",
    from: "queue",
    to: "campaign",
    kind: "association",
    label: "expand",
    fromSide: "right",
    toSide: "left",
    fromT: 0.12,
    labelAt: [942, 360],
  },
  {
    id: "e-queue-privacy",
    from: "queue",
    to: "privacy",
    kind: "association",
    label: "erase",
    fromSide: "right",
    toSide: "left",
    fromT: 0.8,
    via: [[939, 426], [939, 463]],
    labelAt: [958, 422],
  },
  {
    id: "e-queue-workers",
    from: "queue",
    to: "workers",
    kind: "association",
    label: "consume",
    fromSide: "bottom",
    toSide: "top",
    fromT: 0.22,
    toT: 0.5,
    via: [
      [690, 476],
      [612, 476],
    ],
    labelAt: [640, 466],
    multiplicity: { from: "1", to: "1..*", fromAt: [704, 458], toAt: [634, 503] },
  },
  {
    id: "e-workers-retry",
    from: "workers",
    to: "retry",
    kind: "dependency",
    label: "handoff",
    fromSide: "right",
    toSide: "left",
    labelAt: [744, 502],
  },
  {
    id: "e-retry-reg",
    from: "retry",
    to: "reg",
    kind: "dependency",
    label: "invalidate",
    fromSide: "right",
    toSide: "top",
    fromT: 0.5,
    toT: 0.5,
    via: [
      [1148, 548],
      [1148, 204],
      [574, 204],
    ],
    labelAt: [840, 196],
  },
  {
    id: "e-workers-status",
    from: "workers",
    to: "status",
    kind: "dependency",
    label: "update",
    fromSide: "bottom",
    toSide: "right",
    fromT: 0.18,
    toT: 0.5,
    via: [
      [545, 600],
      [1172, 600],
      [1172, 260],
    ],
    labelAt: [1060, 592],
  },
  {
    id: "e-retry-queue",
    from: "retry",
    to: "queue",
    kind: "dependency",
    label: "requeue",
    fromSide: "top",
    toSide: "bottom",
    fromT: 0.5,
    toT: 0.85,
    labelAt: [900, 480],
  },
  {
    id: "e-use-port",
    from: "workers",
    to: "port",
    kind: "dependency",
    label: "«use»",
    fromSide: "bottom",
    toSide: "top",
    fromT: 0.85,
    toT: 0.2,
    labelAt: [720, 624],
  },
  {
    id: "e-real-fcm",
    from: "fcmAd",
    to: "port",
    kind: "realization",
    label: "realize",
    fromSide: "top",
    toSide: "bottom",
    fromT: 0.5,
    toT: 0.28,
    via: [
      [608, 752],
      [706, 752],
    ],
    labelAt: [580, 744],
  },
  {
    id: "e-real-apns",
    from: "apnsAd",
    to: "port",
    kind: "realization",
    label: "realize",
    fromSide: "top",
    toSide: "bottom",
    fromT: 0.5,
    toT: 0.72,
    via: [
      [872, 752],
      [830, 752],
    ],
    labelAt: [910, 744],
  },
  {
    id: "e-fcm",
    from: "fcmAd",
    to: "fcm",
    kind: "dependency",
    label: "HTTP v1",
    fromSide: "bottom",
    toSide: "left",
    fromT: 0.7,
    toT: 0.5,
    via: [
      [648, 872],
      [1236, 872],
      [1236, 820],
    ],
    labelAt: [980, 862],
  },
  {
    id: "e-apns",
    from: "apnsAd",
    to: "apns",
    kind: "dependency",
    label: "token API",
    fromSide: "bottom",
    toSide: "left",
    fromT: 0.7,
    toT: 0.5,
    via: [
      [912, 932],
      [1236, 932],
      [1236, 920],
    ],
    labelAt: [1080, 922],
  },
  {
    id: "e-fcm-vault",
    from: "fcmAd",
    to: "vault",
    kind: "dependency",
    label: "credentials",
    fromSide: "bottom",
    toSide: "right",
    fromT: 0.3,
    toT: 0.5,
    via: [
      [568, 904],
      [1204, 904],
      [1204, 116],
    ],
    labelAt: [760, 896],
  },
  {
    id: "e-apns-vault",
    from: "apnsAd",
    to: "vault",
    kind: "dependency",
    label: "credentials",
    fromSide: "right",
    toSide: "right",
    fromT: 0.22,
    toT: 0.667,
    via: [
      [1192, 800],
      [1192, 128],
    ],
    labelAt: [1090, 792],
  },
];

export const legend = [
  { kind: "composition" as const, title: "Composition", sample: "filled diamond" },
  { kind: "association" as const, title: "Association", sample: "solid line, no arrow" },
  { kind: "dependency" as const, title: "Dependency", sample: "dashed open arrow" },
  { kind: "realization" as const, title: "Realization", sample: "dashed hollow triangle" },
];
