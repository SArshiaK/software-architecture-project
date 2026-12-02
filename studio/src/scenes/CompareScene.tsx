import { Badge, SimpleGrid, Stack, Text } from "@mantine/core";
import { options } from "../data";

export function CompareScene() {
  return (
    <Stack gap={40}>
      <div>
        <Text size="sm" c="dimmed">
          انتخاب معماری
        </Text>
        <Text mt={8} fz={28} fw={650} lh={1.3} maw={480}>
          مونولیت ماژولار برای این تیم و این مهلت.
        </Text>
      </div>

      <SimpleGrid cols={{ base: 1, xs: 2 }} spacing={48}>
        <OptionCard option={options.a} />
        <OptionCard option={options.b} />
      </SimpleGrid>
    </Stack>
  );
}

function OptionCard({
  option,
}: {
  option: (typeof options)["a"] | (typeof options)["b"];
}) {
  return (
    <Stack gap={16}>
      {option.chosen ? (
        <Badge color="teal">منتخب</Badge>
      ) : (
        <Badge variant="outline" color="gray">
          این نسخه نه
        </Badge>
      )}
      <Text fz={22} fw={650}>
        {option.title}
      </Text>
      <Text size="sm" lh={1.9} c="gray.3">
        {option.pitch}
      </Text>
      <Stack gap={8} mt={4}>
        {option.pros.map((item) => (
          <Text key={item} size="sm" lh={1.7}>
            + {item}
          </Text>
        ))}
        {option.cons.map((item) => (
          <Text key={item} size="sm" lh={1.7} c="dimmed">
            − {item}
          </Text>
        ))}
      </Stack>
    </Stack>
  );
}
