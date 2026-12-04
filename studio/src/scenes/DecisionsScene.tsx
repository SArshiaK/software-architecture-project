import { Button, Group, Paper, SimpleGrid, Stack, Text } from "@mantine/core";
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import { decisions } from "../data";
import { PageHeader } from "../ui/PageHeader";

type Props = {
  index: number;
  onIndex: (index: number) => void;
};

export function DecisionsScene({ index, onIndex }: Props) {
  const item = decisions[index];

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-start" wrap="wrap" gap="sm">
        <PageHeader
          kicker={`${index + 1} of ${decisions.length}`}
          title={item.title}
        />
        <Text dir="ltr" ff="monospace" size="sm" c="dimmed" pt={4}>
          {item.id}
        </Text>
      </Group>

      <nav className="adr-steps" aria-label="Decision list">
        {decisions.map((decision, step) => (
          <Button
            key={decision.id}
            size="compact-sm"
            radius="xl"
            variant={step === index ? "filled" : "light"}
            color="teal"
            dir="ltr"
            onClick={() => onIndex(step)}
          >
            {decision.id}
          </Button>
        ))}
      </nav>
      <Group gap="xs">
        <Button
          variant="default"
          size="compact-sm"
          leftSection={<IconArrowLeft size={14} />}
          disabled={index === 0}
          onClick={() => onIndex(index - 1)}
        >
          Previous
        </Button>
        <Button
          color="teal"
          size="compact-sm"
          rightSection={<IconArrowRight size={14} />}
          disabled={index === decisions.length - 1}
          onClick={() => onIndex(index + 1)}
        >
          Next
        </Button>
      </Group>

      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="md">
        <Paper p="lg" withBorder>
          <Field label="Context" paragraphs={item.context} />
        </Paper>
        <Paper p="lg" withBorder>
          <Field label="Decision" paragraphs={item.decision} />
        </Paper>
        <Paper p="lg" withBorder>
          <Field label="Alternative" paragraphs={item.rejected} />
        </Paper>
        <Paper p="lg" withBorder>
          <Field label="Consequences" paragraphs={item.consequence} />
        </Paper>
      </SimpleGrid>
    </Stack>
  );
}

function Field({ label, paragraphs }: { label: string; paragraphs: readonly string[] }) {
  return (
    <Stack gap={8}>
      <Text size="sm" c="dimmed" ta="start">
        {label}
      </Text>
      {paragraphs.map((paragraph, index) => (
        <Text key={index} lh={1.95} ta="start">
          {paragraph}
        </Text>
      ))}
    </Stack>
  );
}
