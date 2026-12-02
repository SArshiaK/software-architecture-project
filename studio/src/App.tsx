import { useState } from "react";
import {
  AppShell,
  Burger,
  Group,
  NavLink,
  Stack,
  Text,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconGitCompare,
  IconListDetails,
  IconRoute,
  IconTopologyStar3,
} from "@tabler/icons-react";
import { type Room } from "./data";
import { CanvasScene } from "./scenes/CanvasScene";
import { CompareScene } from "./scenes/CompareScene";
import { DecisionsScene } from "./scenes/DecisionsScene";
import { PartsScene } from "./scenes/PartsScene";

const rooms: { id: Room; label: string; detail: string; icon: typeof IconRoute }[] = [
  { id: "canvas", label: "نمودار مولفه", detail: "UML با روابط", icon: IconRoute },
  { id: "compare", label: "دو گزینه", detail: "مزایا و معایب", icon: IconGitCompare },
  { id: "parts", label: "مولفه‌ها", detail: "مسئولیت هر قطعه", icon: IconTopologyStar3 },
  { id: "decisions", label: "تصمیم‌ها", detail: "شش ADR", icon: IconListDetails },
];

export default function App() {
  const [opened, { toggle, close }] = useDisclosure();
  const [room, setRoom] = useState<Room>("canvas");
  const [stageId, setStageId] = useState("");
  const [partId, setPartId] = useState("sdk");
  const [decisionIndex, setDecisionIndex] = useState(0);
  const current = rooms.find((item) => item.id === room) ?? rooms[0];

  return (
    <AppShell
      layout="alt"
      padding="xl"
      header={{ height: 64 }}
      navbar={{ width: 280, breakpoint: "sm", collapsed: { mobile: !opened } }}
    >
      <AppShell.Header px="lg">
        <Group h="100%" justify="space-between">
          <Group gap="sm">
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <div>
              <Text size="sm" c="dimmed">
                فاز اول · معماری نرم‌افزار
              </Text>
              <Text fw={650}>{current.label}</Text>
            </div>
          </Group>
          <Text size="sm" c="dimmed" visibleFrom="md">
            عرفان آجورلو · متین قنبری · امیرمحمد کهفی
          </Text>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <AppShell.Section>
          <Text px="sm" mb="lg" fw={650}>
            استودیوی معماری
          </Text>
        </AppShell.Section>
        <AppShell.Section grow>
          <Stack gap={4}>
            {rooms.map((item) => (
              <NavLink
                key={item.id}
                component="button"
                label={item.label}
                description={item.detail}
                leftSection={<item.icon size={18} />}
                active={room === item.id}
                onClick={() => {
                  setRoom(item.id);
                  close();
                }}
              />
            ))}
          </Stack>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main>
        {room === "canvas" ? (
          <CanvasScene activeId={stageId} onSelect={setStageId} />
        ) : null}
        {room === "compare" ? <CompareScene /> : null}
        {room === "parts" ? (
          <PartsScene activeId={partId} onSelect={setPartId} />
        ) : null}
        {room === "decisions" ? (
          <DecisionsScene index={decisionIndex} onIndex={setDecisionIndex} />
        ) : null}
      </AppShell.Main>
    </AppShell>
  );
}
