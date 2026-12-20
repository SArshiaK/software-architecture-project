import type { ReactNode } from "react";
import { MermaidDiagram } from "./MermaidDiagram";
import { ZoomViewport } from "./ZoomViewport";

type Props = {
  source?: string;
  onFullscreen?: () => void;
  extra?: ReactNode;
};

export function MermaidViewport({ source, onFullscreen, extra }: Props) {
  return (
    <ZoomViewport onFullscreen={onFullscreen} extra={extra}>
      <MermaidDiagram source={source} />
    </ZoomViewport>
  );
}
