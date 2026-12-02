import { NavLink, Stack, Text } from "@mantine/core";
import { parts } from "../data";

type Props = {
  activeId: string;
  onSelect: (id: string) => void;
};

export function PartsScene({ activeId, onSelect }: Props) {
  const active = parts.find((part) => part.id === activeId) ?? parts[0];

  return (
    <div className="scene-split">
      <Stack gap={4}>
        {parts.map((part) => (
          <NavLink
            key={part.id}
            component="button"
            label={part.title}
            active={part.id === active.id}
            onClick={() => onSelect(part.id)}
            variant="subtle"
          />
        ))}
      </Stack>

      <Stack gap="lg" maw={520} pt={8}>
        <Text size="sm" c="dimmed">
          یک مولفه در هر لحظه
        </Text>
        <Text fz={28} fw={650} lh={1.3}>
          {active.title}
        </Text>
        <Text lh={1.9}>{active.job}</Text>
        <Text size="sm" c="dimmed">
          وابسته به {active.depends}
        </Text>
        <Text size="sm" c="teal.4">
          {active.qa}
        </Text>
      </Stack>
    </div>
  );
}
