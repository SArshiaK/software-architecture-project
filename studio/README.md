# Architecture Studio

The studio presents both Phase 2 (class diagrams in fixed SVG and live Mermaid modes, design patterns, OOD decisions, and traceability) and Phase 1 (component diagrams, architecture options, responsibilities, and decision records). The [Phase 1 report](../docs/phase-1/index.html) and [Phase 2 report](../docs/phase-2/index.html) contain the printable reports and delivery diagrams.

## Run and verify

```sh
npm ci
npm run dev
npm run lint
npm run build
```

The interface source is in `src/`. Static assets are in `public/` and the interface design guide is in [design-system](design-system/).
