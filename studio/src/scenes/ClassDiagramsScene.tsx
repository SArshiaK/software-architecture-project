import { useState } from "react";
import {
  Accordion,
  ActionIcon,
  Anchor,
  Badge,
  Button,
  Code,
  Group,
  Modal,
  SegmentedControl,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconX } from "@tabler/icons-react";
import { classDiagramAssets, type ClassDiagramId } from "../diagram/classDiagramSources";
import { MermaidViewport } from "../diagram/MermaidViewport";
import { ZoomViewport } from "../diagram/ZoomViewport";

type ViewMode = "svg" | "mermaid";

type Props = {
  activeId: ClassDiagramId;
  onSelect: (id: ClassDiagramId) => void;
};

export function ClassDiagramsScene({ activeId, onSelect }: Props) {
  const [mode, setMode] = useState<ViewMode>("svg");
  const [opened, { open, close }] = useDisclosure(false);
  const current = classDiagramAssets.find((item) => item.id === activeId) ?? classDiagramAssets[0];

  const viewer =
    mode === "svg" ? (
      <ZoomViewport key={`svg-${current.id}`} fillWidth onFullscreen={open}>
        <img
          src={current.svgUrl}
          alt={current.title}
          style={{ display: "block", width: "100%", height: "auto" }}
        />
      </ZoomViewport>
    ) : (
      <MermaidViewport key={`mmd-${current.id}`} source={current.mermaid} onFullscreen={open} />
    );

  return (
    <Stack gap="sm">
      <Group gap={6} wrap="wrap">
        {classDiagramAssets.map((item) => (
          <Button
            key={item.id}
            size="compact-sm"
            radius="xl"
            color="teal"
            variant={item.id === current.id ? "filled" : "light"}
            onClick={() => onSelect(item.id)}
          >
            {item.shortLabel}
          </Button>
        ))}
      </Group>

      <Group justify="space-between" align="center" wrap="wrap" gap="xs">
        <Group gap="xs" wrap="wrap">
          <Text fw={650}>{current.title}</Text>
          <Badge variant="light" color="teal" dir="ltr">
            {current.contracts}
          </Badge>
        </Group>
        <Group gap="sm">
          <SegmentedControl<ViewMode>
            aria-label="Class diagram mode"
            value={mode}
            onChange={setMode}
            data={[
              { value: "svg", label: "Fixed SVG" },
              { value: "mermaid", label: "Live Mermaid" },
            ]}
          />
          <Anchor href={current.svgUrl} target="_blank" rel="noopener" size="sm">
            Open SVG
          </Anchor>
        </Group>
      </Group>

      <Text size="sm" c="dimmed">
        {current.summary}
      </Text>

      <div className="diagram-frame diagram-frame--canvas" dir="ltr">
        {viewer}
      </div>

      <Accordion variant="separated" radius={12}>
        <Accordion.Item value="source">
          <Accordion.Control>Mermaid source ({current.id})</Accordion.Control>
          <Accordion.Panel>
            <Code block dir="ltr" style={{ whiteSpace: "pre", overflow: "auto" }}>
              {current.mermaid}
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
            mode === "svg" ? (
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
                <img
                  src={current.svgUrl}
                  alt={current.title}
                  style={{ display: "block", width: "100%", height: "auto" }}
                />
              </ZoomViewport>
            ) : (
              <MermaidViewport
                source={current.mermaid}
                extra={
                  <Tooltip label="Close">
                    <ActionIcon variant="subtle" color="gray" size="md" onClick={close} aria-label="Exit full screen">
                      <IconX size={18} />
                    </ActionIcon>
                  </Tooltip>
                }
              />
            )
          ) : null}
        </div>
      </Modal>
    </Stack>
  );
}
