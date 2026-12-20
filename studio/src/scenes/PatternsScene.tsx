import { Badge, Group, List, Paper, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { designPatterns, oodDecisions, phase2Traceability, rejectedPatterns } from "../phase2Data";
import { PageHeader } from "../ui/PageHeader";

export function PatternsScene() {
  return (
    <Stack gap="xl">
      <PageHeader
        kicker="Phase 2 · Object-oriented design"
        title="Design patterns, OOD decisions, and traceability"
      />

      <Stack gap="md">
        <Title order={3}>Selected design patterns</Title>
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
          {designPatterns.map((item) => (
            <Paper key={item.name} p="lg" withBorder radius={12}>
              <Stack gap={6}>
                <Group justify="space-between" gap="xs">
                  <Text fw={650}>{item.name}</Text>
                  <Badge variant="light" color="teal" dir="ltr">
                    {item.ref}
                  </Badge>
                </Group>
                <Text size="xs" ff="monospace" c="dimmed" dir="ltr">
                  {item.participants}
                </Text>
                <Text size="sm" lh={1.75}>
                  {item.rationale}
                </Text>
                <Text size="xs" c="dimmed" lh={1.6}>
                  Trade-off: {item.tradeoff}
                </Text>
              </Stack>
            </Paper>
          ))}
        </SimpleGrid>

        <Paper p="md" withBorder radius={12}>
          <Text fw={600} size="sm" mb={6}>
            Patterns intentionally not adopted
          </Text>
          <List size="sm" spacing={4}>
            {rejectedPatterns.map((item) => (
              <List.Item key={item}>{item}</List.Item>
            ))}
          </List>
        </Paper>
      </Stack>

      <Stack gap="md">
        <Title order={3}>Key OOD decisions</Title>
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
          {oodDecisions.map((item) => (
            <Paper key={item.title} p="lg" withBorder radius={12}>
              <Stack gap={6}>
                <Group justify="space-between" gap="xs" wrap="nowrap">
                  <Text fw={650}>{item.title}</Text>
                  <Badge variant="outline" color="gray" dir="ltr" style={{ flexShrink: 0 }}>
                    {item.ref}
                  </Badge>
                </Group>
                <Text size="sm" lh={1.75} c="dimmed">
                  {item.detail}
                </Text>
              </Stack>
            </Paper>
          ))}
        </SimpleGrid>
      </Stack>

      <Stack gap="md">
        <Title order={3}>Phase 0 and Phase 1 traceability</Title>
        <div style={{ overflowX: "auto" }}>
          <table className="metrics-table">
            <thead>
              <tr>
                <th>Backlog / F</th>
                <th>Contracts</th>
                <th>ADR / QA</th>
                <th>Owning classes and interfaces</th>
                <th>Diagram</th>
              </tr>
            </thead>
            <tbody>
              {phase2Traceability.map((row) => (
                <tr key={row.backlog}>
                  <td style={{ fontFamily: "monospace", whiteSpace: "nowrap" }}>{row.backlog}</td>
                  <td style={{ fontFamily: "monospace", whiteSpace: "nowrap" }}>{row.contracts}</td>
                  <td style={{ fontFamily: "monospace" }}>{row.adrQa}</td>
                  <td style={{ fontFamily: "monospace", fontSize: "0.82rem" }}>{row.classes}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{row.diagram}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Stack>
    </Stack>
  );
}
