import { Badge, SimpleGrid, Stack, Text } from "@mantine/core";
import { metrics, options } from "../data";
import { PageHeader } from "../ui/PageHeader";

export function CompareScene() {
  return (
    <Stack gap="lg">
      <PageHeader kicker="Architecture options" title="Modular monolith and microservices" />

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        <OptionCard option={options.a} />
        <OptionCard option={options.b} />
      </SimpleGrid>

      <table className="metrics-table">
        <thead>
          <tr>
            <th>Criterion</th>
            <th>{options.a.title}</th>
            <th>{options.b.title}</th>
          </tr>
        </thead>
        <tbody>
          {metrics.map((row) => (
            <tr key={row.name}>
              <td>{row.name}</td>
              <td>{row.a}</td>
              <td>{row.b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Stack>
  );
}

function OptionCard({
  option,
}: {
  option: (typeof options)["a"] | (typeof options)["b"];
}) {
  return (
    <Stack gap="md" p="lg" className={option.chosen ? "option-card is-chosen" : "option-card"}>
      {option.chosen ? (
        <Badge color="teal" variant="filled">
          Selected
        </Badge>
      ) : (
        <Badge variant="outline" color="gray">
          Alternative
        </Badge>
      )}
      <Text fz={20} fw={650} lh={1.4}>
        {option.title}
      </Text>
      <Text size="sm" lh={1.9} c="dimmed">
        {option.pitch}
      </Text>
      <Stack gap={6} mt={4}>
        <Text size="xs" c="dimmed">
          Advantages
        </Text>
        {option.pros.map((item) => (
          <Text key={item} size="sm" lh={1.7}>
            {item}
          </Text>
        ))}
      </Stack>
      <Stack gap={6}>
        <Text size="xs" c="dimmed">
          Trade-offs
        </Text>
        {option.cons.map((item) => (
          <Text key={item} size="sm" lh={1.7} c="dimmed">
            {item}
          </Text>
        ))}
      </Stack>
    </Stack>
  );
}
