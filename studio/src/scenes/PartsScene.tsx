import { Button, Paper, Stack, Text } from "@mantine/core";
import { parts } from "../data";
import { PageHeader } from "../ui/PageHeader";

type Props = {
  activeId: string;
  onSelect: (id: string) => void;
};

export function PartsScene({ activeId, onSelect }: Props) {
  const active = parts.find((part) => part.id === activeId) ?? parts[0];

  return (
    <Stack gap="md">
      <PageHeader kicker={`${parts.length} components`} title={active.title} />

      <nav className="parts-nav" aria-label="Component list">
        {parts.map((part) => (
          <Button
            key={part.id}
            size="compact-sm"
            radius="xl"
            variant={part.id === active.id ? "filled" : "light"}
            color="teal"
            onClick={() => onSelect(part.id)}
          >
            {part.title}
          </Button>
        ))}
      </nav>

      <Paper p="lg" withBorder>
        <Stack gap="lg">
          <Stack gap="md">
            {active.job.map((paragraph, index) => (
              <Text key={index} lh={1.95}>
                {paragraph}
              </Text>
            ))}
          </Stack>
          <Text size="sm" c="dimmed">
            Dependencies: {active.depends}
          </Text>
          <Text className="parts-qa">{active.qa}</Text>
        </Stack>
      </Paper>
    </Stack>
  );
}
