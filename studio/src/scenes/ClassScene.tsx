import { ActionIcon, Anchor, Button, Group, Modal, SegmentedControl, Text, Tooltip } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconArrowLeft, IconX } from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import {
  classDiagramUrl,
  componentClasses,
  type ClassView,
} from "../classDiagrams";
import { OfficialComponentDiagram, officialComponents } from "../diagram/OfficialComponentDiagram";
import { ZoomViewport } from "../diagram/ZoomViewport";

type Props = {
  activeId: string;
  onSelect: (id: string) => void;
};

function ClassFigure({ view }: { view: ClassView }) {
  const src = classDiagramUrl(view.file);
  return (
    <img
      className="class-diagram-img"
      src={src}
      alt={`${view.title} class diagram`}
      draggable={false}
    />
  );
}

export function ClassScene({ activeId, onSelect }: Props) {
  const [opened, { open, close }] = useDisclosure(false);
  const selected = officialComponents.find((node) => node.id === activeId);
  const mapping = activeId ? componentClasses[activeId] : undefined;
  const views = mapping?.views ?? [];
  const [viewId, setViewId] = useState(views[0]?.id ?? "");
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (views.length && !views.some((view) => view.id === viewId)) {
      setViewId(views[0].id);
    }
  }, [viewId, views]);

  useEffect(() => {
    if (!activeId) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !opened) {
        onSelect("");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeId, onSelect, opened]);

  const current = useMemo(() => {
    return views.find((view) => view.id === viewId) ?? views[0];
  }, [viewId, views]);

  const selectComponent = (id: string) => {
    onSelect(id);
    const next = componentClasses[id]?.views[0]?.id;
    if (next) {
      setViewId(next);
    }
  };

  const goBack = () => onSelect("");

  if (!selected || !mapping || !current) {
    return (
      <div className="class-scene">
        <Group justify="space-between" align="center" mb="xs" gap="sm">
          <div>
            <Text fw={650}>Component diagram</Text>
            <Text size="sm" c="dimmed">
              Click a component to open its class diagram.
            </Text>
          </div>
        </Group>
        <div className="diagram-frame diagram-frame--canvas class-stage" dir="ltr">
          <ZoomViewport fit zoom={zoom} onZoomChange={setZoom}>
            <OfficialComponentDiagram onSelect={selectComponent} />
          </ZoomViewport>
        </div>
      </div>
    );
  }

  const figure = <ClassFigure view={current} />;

  return (
    <div className="class-scene">
      <Group justify="space-between" align="center" mb="xs" gap="sm" wrap="nowrap">
        <Group gap="sm" wrap="nowrap" className="class-heading">
          <Button
            variant="light"
            color="teal"
            leftSection={<IconArrowLeft size={16} />}
            onClick={goBack}
          >
            Back
          </Button>
          <div>
            <Text fw={650}>{selected.title}</Text>
            <Text size="sm" c="dimmed" lineClamp={1}>
              {mapping.summary}
            </Text>
          </div>
        </Group>
        <Group gap="xs" wrap="nowrap">
          {views.length > 1 ? (
            <SegmentedControl
              aria-label="Class diagram view"
              value={current.id}
              onChange={setViewId}
              size="xs"
              data={views.map((view) => ({ value: view.id, label: view.title }))}
            />
          ) : (
            <Text size="sm" c="dimmed">
              {current.title}
            </Text>
          )}
          <Anchor href={classDiagramUrl(current.file)} target="_blank" rel="noopener" size="sm">
            Open SVG
          </Anchor>
        </Group>
      </Group>

      <div className="diagram-frame diagram-frame--canvas class-stage class-diagram-frame" dir="ltr">
        <ZoomViewport key={`${activeId}-${current.id}`} fit zoom={zoom} onZoomChange={setZoom} onFullscreen={open}>
          {figure}
        </ZoomViewport>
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
              fit
              zoom={zoom}
              onZoomChange={setZoom}
              extra={
                <Tooltip label="Close">
                  <ActionIcon variant="subtle" color="gray" size="md" onClick={close} aria-label="Exit full screen">
                    <IconX size={18} />
                  </ActionIcon>
                </Tooltip>
              }
            >
              {figure}
            </ZoomViewport>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
