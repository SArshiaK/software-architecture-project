import { createTheme } from "@mantine/core";

export const theme = createTheme({
  fontFamily: "Vazirmatn, Inter, Tahoma, sans-serif",
  fontFamilyMonospace: "IBM Plex Mono, ui-monospace, monospace",
  headings: { fontFamily: "Vazirmatn, Inter, Tahoma, sans-serif", fontWeight: "650" },
  primaryColor: "teal",
  defaultRadius: 8,
  cursorType: "pointer",
  white: "#FFFFFF",
  black: "#0F172A",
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
    teal: [
      "#ECFDF5",
      "#D1FAE5",
      "#A7F3D0",
      "#6EE7B7",
      "#34D399",
      "#10B981",
      "#059669",
      "#047857",
      "#065F46",
      "#064E3B",
    ],
  },
  components: {
    AppShell: {
      styles: {
        header: {
          background: "var(--app-header)",
          borderBottom: "1px solid var(--color-border)",
        },
        navbar: {
          background: "var(--app-navbar)",
          borderInlineStart: "1px solid var(--color-border)",
        },
        main: {
          background: "var(--color-background)",
          overflow: "auto",
        },
      },
    },
    NavLink: {
      defaultProps: {
        color: "teal",
      },
      styles: {
        root: {
          borderRadius: 8,
          transition: "background-color 180ms ease, color 180ms ease",
        },
      },
    },
    Button: {
      defaultProps: {
        radius: 8,
      },
    },
    Paper: {
      defaultProps: {
        radius: 12,
      },
    },
  },
});
