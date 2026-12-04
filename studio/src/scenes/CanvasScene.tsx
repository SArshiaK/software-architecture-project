import { ActionIcon, Anchor, Group, Modal, SegmentedControl, Tooltip } from "@mantine/core";
import { useState } from "react";
import { useDisclosure } from "@mantine/hooks";
import { IconX } from "@tabler/icons-react";
import diagramUrl from "../../../docs/phase-1/components.svg?url";
import { ArchitectureDiagram } from "../diagram/ArchitectureDiagram";
import { RelationshipLegend } from "../diagram/Legend";
import { ZoomViewport } from "../diagram/ZoomViewport";

type DiagramView = "detailed" | "overview";

type Props = {
  activeId: string;
  onSelect: (id: string) => void;
};

export function CanvasScene({ activeId, onSelect }: Props) {
  const [opened, { open, close }] = useDisclosure(false);

  const [view, setView] = useState<DiagramView>("detailed");
  const diagram = view === "detailed" ? (
    <img
      src={diagramUrl}
      alt="Component dependencies, provider interfaces, and notation legend"
      style={{ display: "block", width: "100%", height: "auto" }}
    />
  ) : (
    <ArchitectureDiagram selectedId={activeId} onSelect={onSelect} />
  );

  return (
    <div className="canvas-scene">
      <Group justify="space-between" mb="xs">
        <SegmentedControl<DiagramView>
          aria-label="Diagram view"
          value={view}
          onChange={setView}
          data={[
            { value: "detailed", label: "Detailed diagram" },
            { value: "overview", label: "Interactive overview" },
          ]}
        />
        <Anchor href={diagramUrl} target="_blank" rel="noopener" size="sm">
          Open detailed SVG
        </Anchor>
      </Group>
      <div className="diagram-frame diagram-frame--canvas" dir="ltr">
        <ZoomViewport key={view} fillWidth onFullscreen={open}>
          {diagram}
        </ZoomViewport>
        {view === "overview" && <RelationshipLegend />}
      </div>

      <Modal
        opened={opened}
        onClose={close}
        fullScreen
        withCloseButton={false}
        padding="sm"
        styles={{
          body: { height: "100%", display: "flex", flexDirection: "column" },
          content: { background: "var(--color-background)" },
        }}
      >
        <div className="diagram-frame diagram-frame-full" dir="ltr">
          {opened ? (
            <ZoomViewport
              fillWidth
              extra={
                <Tooltip label="Close">
                  <ActionIcon variant="subtle" color="gray" size="md" onClick={close} aria-label="Exit full screen">
                    <IconX size={18} />
                  </ActionIcon>
                </Tooltip>
              }
            >
              {diagram}
            </ZoomViewport>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
