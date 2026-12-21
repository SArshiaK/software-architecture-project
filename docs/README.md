# Project documentation

- [Phase 0 requirements report](phase-0/requirements.pdf) - Original Persian PDF covering scope, backlog priorities, quality targets, risks, and acceptance criteria.
- [Phase 1 report](phase-1/index.html) — Phase 0 traceability, quality scenarios, architecture options, component responsibilities, and nine decision records.
- [Phase 2 report](phase-2/index.html) - Persian RTL class diagram report with print-ready A4 layout, design patterns, OOD decisions, and traceability matrix.
- [Phase 2 class diagrams](phase-2/diagrams/) - Editable Mermaid sources (`.mmd`) and scalable UML 2.5.1 SVG exports.
- [Phase 2 component views](phase-2/views/) - One focused class view for each Phase 1 component.
- [Live studio](https://sarshiak.github.io/software-architecture-project/) — Interactive walkthrough of the same architecture.
- [Component diagram](phase-1/components.svg) — Scalable export. The [Graphviz source](phase-1/components.dot) is editable.

Open `phase-1/index.html` or `phase-2/index.html` in a browser to read each report offline. The Phase 2 report embeds its diagrams, so the figures stay visible even when `index.html` is opened on its own. Keep the Phase 1 report and `components.svg` in the same folder.

To regenerate `phase-1/components.svg` (fixed grid layout; relations stay in `components.dot`), `phase-2/diagrams/*.svg`, or `phase-2/views/*.svg`:

```sh
cd studio
npm ci
npm run render:components
npm run render:classes
node ../docs/phase-2/render-component-views.mjs
node ../docs/phase-2/embed-report-diagrams.mjs
```
