import pkgSvg from "../../../docs/phase-2/diagrams/00-package-overview.svg?url";
import pkgMmd from "../../../docs/phase-2/diagrams/00-package-overview.mmd?raw";
import apiSvg from "../../../docs/phase-2/diagrams/01-api-auth-orchestration.svg?url";
import apiMmd from "../../../docs/phase-2/diagrams/01-api-auth-orchestration.mmd?raw";
import regSvg from "../../../docs/phase-2/diagrams/02-device-registry-privacy.svg?url";
import regMmd from "../../../docs/phase-2/diagrams/02-device-registry-privacy.mmd?raw";
import queueSvg from "../../../docs/phase-2/diagrams/03-queue-expansion-retry.svg?url";
import queueMmd from "../../../docs/phase-2/diagrams/03-queue-expansion-retry.mmd?raw";
import provSvg from "../../../docs/phase-2/diagrams/04-providers-payload.svg?url";
import provMmd from "../../../docs/phase-2/diagrams/04-providers-payload.mmd?raw";
import sdkSvg from "../../../docs/phase-2/diagrams/05-client-sdk.svg?url";
import sdkMmd from "../../../docs/phase-2/diagrams/05-client-sdk.mmd?raw";

export type ClassDiagramId = "overview" | "api" | "registry" | "queue" | "providers" | "sdk";

export type ClassDiagramAsset = {
  id: ClassDiagramId;
  shortLabel: string;
  title: string;
  contracts: string;
  summary: string;
  svgUrl: string;
  mermaid: string;
};

export const classDiagramAssets: readonly ClassDiagramAsset[] = [
  {
    id: "overview",
    shortLabel: "00 Overview",
    title: "Package Overview",
    contracts: "I1-I14",
    summary: "Logical package boundaries aligned with Phase 1 modular monolith roles and mobile SDK.",
    svgUrl: pkgSvg,
    mermaid: pkgMmd,
  },
  {
    id: "api",
    shortLabel: "01 API & Auth",
    title: "API, Auth, Vault & Orchestration",
    contracts: "I1-I4, I6, I12",
    summary: "Public HTTPS entry point, scoped credential hierarchy, idempotency, and atomic UnitOfWork.",
    svgUrl: apiSvg,
    mermaid: apiMmd,
  },
  {
    id: "registry",
    shortLabel: "02 Registry",
    title: "Device Registry, Audience & Privacy",
    contracts: "I5, I7, I10",
    summary: "Encrypted tokens, revision-safe invalidation, audience selectors, and 24-hour erasure workflow.",
    svgUrl: regSvg,
    mermaid: regMmd,
  },
  {
    id: "queue",
    shortLabel: "03 Queue & Retry",
    title: "Message Queue, Expansion & Retry / DLQ",
    contracts: "I8, I9, I10",
    summary: "Durable PostgreSQL job leases, resumable campaign checkpoints, backoff strategies, and circuit breaker.",
    svgUrl: queueSvg,
    mermaid: queueMmd,
  },
  {
    id: "providers",
    shortLabel: "04 Providers",
    title: "Push Providers & Rich Notification Payload",
    contracts: "I11, I13, I14",
    summary: "Adapter, Template Method, and Registry/Factory design keeping FakePushProvider independent of the vault.",
    svgUrl: provSvg,
    mermaid: provMmd,
  },
  {
    id: "sdk",
    shortLabel: "05 Client SDK",
    title: "Client SDK Contract (Kotlin / Swift)",
    contracts: "I2, ADR-006",
    summary: "Thin mobile facade, host callbacks, deep-link validator, and deduplicated event reporting.",
    svgUrl: sdkSvg,
    mermaid: sdkMmd,
  },
];
