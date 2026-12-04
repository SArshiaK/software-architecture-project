# Push Notification SDK Architecture

A mobile SDK and a multi-app notification platform for Android and iOS. The customer backend submits a notification request. The platform records acceptance and dispatches the notification through FCM or APNs in the background.

| Path | Contents |
| --- | --- |
| [docs](docs/) | Phase reports and component diagrams |
| [studio](studio/) | Interactive architecture walkthrough |
| [studio/design-system](studio/design-system/) | Studio interface design guide |

## Phase releases

Download the [Phase 0 PDF](deliverables/phase-0/requirements.pdf) and the [Phase 1 ZIP](deliverables/phase-1/architecture-v2.zip) from the [deliverables folder](deliverables/).

- `phase-0` - Problem definition and requirements analysis. [Original report in Persian](docs/phase-0/requirements.pdf).
- `phase-1` - Original architecture design and documentation.
- `phase-1-v2` - Revised architecture aligned with Phase 0. Open [the Phase 1 report](docs/phase-1/index.html) locally to read it with its diagram.
- Create `phase-2` and later tags on each phase's delivery commit.

## Run the studio

```sh
cd studio
npm ci
npm run dev
```
