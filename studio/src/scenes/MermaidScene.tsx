import { Accordion, ActionIcon, Code, Modal, Stack, Tooltip } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconX } from "@tabler/icons-react";
import { RelationshipLegend } from "../diagram/Legend";
import { architectureMermaid } from "../diagram/mermaidSource";
import { MermaidViewport } from "../diagram/MermaidViewport";

export function MermaidScene() {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <Stack gap="md">
      <div className="diagram-frame diagram-frame--canvas" dir="ltr">
        <MermaidViewport onFullscreen={open} />
        <RelationshipLegend />
      </div>

      <Accordion variant="separated" radius={12}>
        <Accordion.Item value="source">
          <Accordion.Control>Mermaid source</Accordion.Control>
          <Accordion.Panel>
            <Code block dir="ltr" style={{ whiteSpace: "pre", overflow: "auto" }}>
              {architectureMermaid}
            </Code>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>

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
            <MermaidViewport
              extra={
                <Tooltip label="Close">
                  <ActionIcon variant="subtle" color="gray" size="md" onClick={close} aria-label="Exit full screen">
                    <IconX size={18} />
                  </ActionIcon>
                </Tooltip>
              }
            />
          ) : null}
        </div>
      </Modal>
    </Stack>
  );
}
