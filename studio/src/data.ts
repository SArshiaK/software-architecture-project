export type Room = "canvas" | "mermaid" | "compare" | "parts" | "decisions";

export const parts = [
  {
    id: "host",
    title: "Host App",
    job: [
      "The Android or iOS application embeds the SDK and passes it the user's authenticated session. It can handle app-specific navigation when the user opens a notification.",
      "The host app delegates registration and event reporting to the SDK. It does not need to implement provider routing or retries.",
    ],
    depends: "Client SDK",
    qa: "QA4 · ADR-006",
  },
  {
    id: "sdk",
    title: "Client SDK",
    job: [
      "The SDK requests notification permissions, manages the current native provider token, and reports opens. Kotlin and Swift implementations expose the same platform API contract.",
      "The SDK uses HTTPS for registration and event reporting. Native platform APIs handle token acquisition and notification callbacks. Routing, retries, and provider credentials stay on the server.",
    ],
    depends: "API Gateway and native push APIs",
    qa: "QA4, QA5 · ADR-006",
  },
  {
    id: "cust",
    title: "Customer API",
    job: [
      "The customer backend sends a notification with an app-scoped key and a caller-supplied idempotency key. It uses the returned message ID to query dispatch status.",
      "A successful acceptance starts background processing. A provider may accept a duplicate after an ambiguous failure, so customer workflows must tolerate repeats.",
    ],
    depends: "API Gateway",
    qa: "QA1 · ADR-002, ADR-004",
  },
  {
    id: "gateway",
    title: "API Gateway",
    job: [
      "The gateway is the public HTTPS entry point. It applies rate limits, calls Auth to verify the app and scope, and routes requests to the responsible module.",
      "For sends, it returns HTTP 202 after the Orchestrator confirms durable acceptance. Provider calls take place in the worker role.",
    ],
    depends: "Auth, Orchestrator, and Device Registry",
    qa: "QA1, QA5 · ADR-002, ADR-005",
  },
  {
    id: "auth",
    title: "Auth",
    job: [
      "Auth verifies app-scoped customer API keys or short-lived client credentials. Modules use the verified app and permissions for subsequent operations.",
      "A bounded overlap allows old and new customer keys to work during rotation. Vault access follows server role and purpose.",
    ],
    depends: "Secrets Vault",
    qa: "QA5 · ADR-005",
  },
  {
    id: "vault",
    title: "Secrets Vault",
    job: [
      "The vault stores provider credentials and server-side authentication material. It limits each server role to its own secrets.",
      "Provider keys stay on the server. Client app packages, public responses, and logs must contain no provider secrets.",
    ],
    depends: "Accessed by Auth and the provider adapters",
    qa: "QA5 · ADR-005",
  },
  {
    id: "registry",
    title: "Device Registry",
    job: [
      "The registry owns installation records, consent state, provider tokens, and token revisions. It resolves currently active targets within an app.",
      "A provider rejection disables only the rejected token revision. A late reply for an old token cannot invalidate the newly registered token.",
    ],
    depends: "PostgreSQL device records",
    qa: "QA2, QA5",
  },
  {
    id: "orch",
    title: "Orchestrator",
    job: [
      "The Orchestrator validates sends, resolves active installations, and records the notification and delivery jobs in one transaction. A caller-supplied key and request fingerprint handle repeated submissions.",
      "The Orchestrator queries dispatch status and records authorized open events. Workers handle sending after acceptance.",
    ],
    depends: "Device Registry, Message Queue, and Status Store",
    qa: "QA1, QA2 · ADR-002, ADR-007",
  },
  {
    id: "status",
    title: "Status Store",
    job: [
      "This store tracks acceptance and delivery outcomes for each target, with provider acceptance recorded separately from an app-reported open.",
      "The customer can query aggregate outcomes and safe reason codes. Device tokens remain private to the platform.",
    ],
    depends: "Written by the Orchestrator and workers",
    qa: "QA2 · ADR-007",
  },
  {
    id: "queue",
    title: "Message Queue",
    job: [
      "One logical durable queue in PostgreSQL stores delivery jobs, priorities, and lease state. The API returns HTTP 202 after the message and all jobs have committed.",
      "An expired lease lets another worker reclaim a job. Workers persist the outcome before acknowledging completion.",
    ],
    depends: "Workers and PostgreSQL",
    qa: "QA1, QA2 · ADR-001, ADR-004, ADR-007",
  },
  {
    id: "workers",
    title: "Workers",
    job: [
      "Workers claim ready jobs with short database transactions, check current device eligibility, call the provider adapter, and record the result.",
      "Worker replicas can scale independently. An expiring lease recovers abandoned claims and prevents stale workers from committing outcomes for reassigned jobs.",
    ],
    depends: "Message Queue, IPushProvider, Status Store, and Retry / DLQ",
    qa: "QA1, QA3 · ADR-003, ADR-004",
  },
  {
    id: "retry",
    title: "Retry / DLQ",
    job: [
      "The retry policy reschedules temporary failures with backoff and jitter, bounded by the job lifetime and attempt cap.",
      "Final failures go to a durable dead-letter area with a reason. Provider-specific invalid-token outcomes trigger registry updates.",
    ],
    depends: "Message Queue and Device Registry",
    qa: "QA2 · ADR-004",
  },
  {
    id: "port",
    title: "IPushProvider",
    job: [
      "The worker-facing interface accepts a normalized send and returns a normalized outcome. Worker logic is shared across providers.",
      "FCM, APNs, and fake providers implement the interface. New provider capabilities can be evaluated against the common contract.",
    ],
    depends: "Implemented by the FCM and APNs adapters",
    qa: "QA3 · ADR-003",
  },
  {
    id: "fcmAd",
    title: "FCM Adapter",
    job: [
      "The adapter serializes Android messages for FCM HTTP v1 and authenticates with an OAuth 2.0 access token.",
      "It maps responses such as UNREGISTERED and throttling to internal categories.",
    ],
    depends: "IPushProvider, Secrets Vault, and FCM",
    qa: "QA3, QA5 · ADR-003",
  },
  {
    id: "apnsAd",
    title: "APNs Adapter",
    job: [
      "The adapter serializes iOS notifications, sends them over HTTP/2, and uses an APNs token derived from server credentials.",
      "It maps APNs responses such as Unregistered to internal outcomes used by Retry and Device Registry.",
    ],
    depends: "IPushProvider, Secrets Vault, and APNs",
    qa: "QA3, QA5 · ADR-003",
  },
  {
    id: "fcm",
    title: "FCM",
    job: [
      "Firebase Cloud Messaging is the external delivery provider for Android devices. Its response records the outcome of the request to FCM.",
      "Device delivery is subject to provider and operating-system policies. A fake provider supports reproducible dispatch tests.",
    ],
    depends: "External provider",
    qa: "Provider acceptance is observable",
  },
  {
    id: "apns",
    title: "APNs",
    job: [
      "Apple Push Notification service is the external delivery provider for iOS devices. It attempts delivery under its policies and the notification's expiry.",
      "A successful APNs response and a user opening the notification are separate events.",
    ],
    depends: "External provider",
    qa: "Provider acceptance is observable",
  },
];

