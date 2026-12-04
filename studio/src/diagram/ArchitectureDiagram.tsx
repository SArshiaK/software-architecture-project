import { boxPort, orthoPath } from "./geometry";
import { diagramNodes, edgeSpecs, platform, type RelKind } from "./model";

const stroke: Record<RelKind, string> = {
  association: "var(--diagram-edge)",
  dependency: "var(--diagram-edge)",
  realization: "var(--diagram-signal)",
  composition: "var(--diagram-composition)",
};

const nodesById = Object.fromEntries(diagramNodes.map((node) => [node.id, node]));

type Props = {
  selectedId: string;
  onSelect: (id: string) => void;
};

export function ArchitectureDiagram({ selectedId, onSelect }: Props) {
  const linked = new Set(
    edgeSpecs
      .filter((edge) => edge.from === selectedId || edge.to === selectedId)
      .flatMap((edge) => [edge.id, edge.from, edge.to]),
  );
  return (
    <svg
      className="architecture-svg"
      viewBox="0 0 1420 980"
      preserveAspectRatio="xMinYMin meet"
      role="img"
      aria-labelledby="uml-title uml-desc"
    >
      <title id="uml-title">UML component diagram of the push notification SDK</title>
      <desc id="uml-desc">
        Host application composes the client SDK. Customer API and SDK depend on the API
        gateway. The queue feeds dispatch, campaign expansion, and erasure. Adapters realize
        IPushProvider. FCM and APNs are external.
      </desc>

      <defs>
        <marker id="dep" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
          <path d="M0,0 L10,4 L0,8" fill="none" stroke="var(--diagram-edge)" strokeWidth="1.2" />
        </marker>
        <marker id="dep-on" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
          <path d="M0,0 L10,4 L0,8" fill="none" stroke="var(--diagram-signal)" strokeWidth="1.4" />
        </marker>
        <marker id="real" markerWidth="12" markerHeight="10" refX="11" refY="5" orient="auto">
          <path d="M0,0 L12,5 L0,10 Z" fill="var(--diagram-halo)" stroke="var(--diagram-signal)" strokeWidth="1.2" />
        </marker>
        <marker id="diamond" markerWidth="12" markerHeight="10" refX="1" refY="5" orient="auto">
          <path d="M0,5 L6,0 L12,5 L6,10 Z" fill="var(--diagram-composition)" />
        </marker>
      </defs>

      <rect
        x={platform.x}
        y={platform.y}
        width={platform.w}
        height={platform.h}
        fill="var(--diagram-platform)"
        stroke="var(--diagram-platform-stroke)"
      />
      <text x={platform.x + 18} y={platform.y + 24} fill="var(--diagram-signal)" fontSize="13" fontFamily="IBM Plex Sans, sans-serif">
        «component» Notification Platform · Modular Monolith
      </text>
      <text x={platform.x + 18} y={platform.y + 42} fill="var(--diagram-stereo)" fontSize="11" fontFamily="IBM Plex Mono, monospace">
        composition by containment
      </text>

      {diagramNodes.map((node) => {
        const on = node.id === selectedId || linked.has(node.id);
        const fill = node.kind === "interface" ? "var(--diagram-interface)" : "var(--diagram-node)";
        const border = on
          ? "var(--diagram-signal)"
          : node.kind === "external"
            ? "var(--diagram-external-stroke)"
            : "var(--diagram-node-stroke)";
        return (
          <g
            key={node.id}
            tabIndex={0}
            role="button"
            aria-pressed={node.id === selectedId}
            aria-label={node.title}
            onClick={() => onSelect(node.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect(node.id);
              }
            }}
            style={{ cursor: "pointer" }}
          >
            <rect
              x={node.x}
              y={node.y}
              width={node.w}
              height={node.h}
              fill={fill}
              stroke={border}
              strokeWidth={on ? 2 : 1.2}
              rx={node.kind === "interface" ? 18 : 2}
            />
            <text
              x={node.x + node.w / 2}
              y={node.y + 24}
              textAnchor="middle"
              fill="var(--diagram-stereo)"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              «{node.stereo}»
            </text>
            <text
              x={node.x + node.w / 2}
              y={node.y + 46}
              textAnchor="middle"
              fill="var(--diagram-title)"
              fontSize="14"
              fontFamily="IBM Plex Sans, sans-serif"
            >
              {node.title}
            </text>
          </g>
        );
      })}

      {edgeSpecs.map((edge) => {
        const from = nodesById[edge.from];
        const to = nodesById[edge.to];
        const start = boxPort(from, edge.fromSide, edge.fromT ?? 0.5);
        const end = boxPort(to, edge.toSide, edge.toT ?? 0.5);
        const d = orthoPath(start, end, edge.via);
        const on = linked.has(edge.id);
        const dashed = edge.kind === "dependency" || edge.kind === "realization";
        const color = on ? "var(--diagram-signal)" : stroke[edge.kind];
        const markerEnd =
          edge.kind === "realization"
            ? "url(#real)"
            : edge.kind === "dependency"
              ? on
                ? "url(#dep-on)"
                : "url(#dep)"
              : undefined;
        return (
          <g key={edge.id} opacity={selectedId && !on ? 0.22 : 1}>
            <path
              d={d}
              fill="none"
              stroke={color}
              strokeWidth={on ? 1.8 : 1.35}
              strokeDasharray={dashed ? "6 4" : undefined}
              markerEnd={markerEnd}
              markerStart={edge.fromMarker === "diamond" ? "url(#diamond)" : undefined}
            />
            <text
              x={edge.labelAt[0]}
              y={edge.labelAt[1]}
              fill={on ? "var(--diagram-signal)" : "var(--diagram-edge)"}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              textAnchor="middle"
              stroke="var(--diagram-halo)"
              strokeWidth="4"
              paintOrder="stroke"
            >
              {edge.label}
            </text>
            {edge.multiplicity
              ? (
                  [
                    { value: edge.multiplicity.from, at: edge.multiplicity.fromAt },
                    { value: edge.multiplicity.to, at: edge.multiplicity.toAt },
                  ] as const
                ).map(({ value, at }) => (
                  <text
                    key={value}
                    x={at[0]}
                    y={at[1]}
                    fill={on ? "var(--diagram-signal)" : "var(--diagram-edge)"}
                    fontSize="11"
                    fontFamily="IBM Plex Mono, monospace"
                    textAnchor="middle"
                    stroke="var(--diagram-halo)"
                    strokeWidth="4"
                    paintOrder="stroke"
                  >
                    {value}
                  </text>
                ))
              : null}
          </g>
        );
      })}
    </svg>
  );
}
