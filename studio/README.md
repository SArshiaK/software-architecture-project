# Architecture Studio

The default component view shows the detailed SVG with its embedded legend. The interactive canvas and Mermaid views summarize the main components and relationships. The studio also presents the architecture options, component responsibilities, and decision records. The [Phase 1 report](../docs/phase-1/index.html) contains the detailed design and the delivery diagram.

## Run and verify

```sh
npm ci
npm run dev
npm run lint
npm run build
```

The interface source is in `src/`. Static assets are in `public/` and the interface design guide is in [design-system](design-system/).