export const options = {
  a: {
    title: "Modular monolith",
    chosen: true,
    pitch: "One application codebase with separate API and worker roles. A PostgreSQL queue decouples acceptance from dispatch.",
    pros: [
      "One database transaction records acceptance and jobs",
      "Worker capacity scales independently of API replicas",
      "Fewer runtime dependencies and service contracts",
    ],
    cons: [
      "API and workers share database capacity",
      "Modules need clear ownership and interface tests",
    ],
  },
  b: {
    title: "Microservices",
    chosen: false,
    pitch: "Device, Ingest, Dispatch, and Analytics run as independent services with their own data.",
    pros: [
      "Independent deploys and service-level scaling",
      "Some failures can be contained within a service",
    ],
    cons: [
      "More service contracts, credentials, and operational work",
      "Distributed handoff requires reconciliation",
      "Extra network calls can increase request latency",
    ],
  },
};

export const metrics = [
  { name: "QA1 Scalability", a: "Scale worker replicas", b: "Scale every service", winner: "a" as const },
  { name: "QA2 Reliability", a: "Atomic acceptance and queue writes", b: "Durable interservice handoff", winner: "a" as const },
  { name: "QA3 Extensibility", a: "Provider adapters", b: "Provider adapters", winner: "tie" as const },
  { name: "QA4 SDK overhead", a: "Same thin mobile SDKs", b: "Same thin mobile SDKs", winner: "tie" as const },
  { name: "QA5 Security", a: "Scoped permissions by role and app", b: "More service identities and policies", winner: "a" as const },
  { name: "Operational cost", a: "Fewer deployment units", b: "More deployment units and contracts", winner: "a" as const },
];

