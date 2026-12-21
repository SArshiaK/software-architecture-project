# Push Notification SDK Architecture

A mobile SDK and a multi-app notification platform for Android and iOS. The customer backend submits a notification request. The platform records acceptance and dispatches the notification through FCM or APNs in the background.

| Path | Contents |
| --- | --- |
| [docs](docs/) | Phase reports and component diagrams |
| [studio](studio/) | Interactive architecture walkthrough |
| [studio/design-system](studio/design-system/) | Studio interface design guide |

## Phase releases

Download the [Phase 0 PDF](deliverables/phase-0/requirements.pdf), the [Phase 1 ZIP](deliverables/phase-1/architecture-v4.zip), and the [Phase 2 ZIP](deliverables/phase-2/class-diagram-v1.zip) from the [deliverables folder](deliverables/).

- `phase-0` - Problem definition and requirements analysis. [Original report in Persian](docs/phase-0/requirements.pdf).
- `phase-1` - Original architecture design and documentation.
- `phase-1-v2` - Architecture revision aligned with Phase 0.
- `phase-1-v3` - Detailed component diagram, embedded legend, and interface contracts. See the [Phase 1 report](docs/phase-1/index.html).
- `phase-1-v4` - Cleaner diagram layout and live studio. [https://sarshiak.github.io/software-architecture-project/](https://sarshiak.github.io/software-architecture-project/)
- `phase-2` - Modular UML 2.5.1 class diagrams (package overview + five module diagrams), one class view per architecture component, design patterns, OOD decisions, and traceability matrix. See the [Phase 2 report in Persian](docs/phase-2/index.html).

## Live studio

Live studio: [https://sarshiak.github.io/software-architecture-project/](https://sarshiak.github.io/software-architecture-project/)

In the GitHub repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Run the studio

```sh
cd studio
npm ci
npm run dev
```
