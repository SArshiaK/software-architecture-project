import { useEffect, useId, useState } from "react";
import { useComputedColorScheme } from "@mantine/core";
import mermaid from "mermaid";
import { architectureMermaid } from "./mermaidSource";

const lightTheme = {
  darkMode: false,
  background: "#FFFFFF",
  primaryColor: "#F8FAFC",
  primaryTextColor: "#0F172A",
  primaryBorderColor: "#1E3A5F",
  lineColor: "#334155",
  secondaryColor: "#ECFDF5",
  tertiaryColor: "#E2E8F0",
  mainBkg: "#F8FAFC",
  nodeBorder: "#1E3A5F",
  clusterBkg: "#F1F5F9",
  clusterBorder: "#1E3A5F",
  titleColor: "#1E3A5F",
  edgeLabelBackground: "#FFFFFF",
  tertiaryTextColor: "#0F172A",
  fontFamily: "Inter, sans-serif",
};

const darkTheme = {
  darkMode: true,
  background: "#0b1220",
  primaryColor: "#192134",
  primaryTextColor: "#F8FAFC",
  primaryBorderColor: "rgba(255,255,255,0.18)",
  lineColor: "#94A3B8",
  secondaryColor: "#10192E",
  tertiaryColor: "#0F172A",
  mainBkg: "#192134",
  nodeBorder: "rgba(255,255,255,0.18)",
  clusterBkg: "#10192E",
  clusterBorder: "#1E3A5F",
  titleColor: "#5EEAD4",
  edgeLabelBackground: "#0b1220",
  tertiaryTextColor: "#F8FAFC",
  fontFamily: "Inter, sans-serif",
};

type Props = {
  source?: string;
};

export function MermaidDiagram({ source = architectureMermaid }: Props) {
  const scheme = useComputedColorScheme("dark");
  const renderId = useId().replace(/:/g, "");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    mermaid.initialize({
      startOnLoad: false,
      theme: scheme === "dark" ? "dark" : "base",
      securityLevel: "strict",
      themeVariables: scheme === "dark" ? darkTheme : lightTheme,
    });
    mermaid
      .render(`uml-${renderId}-${scheme}`, source)
      .then((result) => {
        if (!cancelled) {
          setSvg(result.svg);
          setError("");
        }
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Mermaid render failed");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [renderId, scheme, source]);

  if (error) {
    return <pre style={{ color: "#B91C1C", whiteSpace: "pre-wrap" }}>{error}</pre>;
  }

  return (
    <div
      className="mermaid-fit"
      dir="ltr"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
