import { createTheme } from "@mantine/core";

export const theme = createTheme({
  fontFamily: "Vazirmatn, Tahoma, sans-serif",
  fontFamilyMonospace: "IBM Plex Mono, ui-monospace, monospace",
  headings: { fontFamily: "Vazirmatn, Tahoma, sans-serif", fontWeight: "650" },
  primaryColor: "teal",
  defaultRadius: "md",
  cursorType: "pointer",
  colors: {
    dark: [
      "#f8fafc",
      "#e2e8f0",
      "#94a3b8",
      "#64748b",
      "#334155",
      "#1e293b",
      "#192134",
      "#10192e",
      "#0f172a",
      "#020617",
    ],
  },
});
