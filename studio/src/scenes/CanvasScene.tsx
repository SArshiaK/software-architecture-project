import { Group, Stack, Text } from "@mantine/core";
import { ArchitectureDiagram } from "../diagram/ArchitectureDiagram";
import { legend, nodeCopy } from "../diagram/model";

type Props = {
  activeId: string;
  onSelect: (id: string) => void;
};

export function CanvasScene({ activeId, onSelect }: Props) {
  const selected = nodeCopy[activeId];

  return (
    <Stack gap="md">
      <div>
        <Text size="sm" c="dimmed">
          UML Component Diagram
        </Text>
        <Text fz={22} fw={650}>
          نمودار مولفه
        </Text>
      </div>

      <div dir="ltr" style={{ border: "1px solid rgba(255,255,255,0.08)", background: "#0b1220" }}>
        <ArchitectureDiagram selectedId={activeId} onSelect={onSelect} />
      </div>

      <Group gap={24} wrap="wrap">
        {legend.map((item) => (
          <Group key={item.kind} gap={8} wrap="nowrap">
            <LegendMark kind={item.kind} />
            <Text size="xs">
              {item.title}
            </Text>
          </Group>
        ))}
      </Group>

      {selected ? (
        <Text size="sm" maw={720} lh={1.8}>
          <Text span fw={650}>
            {selected.title}
            {". "}
          </Text>
          {selected.body} {selected.rel}
        </Text>
      ) : (
        <Text size="sm" c="dimmed">
          روی هر مولفه کلیک کنید تا نوع رابطهٔ متصل به آن مشخص شود.
        </Text>
      )}
    </Stack>
  );
}

function LegendMark({ kind }: { kind: string }) {
  if (kind === "composition") {
    return (
      <svg width="56" height="14" aria-hidden>
        <path d="M1,7 L8,2 L15,7 L8,12 Z" fill="#e2e8f0" />
        <path d="M15 7 H54" stroke="#e2e8f0" />
      </svg>
    );
  }
  if (kind === "association") {
    return (
      <svg width="56" height="14" aria-hidden>
        <path d="M2 7 H54" stroke="#94a3b8" />
      </svg>
    );
  }
  if (kind === "dependency") {
    return (
      <svg width="56" height="14" aria-hidden>
        <path d="M2 7 H46" stroke="#94a3b8" strokeDasharray="5 3" />
        <path d="M46 3 L54 7 L46 11" fill="none" stroke="#94a3b8" />
      </svg>
    );
  }
  if (kind === "assembly") {
    return (
      <svg width="56" height="14" aria-hidden>
        <path d="M2 7 H20" stroke="#2dd4bf" />
        <circle cx="26" cy="7" r="5" fill="none" stroke="#2dd4bf" />
        <path d="M36 2 A6 6 0 0 1 36 12" fill="none" stroke="#2dd4bf" />
        <path d="M36 7 H54" stroke="#2dd4bf" />
      </svg>
    );
  }
  return (
    <svg width="56" height="14" aria-hidden>
      <path d="M2 7 H44" stroke="#5eead4" strokeDasharray="5 3" />
      <path d="M44 2 L54 7 L44 12 Z" fill="#0f172a" stroke="#5eead4" />
    </svg>
  );
}
