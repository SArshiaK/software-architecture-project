export type ClassView = {
  id: string;
  title: string;
  file: string;
};

export type ComponentClasses = {
  summary: string;
  views: ClassView[];
};

const views = {
  packages: { id: "packages", title: "Packages", file: "01-packages.svg" },
  registryDomain: { id: "registry-domain", title: "Registry domain", file: "02-registry-domain.svg" },
  deliveryDomain: { id: "delivery-domain", title: "Delivery domain", file: "03-delivery-domain.svg" },
  sdk: { id: "sdk", title: "Client SDK", file: "04-sdk.svg" },
  identity: { id: "identity", title: "Gateway and identity", file: "05-identity.svg" },
  acceptance: { id: "acceptance", title: "Acceptance", file: "06-acceptance.svg" },
  registryStatus: { id: "registry-status", title: "Registry and status", file: "07-registry-status.svg" },
  dispatch: { id: "dispatch", title: "Dispatch and retry", file: "08-dispatch.svg" },
  providers: { id: "providers", title: "Provider adapters", file: "09-providers.svg" },
  campaign: { id: "campaign", title: "Campaign expansion", file: "10-campaign.svg" },
  privacy: { id: "privacy", title: "Privacy workflow", file: "11-privacy.svg" },
  persistence: { id: "persistence", title: "Persistence", file: "12-persistence.svg" },
  collaboration: { id: "collaboration", title: "Core collaboration", file: "13-core-collaboration.svg" },
} as const satisfies Record<string, ClassView>;

export const systemViews: ClassView[] = [views.collaboration, views.packages];

export const componentClasses: Record<string, ComponentClasses> = {
  host: {
    summary: "The host embeds the SDK and receives the open callback.",
    views: [views.sdk],
  },
  sdk: {
    summary: "Permission, token refresh, registration, and event reporting.",
    views: [views.sdk],
  },
  customer: {
    summary: "The customer backend submits a send and later reads status.",
    views: [views.acceptance],
  },
  gateway: {
    summary: "The gateway rate-limits the request, then authenticates it.",
    views: [views.identity],
  },
  auth: {
    summary: "Auth turns a customer key or client session into an app-scoped context.",
    views: [views.identity],
  },
  vault: {
    summary: "Provider credentials stay in the vault and are read only by the server.",
    views: [views.identity],
  },
  registry: {
    summary: "Installations, tokens, and consent decide who may receive a notification.",
    views: [views.registryStatus],
  },
  records: {
    summary: "Each app owns subjects, installations, tokens, consent, and topics.",
    views: [views.registryDomain],
  },
  orch: {
    summary: "Acceptance stores the notification and the first job in one transaction.",
    views: [views.acceptance],
  },
  status: {
    summary: "The status store records outcomes and observed client events.",
    views: [views.registryStatus],
  },
  queue: {
    summary: "Dispatch, expansion, and erasure jobs share one leased queue.",
    views: [views.persistence],
  },
  workers: {
    summary: "A worker claims a job, rechecks eligibility, and sends through a provider.",
    views: [views.dispatch],
  },
  retry: {
    summary: "The failure policy decides retry, token invalidation, or dead-letter.",
    views: [views.dispatch],
  },
  campaign: {
    summary: "Campaigns expand in ranges and write unique dispatch jobs.",
    views: [views.campaign],
  },
  privacy: {
    summary: "Consent changes and erasure remove subject-linked copies.",
    views: [views.privacy],
  },
  contract: {
    summary: "IPushProvider is the send contract realized by each adapter.",
    views: [views.providers],
  },
  android: {
    summary: "The FCM adapter implements IPushProvider for Android.",
    views: [views.providers],
  },
  ios: {
    summary: "The APNs adapter implements IPushProvider for iOS.",
    views: [views.providers],
  },
  fcm: {
    summary: "FCM is the external Android provider behind the adapter.",
    views: [views.providers],
  },
  apns: {
    summary: "APNs is the external iOS provider behind the adapter.",
    views: [views.providers],
  },
};

export function classDiagramUrl(file: string) {
  return `${import.meta.env.BASE_URL}phase-2/diagrams/${file}`;
}
