import type { ReactNode } from "react";
import { MermaidDiagram } from "./MermaidDiagram";
import { ZoomViewport } from "./ZoomViewport";

type Props = {
  onFullscreen?: () => void;
  extra?: ReactNode;
};

export function MermaidViewport({ onFullscreen, extra }: Props) {
  return (
    <ZoomViewport onFullscreen={onFullscreen} extra={extra}>
      <MermaidDiagram />
    </ZoomViewport>
  );
}
