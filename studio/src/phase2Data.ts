export type DesignPatternItem = {
  name: string;
  participants: string;
  rationale: string;
  tradeoff: string;
  ref: string;
};

export type OodDecisionItem = {
  title: string;
  detail: string;
  ref: string;
};

export type TraceabilityItem = {
  backlog: string;
  contracts: string;
  adrQa: string;
  classes: string;
  diagram: string;
};

export const designPatterns: readonly DesignPatternItem[] = [
  {
    name: "Adapter",
    participants: "IPushProvider, FcmAdapter, ApnsAdapter, FakePushProvider",
    rationale: "Isolates FCM HTTP v1 and APNs HTTP/2 wire formats, auth schemes, and error mappings from DispatchWorker.",
    tradeoff: "Provider-specific features outside the common contract require an explicit extension decision.",
    ref: "ADR-003 · QA3 · B15",
  },
  {
    name: "Template Method",
    participants: "BasePushAdapter.send() and protected hooks",
    rationale: "Fixes the validation (4 KB payload limit), vault credential fetch, send, and normalization sequence without duplication.",
    tradeoff: "Test doubles without network or vault access implement IPushProvider directly instead of subclassing.",
    ref: "ADR-003 · C1",
  },
  {
    name: "Strategy",
    participants: "IRetryBackoffStrategy, AudienceSelector hierarchy",
    rationale: "Allows swapping exponential-jitter vs. Retry-After backoff and user, installation, list, topic, or tag selectors without altering worker loops.",
    tradeoff: "Each new selector kind requires corresponding query support inside IDeviceRepository.",
    ref: "ADR-004 · ADR-008 · B12",
  },
  {
    name: "Registry / Factory",
    participants: "ProviderRegistry, IPushProviderFactory",
    rationale: "Registers new provider adapters from configuration with zero source edits in DispatchWorker.",
    tradeoff: "Invalid provider registration config must fail fast during startup.",
    ref: "QA3 · AC9",
  },
  {
    name: "Facade",
    participants: "NotificationOrchestrator, PushClientSdk",
    rationale: "Hides idempotency, atomic acceptance, token lifecycle, and callbacks behind a narrow entry point.",
    tradeoff: "Domain logic stays delegated to specialized repositories and services to prevent god-class growth.",
    ref: "ADR-001 · ADR-006 · G1",
  },
  {
    name: "State",
    participants: "CircuitBreaker (CircuitState), ErasureJob, JobStatus",
    rationale: "Enforces explicit Closed, Open, and Half-Open transitions during sustained provider outages and safe erasure steps.",
    tradeoff: "Threshold and cooldown parameters require load testing to avoid flapping.",
    ref: "QA2 · R1",
  },
  {
    name: "Repository (Port)",
    participants: "IDeviceRepository, IJobQueueRepository, IStatusRepository, IIdempotencyStore",
    rationale: "Decouples domain workflows from PostgreSQL and FOR UPDATE SKIP LOCKED queries for isolated unit testing.",
    tradeoff: "Adds interface boundaries that require contract tests against real SQL behavior.",
    ref: "I7 · I9 · I10 · ADR-007",
  },
  {
    name: "Value Object",
    participants: "AppId, IdempotencyKey, TokenRevision, LeaseToken, EncryptedToken, DeliveryOutcome",
    rationale: "Prevents primitive obsession, preserves app scoping, and guards against stale token invalidation.",
    tradeoff: "Introduces small typed wrappers across method signatures in exchange for clearer invariants.",
    ref: "ADR-004 · ADR-005",
  },
];

export const rejectedPatterns = [
  "Singleton was replaced with dependency injection so registries and auth services stay parallel-testable.",
  "Event Sourcing and ESB/Mediator were excluded because they add operational complexity outside C5 and conflict with ADR-007's single PostgreSQL store.",
  "Observer is kept minimal as INotificationCallback inside the mobile SDK rather than an in-process server event bus.",
];