export const decisions = [
  {
    id: "ADR-001",
    title: "Modular monolith with separate runtime roles",
    context: ["The API and dispatch have different scaling needs. Acceptance and queue persistence need consistent state."],
    decision: ["Run API and worker roles from one codebase. Keep module-owned interfaces and replicate workers independently."],
    rejected: ["Microservices would give teams independent releases and stronger deployment isolation, with distributed handoff costs."],
    consequence: ["Shared persistence makes acceptance atomic. API and workers share database capacity and failure exposure."],
  },
  {
    id: "ADR-002",
    title: "Synchronous acceptance and asynchronous dispatch",
    context: ["The target is a 95th-percentile acceptance latency below 200 ms at the supported workload. Provider delays vary."],
    decision: ["Return HTTP 202 after commit. Dispatch in background workers through one logical priority queue. Track ready-job age by priority."],
    rejected: ["Inline delivery couples API latency to provider latency. A separate urgent queue adds operational overhead."],
    consequence: ["Clients query status separately. The shared queue needs ageing to avoid starving ordinary work."],
  },
  {
    id: "ADR-003",
    title: "Provider adapters behind IPushProvider",
    context: ["Providers differ in payload, authentication, and error responses. The worker needs consistent outcomes."],
    decision: ["Normalize sends and responses in FCM and APNs adapters. Implement a fake provider for tests."],
    rejected: ["Putting provider-specific branches in the worker spreads integration details across the dispatch workflow."],
    consequence: ["An adapter can be added without editing the shared workflow. Provider-specific features still need deliberate handling."],
  },
  {
    id: "ADR-004",
    title: "At-least-once processing with bounded retries",
    context: ["A worker can stop between provider acceptance and recording the outcome. The platform cannot coordinate device delivery."],
    decision: ["Use per-job leases, request deduplication, bounded retries, and terminal failure records. Scope an invalidation to the rejected token version."],
    rejected: ["A single attempt leaves temporary failures unrecoverable. Exactly-once delivery would require guarantees from external providers."],
    consequence: ["A retry can duplicate provider acceptance after an ambiguous outcome. Check duplicate rates in controlled simulations."],
  },
  {
    id: "ADR-005",
    title: "App-scoped identity and a server-side vault",
    context: ["Customer apps must be isolated and provider signing credentials need protection."],
    decision: ["Use app-scoped customer keys, short-lived client credentials, role-based vault access, and overlapping key rotation."],
    rejected: ["A shared customer key broadens the impact of a leak. Mobile-embedded provider credentials can be extracted."],
    consequence: ["Multiple credentials need lifecycle management. Validate app isolation and inspect logs and builds for secret exposure."],
  },
  {
    id: "ADR-006",
    title: "Thin native SDKs",
    context: ["The SDK must use native notification callbacks while keeping package size and startup overhead low."],
    decision: ["Use Kotlin and Swift for permissions, token management, callbacks, and open reporting. Dispatch policy stays on the server."],
    rejected: ["A richer client could support more offline work, but policy changes would require new app releases."],
    consequence: ["Platform-specific tests remain necessary. Target less than 500 KB package growth and less than 100 ms additional median cold start."],
  },
  {
    id: "ADR-007",
    title: "PostgreSQL for acceptance and the job queue",
    context: ["Writing status and jobs to separate stores can leave one updated when the other fails."],
    decision: ["Store both in one PostgreSQL transaction. Claim ready jobs using SKIP LOCKED and protect completion with a lease token."],
    rejected: ["A separate broker provides specialized routing and capacity, with an outbox and relay to coordinate writes."],
    consequence: ["Queue scans, retention, and dispatch load compete for database capacity. Measure that contention under realistic workloads."],
  },
];
