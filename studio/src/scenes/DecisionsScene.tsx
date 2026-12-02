import { Button, Group, Stack, Text } from "@mantine/core";
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import { decisions } from "../data";

type Props = {
  index: number;
  onIndex: (index: number) => void;
};

export function DecisionsScene({ index, onIndex }: Props) {
  const item = decisions[index];

  return (
    <Stack justify="space-between" h="100%" maw={640}>
      <Stack gap={28}>
        <Text size="sm" c="teal.4">
          <span dir="ltr">{item.id}</span>
          {"  ·  "}
          {index + 1} از {decisions.length}
        </Text>
        <Text fz={32} fw={650} lh={1.3}>
          {item.title}
        </Text>
        <Field label="زمینه" text={item.context} />
        <Field label="تصمیم" text={item.decision} />
        <Field label="پیامد" text={item.consequence} />
      </Stack>

      <Group>
        <Button
          variant="default"
          leftSection={<IconArrowRight size={16} />}
          disabled={index === 0}
          onClick={() => onIndex(index - 1)}
        >
          قبلی
        </Button>
        <Button
          variant="light"
          rightSection={<IconArrowLeft size={16} />}
          disabled={index === decisions.length - 1}
          onClick={() => onIndex(index + 1)}
        >
          بعدی
        </Button>
      </Group>
    </Stack>
  );
}

function Field({ label, text }: { label: string; text: string }) {
  return (
    <Stack gap={6}>
      <Text size="sm" c="dimmed">
        {label}
      </Text>
      <Text lh={1.9}>{text}</Text>
    </Stack>
  );
}
