import { boxPort, orthoPath } from "./geometry";
import { diagramNodes, edgeSpecs, platform, type RelKind } from "./model";

const stroke: Record<RelKind, string> = {
  association: "#94a3b8",
  dependency: "#94a3b8",
  realization: "#5eead4",
  composition: "#e2e8f0",
  assembly: "#2dd4bf",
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

  const workers = nodesById.workers;
  const port = nodesById.port;
  const ball = boxPort(workers, "bottom", 0.85);
  const socket = boxPort(port, "top", 0.2);

  return (
    <svg
      viewBox="0 0 1420 980"
      role="img"
      aria-labelledby="uml-title uml-desc"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <title id="uml-title">UML component diagram of the push notification SDK</title>
      <desc id="uml-desc">
        Host application composes the client SDK. Customer API and SDK depend on the API
        gateway. Adapters realize IPushProvider. FCM and APNs are external.
      </desc>

      <defs>
        <marker id="dep" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
          <path d="M0,0 L10,4 L0,8" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
        </marker>
        <marker id="dep-on" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
          <path d="M0,0 L10,4 L0,8" fill="none" stroke="#5eead4" strokeWidth="1.4" />
        </marker>
        <marker id="real" markerWidth="12" markerHeight="10" refX="11" refY="5" orient="auto">
          <path d="M0,0 L12,5 L0,10 Z" fill="#0b1220" stroke="#5eead4" strokeWidth="1.2" />
        </marker>
        <marker id="diamond" markerWidth="12" markerHeight="10" refX="1" refY="5" orient="auto">
          <path d="M0,5 L6,0 L12,5 L6,10 Z" fill="#e2e8f0" />
        </marker>
      </defs>

      <rect x={platform.x} y={platform.y} width={platform.w} height={platform.h} fill="#10192e" stroke="#1e3a5f" />
      <text x={platform.x + 18} y={platform.y + 24} fill="#5eead4" fontSize="13" fontFamily="IBM Plex Sans, sans-serif">
        «component» Notification Platform · Modular Monolith
      </text>
      <text x={platform.x + 18} y={platform.y + 42} fill="#64748b" fontSize="11" fontFamily="IBM Plex Mono, monospace">
        composition by containment
      </text>

      {diagramNodes.map((node) => {
        const on = node.id === selectedId || linked.has(node.id);
        const fill = node.kind === "interface" ? "#0f172a" : "#192134";
        const border = on ? "#5eead4" : node.kind === "external" ? "#334155" : "rgba(255,255,255,0.16)";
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
              fill="#64748b"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              «{node.stereo}»
            </text>
            <text
              x={node.x + node.w / 2}
              y={node.y + 46}
              textAnchor="middle"
              fill="#f8fafc"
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
        const color = on ? "#5eead4" : stroke[edge.kind];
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
              strokeWidth={on || edge.kind === "assembly" ? 1.8 : 1.35}
              strokeDasharray={dashed ? "6 4" : undefined}
              markerEnd={markerEnd}
              markerStart={edge.fromMarker === "diamond" ? "url(#diamond)" : undefined}
            />
            <text
              x={edge.labelAt[0]}
              y={edge.labelAt[1]}
              fill={on ? "#99f6e4" : "#94a3b8"}
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              textAnchor="middle"
              stroke="#0b1220"
              strokeWidth="4"
              paintOrder="stroke"
            >
              {edge.label}
            </text>
          </g>
        );
      })}

      <g fill="none" stroke="#2dd4bf" strokeWidth="1.7">
        <circle cx={ball.x} cy={ball.y + 22} r="7" />
        <path d={`M${ball.x} ${ball.y} V${ball.y + 15}`} />
        <path d={`M${socket.x - 12} ${socket.y} A12 12 0 0 1 ${socket.x + 12} ${socket.y}`} />
      </g>
    </svg>
  );
}
