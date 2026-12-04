import { ActionIcon, Modal, Tooltip } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconX } from "@tabler/icons-react";
import { ArchitectureDiagram } from "../diagram/ArchitectureDiagram";
import { RelationshipLegend } from "../diagram/Legend";
import { ZoomViewport } from "../diagram/ZoomViewport";

type Props = {
  activeId: string;
  onSelect: (id: string) => void;
};

export function CanvasScene({ activeId, onSelect }: Props) {
  const [opened, { open, close }] = useDisclosure(false);

  const diagram = <ArchitectureDiagram selectedId={activeId} onSelect={onSelect} />;

  return (
    <div className="canvas-scene">
      <div className="diagram-frame diagram-frame--canvas" dir="ltr">
        <ZoomViewport fillWidth onFullscreen={open}>
          {diagram}
        </ZoomViewport>
        <RelationshipLegend />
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