export const oodDecisions: readonly OodDecisionItem[] = [
  {
    title: "Network calls stay outside DB transactions",
    detail: "DispatchWorker claims ready jobs with a LeaseToken in a short transaction, calls IPushProvider.send() outside DB locks, and commits outcomes only if the lease still matches.",
    ref: "ADR-004 · ADR-007",
  },
  {
    title: "Revision-scoped token invalidation",
    detail: "Each Installation carries an ascending TokenRevision. A late INVALID_TOKEN reply disables a token only when its revision still matches the stored record.",
    ref: "ADR-004 · AC1",
  },
  {
    title: "Dispatch-time consent and cross-store erasure",
    detail: "DeviceRegistry.canDispatchNow() runs right before each send and retry (60s opt-out). PrivacyWorkflow clears registry, queue, status, and DeadLetterStore entries and validates backup expiry within 24 hours.",
    ref: "ADR-009 · AC7",
  },
  {
    title: "Injected IClock and LSP-safe FakePushProvider",
    detail: "IClock makes backoff, lease expiry, and circuit breaker logic deterministic in tests. FakePushProvider implements IPushProvider directly so it never depends on ISecretsVault or HTTP.",
    ref: "QA2 · QA3 · LSP",
  },
  {
    title: "Separate status write and summary read paths",
    detail: "IStatusRepository keeps recordOutcome/recordClientEvent separate from getSummary so reporting reads do not contend with dispatch updates. Inheritance depth stays at one level throughout.",
    ref: "F3 · AC8",
  },
];

export const phase2Traceability: readonly TraceabilityItem[] = [
  {
    backlog: "B01-B03 / F1 (AC1)",
    contracts: "I2, I5, I7",
    adrQa: "ADR-006, QA4",
    classes: "PushClientSdk, IPermissionHandler, ITokenProvider, BaseSdkTransport, DeviceRegistry, Installation, TokenRevision, IDeviceRepository",
    diagram: "02, 05",
  },
  {
    backlog: "B04-B05 / F2, F5 (AC2)",
    contracts: "I1, I6, I9, I10",
    adrQa: "ADR-001, ADR-002, ADR-007, QA1, QA4",
    classes: "ApiGateway, NotificationOrchestrator, IIdempotencyStore, UnitOfWork, UserSelector, SingleInstallationSelector, DirectDispatchJob, IJobQueueRepository, IStatusRepository, HostApp",
    diagram: "01, 02, 03, 05",
  },
  {
    backlog: "B06-B07 / F6 (AC3)",
    contracts: "I3, I4, I12",
    adrQa: "ADR-005, QA5",
    classes: "IAuthService, BaseCredential, ApiKeyCredential, ClientTokenCredential, ISecretsVault, AppProvisioningService, TokenEncryptor, AuthContext",
    diagram: "01, 02",
  },
  {
    backlog: "B08 / F3 (AC4)",
    contracts: "I1, I6, I10",
    adrQa: "ADR-002, ADR-007, QA2",
    classes: "NotificationStatusDto, AggregateCounts, NotificationStatus, IStatusRepository",
    diagram: "01, 03",
  },
  {
    backlog: "B09 / F4 (AC5)",
    contracts: "I8, I9, I11, I13, I14",
    adrQa: "ADR-004, QA2",
    classes: "DispatchWorker, RetryCoordinator, IRetryBackoffStrategy, CircuitBreaker, DeadLetterStore, DeliveryOutcome, LeaseToken",
    diagram: "03, 04",
  },
  {
    backlog: "B10 / F7 (AC6)",
    contracts: "I5, I9, I10",
    adrQa: "ADR-008, QA1",
    classes: "CampaignExpansionJob, CampaignExpansionWorker, ExpansionCheckpoint, IAudienceResolver, AudiencePage, ExplicitListSelector, TopicSelector",
    diagram: "02, 03",
  },
  {
    backlog: "B11 / F8 (AC7)",
    contracts: "I2, I3, I5, I9, I10",
    adrQa: "ADR-009, QA5",
    classes: "ConsentRecord, ConsentState, DeviceRegistry.canDispatchNow(), PrivacyWorkflow, ErasureJob, ErasureQueueJob, DeadLetterStore.purgeSubject()",
    diagram: "02, 03, 05",
  },
  {
    backlog: "B12-B14 / F3, F5, F7 (AC8)",
    contracts: "I2, I5, I10, I11",
    adrQa: "ADR-006, ADR-008",
    classes: "TagSelector, TagAssignment, RichPayload, ActionButton, NotificationPayloadView, PlatformEvent, IEventReporter, IDeepLinkValidator, INotificationCallback",
    diagram: "02, 04, 05",
  },
  {
    backlog: "B15 / F9 (AC9)",
    contracts: "I11, I13, I14",
    adrQa: "ADR-003, QA3",
    classes: "IPushProvider, IPushProviderFactory, ProviderRegistry, BasePushAdapter, FcmAdapter, ApnsAdapter, FakePushProvider",
    diagram: "04",
  },
];
