import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ColorSchemeScript, DirectionProvider, MantineProvider } from "@mantine/core";
import "@mantine/core/styles.css";
import { theme } from "./theme";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ColorSchemeScript defaultColorScheme="dark" />
    <DirectionProvider initialDirection="rtl">
      <MantineProvider theme={theme} defaultColorScheme="dark">
        <App />
      </MantineProvider>
    </DirectionProvider>
  </StrictMode>,
);
