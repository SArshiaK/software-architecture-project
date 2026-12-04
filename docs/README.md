# Project documentation

- [Phase 0 requirements report](phase-0/requirements.pdf) - Original Persian PDF covering scope, backlog priorities, quality targets, risks, and acceptance criteria.
- [Phase 1 report](phase-1/index.html) — Phase 0 traceability, quality scenarios, architecture options, component responsibilities, and nine decision records.
- [Live studio](https://sarshiak.github.io/software-architecture-project/) — Interactive walkthrough of the same architecture.
- [Component diagram](phase-1/components.svg) — Scalable export. The [Graphviz source](phase-1/components.dot) is editable.

Open `phase-1/index.html` in a browser to read the report offline. Keep the report and diagram in the same folder.

To regenerate `phase-1/components.svg` (fixed grid layout; relations stay in `components.dot`):

```sh
cd studio
npm ci
npm run render:components
```
