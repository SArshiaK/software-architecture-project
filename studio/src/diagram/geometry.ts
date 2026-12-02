import { type DiagramNode, type Side } from "./model";

export function boxPort(node: DiagramNode, side: Side, t = 0.5) {
  const x = node.x;
  const y = node.y;
  const w = node.w;
  const h = node.h;
  if (side === "left") return { x, y: y + h * t };
  if (side === "right") return { x: x + w, y: y + h * t };
  if (side === "top") return { x: x + w * t, y };
  return { x: x + w * t, y: y + h };
}

export function orthoPath(
  start: { x: number; y: number },
  end: { x: number; y: number },
  via: [number, number][] = [],
) {
  const points = [start, ...via.map(([x, y]) => ({ x, y })), end];
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"}${round(point.x)} ${round(point.y)}`)
    .join(" ");
}

function round(value: number) {
  return Math.round(value * 10) / 10;
}
