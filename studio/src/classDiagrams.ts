export type ClassView = {
  id: string;
  title: string;
  file: string;
};

export type ComponentClasses = {
  summary: string;
  views: ClassView[];
};

function view(id: string, title: string): ClassView {
  return { id, title, file: `${id}.svg` };
}

export const componentClasses: Record<string, ComponentClasses> = {
  host: {
    summary: "HostApp embeds PushClientSdk, supplies DeviceSession, and handles open callbacks.",
    views: [view("host", "Host App")],
  },
  sdk: {
    summary: "PushClientSdk requests permission, refreshes the native token, registers, and reports events.",
    views: [view("sdk", "Client SDK")],
  },
  customer: {
    summary: "CustomerBackend submits SendNotificationRequest and later reads NotificationStatusDto.",
    views: [view("customer", "Customer API")],
  },
  gateway: {
    summary: "ApiGateway rate-limits the request, then IAuthService authenticates it before routing.",
    views: [view("gateway", "API Gateway")],
  },
  auth: {
    summary: "IAuthService turns an ApiKeyCredential or ClientTokenCredential into AuthContext.",
    views: [view("auth", "Auth")],
  },
  vault: {
    summary: "ISecretsVault returns SecretValue only for an authorized RolePrincipal.",
    views: [view("vault", "Secrets Vault")],
  },
  orch: {
    summary: "NotificationOrchestrator commits idempotent acceptance and the first job in one UnitOfWork.",
    views: [view("orch", "Orchestrator")],
  },
  registry: {
    summary: "DeviceRegistry resolves UserSelector and the other audience selectors against current consent.",
    views: [view("registry", "Device Registry")],
  },
  records: {
    summary: "Installation stores the encrypted token, revision, consent, topics, and tags.",
    views: [view("records", "Device Records")],
  },
  status: {
    summary: "IStatusRepository records outcomes and returns AggregateCounts.",
    views: [view("status", "Status Store")],
  },
  queue: {
    summary: "IJobQueueRepository leases BaseJob work for dispatch, expansion, and erasure.",
    views: [view("queue", "Message Queue")],
  },
  workers: {
    summary: "DispatchWorker claims a job, rechecks eligibility, and sends through ProviderRegistry.",
    views: [view("workers", "Workers")],
  },
  retry: {
    summary: "RetryCoordinator applies backoff, opens CircuitBreaker, or writes DeadLetterStore.",
    views: [view("retry", "Retry / DLQ")],
  },
  campaign: {
    summary: "CampaignExpansionWorker resolves the audience and advances ExpansionCheckpoint.",
    views: [view("campaign", "Campaign Expansion")],
  },
  privacy: {
    summary: "PrivacyWorkflow drives ErasureJob until subject-linked copies are gone.",
    views: [view("privacy", "Privacy Workflow")],
  },
  contract: {
    summary: "IPushProvider accepts NotificationMessage and returns DeliveryOutcome.",
    views: [view("contract", "IPushProvider")],
  },
  android: {
    summary: "FcmAdapter realizes IPushProvider for Android through BasePushAdapter.",
    views: [view("android", "FCM Adapter")],
  },
  ios: {
    summary: "ApnsAdapter realizes IPushProvider for iOS through BasePushAdapter.",
    views: [view("ios", "APNs Adapter")],
  },
  fcm: {
    summary: "FCM is the external Android provider called by FcmAdapter.",
    views: [view("fcm", "FCM")],
  },
  apns: {
    summary: "APNs is the external iOS provider called by ApnsAdapter.",
    views: [view("apns", "APNs")],
  },
};

export function classDiagramUrl(file: string) {
  return `${import.meta.env.BASE_URL}phase-2/views/${file}`;
}
