import { type ReactNode } from "react";
import { Stack, Text, Title } from "@mantine/core";

type Props = {
  kicker: ReactNode;
  title?: string;
};

export function PageHeader({ kicker, title }: Props) {
  return (
    <Stack gap={6}>
      <Text size="sm" c="dimmed">
        {kicker}
      </Text>
      {title ? (
        <Title order={2} fz={{ base: 20, sm: 24 }} fw={650} lh={1.35}>
          {title}
        </Title>
      ) : null}
    </Stack>
  );
}
