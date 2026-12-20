import { useState } from "react";
import {
  AppShell,
  Burger,
  Group,
  NavLink,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import {
  IconCode,
  IconGitCompare,
  IconHierarchy2,
  IconListDetails,
  IconPuzzle,
  IconRoute,
  IconTopologyStar3,
} from "@tabler/icons-react";
import { type Room } from "./data";
import { CanvasScene } from "./scenes/CanvasScene";
import { ClassScene } from "./scenes/ClassScene";
import { CompareScene } from "./scenes/CompareScene";
import { DecisionsScene } from "./scenes/DecisionsScene";
import { MermaidScene } from "./scenes/MermaidScene";
import { PartsScene } from "./scenes/PartsScene";
import { PatternsScene } from "./scenes/PatternsScene";
import { ThemeToggle } from "./ui/ThemeToggle";

type RoomEntry = { id: Room; label: string; detail: string; icon: typeof IconRoute; phase: 1 | 2 };

const rooms: RoomEntry[] = [
  { id: "canvas", label: "Component diagram", detail: "Detailed view and overview", icon: IconRoute, phase: 1 },
  { id: "mermaid", label: "Mermaid", detail: "Text-based overview", icon: IconCode, phase: 1 },
  { id: "compare", label: "Architecture options", detail: "Trade-offs", icon: IconGitCompare, phase: 1 },
  { id: "parts", label: "Components", detail: "Component responsibilities", icon: IconTopologyStar3, phase: 1 },
  { id: "decisions", label: "Decisions", detail: "Architecture decision records", icon: IconListDetails, phase: 1 },
  { id: "classes", label: "Class diagrams", detail: "Click a component to inspect", icon: IconHierarchy2, phase: 2 },
  { id: "patterns", label: "Patterns & OOD", detail: "Design patterns and traceability", icon: IconPuzzle, phase: 2 },
];

export default function App() {
  const [opened, { toggle, close }] = useDisclosure(true);
  const isMobile = useMediaQuery("(max-width: 48em)");
  const [room, setRoom] = useState<Room>("classes");
  const [stageId, setStageId] = useState("");
  const [partId, setPartId] = useState("host");
  const [decisionIndex, setDecisionIndex] = useState(0);
  const [classId, setClassId] = useState("");
  const current = rooms.find((item) => item.id === room) ?? rooms[0];
  const phase1Rooms = rooms.filter((item) => item.phase === 1);
  const phase2Rooms = rooms.filter((item) => item.phase === 2);

  return (
    <AppShell
      layout="alt"
      h="100dvh"
      padding={{ base: "md", sm: "lg" }}
      header={{ height: 56 }}
      navbar={{
        width: 280,
        breakpoint: "sm",
        collapsed: { mobile: !opened, desktop: !opened },
      }}
    >
      <AppShell.Header px="lg">
        <Group h="100%" justify="space-between">
          <Group gap="sm">
            <Tooltip label={opened ? "Close menu" : "Open menu"} position="bottom">
              <Burger
                opened={opened}
                onClick={toggle}
                size="sm"
                aria-label={opened ? "Close menu" : "Open menu"}
              />
            </Tooltip>
            <div>
              <Text size="sm" c="dimmed">
                Software Architecture · Phase {current.phase}
              </Text>
              <Text fw={650}>{current.label}</Text>
            </div>
          </Group>
          <ThemeToggle />
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <AppShell.Section mb="md">
          <Text fw={650} px="sm">
            Architecture Studio
          </Text>
        </AppShell.Section>
        <AppShell.Section grow>
          <Stack gap={4}>
            <Text size="xs" fw={600} c="dimmed" px="sm" mt={2}>
              Phase 2 · Class Design
            </Text>
            {phase2Rooms.map((item) => (
              <NavLink
                key={item.id}
                component="button"
                label={item.label}
                description={item.detail}
                leftSection={<item.icon size={18} />}
                active={room === item.id}
                color="teal"
                onClick={() => {
                  setRoom(item.id);
                  if (isMobile) {
                    close();
                  }
                }}
              />
            ))}
            <Text size="xs" fw={600} c="dimmed" px="sm" mt="md">
              Phase 1 · Architecture
            </Text>
            {phase1Rooms.map((item) => (
              <NavLink
                key={item.id}
                component="button"
                label={item.label}
                description={item.detail}
                leftSection={<item.icon size={18} />}
                active={room === item.id}
                color="teal"
                onClick={() => {
                  setRoom(item.id);
                  if (isMobile) {
                    close();
                  }
                }}
              />
            ))}
          </Stack>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main style={{ containerType: "inline-size" }}>
        {room === "canvas" ? (
          <CanvasScene activeId={stageId} onSelect={setStageId} />
        ) : null}
        {room === "mermaid" ? <MermaidScene /> : null}
        {room === "compare" ? <CompareScene /> : null}
        {room === "parts" ? (
          <PartsScene activeId={partId} onSelect={setPartId} />
        ) : null}
        {room === "decisions" ? (
          <DecisionsScene index={decisionIndex} onIndex={setDecisionIndex} />
        ) : null}
        {room === "classes" ? (
          <ClassScene
            activeId={classId}
            onSelect={(id) => {
              setClassId(id);
              if (id) {
                close();
              }
            }}
          />
        ) : null}
        {room === "patterns" ? <PatternsScene /> : null}
      </AppShell.Main>
    </AppShell>
  );
}
