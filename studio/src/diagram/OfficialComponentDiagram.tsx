import { useEffect, useRef } from "react";
import diagramMarkup from "../../../docs/phase-1/components.svg?raw";

export const officialComponents = [
  { id: "host", title: "Host App" },
  { id: "sdk", title: "Client SDK" },
  { id: "customer", title: "Customer API" },
  { id: "gateway", title: "API Gateway" },
  { id: "orch", title: "Orchestrator" },
  { id: "registry", title: "Device Registry" },
  { id: "auth", title: "Auth" },
  { id: "vault", title: "Secrets Vault" },
  { id: "queue", title: "Message Queue" },
  { id: "records", title: "Device Records" },
  { id: "status", title: "Status Store" },
  { id: "workers", title: "Workers" },
  { id: "campaign", title: "Campaign Expansion" },
  { id: "privacy", title: "Privacy Workflow" },
  { id: "retry", title: "Retry / DLQ" },
  { id: "android", title: "FCM Adapter" },
  { id: "contract", title: "IPushProvider" },
  { id: "ios", title: "APNs Adapter" },
  { id: "fcm", title: "FCM" },
  { id: "apns", title: "APNs" },
] as const;

const titles = Object.fromEntries(officialComponents.map((item) => [item.id, item.title]));
const markup = diagramMarkup.replace(/^<\?xml[^>]*>\s*/, "");

type Props = {
  onSelect: (id: string) => void;
};

export function OfficialComponentDiagram({ onSelect }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) {
      return;
    }
    const cleanups: Array<() => void> = [];
    root.querySelectorAll<SVGGElement>("g.node").forEach((node) => {
      const title = titles[node.id];
      if (!title) {
        return;
      }
      node.setAttribute("role", "button");
      node.setAttribute("tabindex", "0");
      node.setAttribute("aria-label", title);
      const activate = () => onSelect(node.id);
      const onClick = (event: Event) => {
        event.stopPropagation();
        activate();
      };
      const onKey = (event: KeyboardEvent) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activate();
        }
      };
      node.addEventListener("click", onClick);
      node.addEventListener("keydown", onKey);
      cleanups.push(() => {
        node.removeEventListener("click", onClick);
        node.removeEventListener("keydown", onKey);
      });
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [onSelect]);

  return (
    <div
      ref={ref}
      className="official-component-diagram"
      dir="ltr"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
