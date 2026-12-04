import { diagramNodes, edgeSpecs } from "./model";

const mermaidId: Record<string, string> = {
  host: "HostApp",
  sdk: "ClientSDK",
  cust: "CustomerAPI",
  gw: "ApiGateway",
  auth: "Auth",
  vault: "SecretsVault",
  reg: "DeviceRegistry",
  orch: "Orchestrator",
  status: "StatusStore",
  queue: "MessageQueue",
  workers: "Workers",
  campaign: "CampaignExpansion",
  privacy: "PrivacyWorkflow",
  retry: "RetryDLQ",
  port: "IPushProvider",
  fcmAd: "FcmAdapter",
  apnsAd: "ApnsAdapter",
  fcm: "FCM",
  apns: "APNs",
};

const platformIds = new Set([
  "gw",
  "auth",
  "vault",
  "reg",
  "orch",
  "status",
  "queue",
  "workers",
  "campaign",
  "privacy",
  "retry",
  "port",
  "fcmAd",
  "apnsAd",
]);

function classBlock(id: string) {
  const node = diagramNodes.find((item) => item.id === id);
  if (!node) {
    return "";
  }
  const name = mermaidId[id];
  const title = node.title === name ? name : `${name}["${node.title}"]`;
  return `  class ${title} {
    <<${node.stereo}>>
  }`;
}

function relation(edge: (typeof edgeSpecs)[number]) {
  const from = mermaidId[edge.from];
  const to = mermaidId[edge.to];
  switch (edge.kind) {
    case "composition":
      return `  ${from} *-- ${to} : ${edge.label}`;
    case "association":
      if (edge.multiplicity) {
        return `  ${from} "${edge.multiplicity.from}" -- "${edge.multiplicity.to}" ${to} : ${edge.label}`;
      }
      return `  ${from} -- ${to} : ${edge.label}`;
    case "dependency":
      return `  ${from} ..> ${to} : ${edge.label}`;
    case "realization":
      return `  ${from} ..|> ${to} : ${edge.label}`;
    default:
      return "";
  }
}

export const architectureMermaid = `---
config:
  class:
    hideEmptyMembersBox: true
---
classDiagram
  direction LR

${diagramNodes
  .filter((node) => !platformIds.has(node.id))
  .map((node) => classBlock(node.id))
  .join("\n")}

  namespace NotificationPlatform {
${diagramNodes
  .filter((node) => platformIds.has(node.id))
  .map((node) => classBlock(node.id).replace(/^  /gm, "    "))
  .join("\n")}
  }

${edgeSpecs.map(relation).join("\n")}
`;
