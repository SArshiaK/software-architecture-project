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
          kicker={`${index + 1} از ${decisions.length}`}
          title={item.title}
        />
        <Text dir="ltr" ff="monospace" size="sm" c="dimmed" pt={4}>
          {item.id}
        </Text>
      </Group>

      <nav className="adr-steps" aria-label="فهرست تصمیم‌ها">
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
          leftSection={<IconArrowRight size={14} />}
          disabled={index === 0}
          onClick={() => onIndex(index - 1)}
        >
          قبلی
        </Button>
        <Button
          color="teal"
          size="compact-sm"
          rightSection={<IconArrowLeft size={14} />}
          disabled={index === decisions.length - 1}
          onClick={() => onIndex(index + 1)}
        >
          بعدی
        </Button>
      </Group>

      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="md">
        <Paper p="lg" withBorder>
          <Field label="زمینه" paragraphs={item.context} />
        </Paper>
        <Paper p="lg" withBorder>
          <Field label="تصمیم" paragraphs={item.decision} />
        </Paper>
        <Paper p="lg" withBorder>
          <Field label="گزینهٔ ردشده" paragraphs={item.rejected} />
        </Paper>
        <Paper p="lg" withBorder>
          <Field label="پیامد" paragraphs={item.consequence} />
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
