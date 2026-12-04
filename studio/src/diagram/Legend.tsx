import { Group, Text } from "@mantine/core";
import { legend } from "./model";

export function RelationshipLegend() {
  return (
    <div className="legend-bar">
      {legend.map((item) => (
        <Group key={item.kind} gap={8} wrap="nowrap">
          <LegendMark kind={item.kind} />
          <Text size="xs" c="dimmed">
            {item.title}
          </Text>
        </Group>
      ))}
    </div>
  );
}

function LegendMark({ kind }: { kind: string }) {
  if (kind === "composition") {
    return (
      <svg width="56" height="14" aria-hidden>
        <path d="M1,7 L8,2 L15,7 L8,12 Z" fill="var(--diagram-composition)" />
        <path d="M15 7 H54" stroke="var(--diagram-composition)" />
      </svg>
    );
  }
  if (kind === "association") {
    return (
      <svg width="56" height="14" aria-hidden>
        <path d="M2 7 H54" stroke="var(--diagram-edge)" />
      </svg>
    );
  }
  if (kind === "dependency") {
    return (
      <svg width="56" height="14" aria-hidden>
        <path d="M2 7 H46" stroke="var(--diagram-edge)" strokeDasharray="5 3" />
        <path d="M46 3 L54 7 L46 11" fill="none" stroke="var(--diagram-edge)" />
      </svg>
    );
  }
  return (
    <svg width="56" height="14" aria-hidden>
      <path d="M2 7 H44" stroke="var(--diagram-signal)" strokeDasharray="5 3" />
      <path d="M44 2 L54 7 L44 12 Z" fill="var(--diagram-halo)" stroke="var(--diagram-signal)" />
    </svg>
  );
}
