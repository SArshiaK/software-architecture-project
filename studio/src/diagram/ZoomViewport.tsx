import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ActionIcon, Group, Text, Tooltip } from "@mantine/core";
import { IconMaximize, IconMinus, IconPlus, IconZoomReset } from "@tabler/icons-react";

const minZoom = 0.5;
const maxZoom = 3;
const step = 0.25;

type Props = {
  children: ReactNode;
  onFullscreen?: () => void;
  extra?: ReactNode;
  fillWidth?: boolean;
};

export function ZoomViewport({ children, onFullscreen, extra, fillWidth }: Props) {
  const [zoom, setZoom] = useState(1);
  const innerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  const clamp = (value: number) => Math.min(maxZoom, Math.max(minZoom, Math.round(value * 100) / 100));

  const setClamped = useCallback((next: number | ((current: number) => number)) => {
    setZoom((current) => clamp(typeof next === "function" ? next(current) : next));
  }, []);

  useEffect(() => {
    const inner = innerRef.current;
    const scroller = scrollRef.current;
    if (!inner || !scroller) {
      return;
    }
    const update = () => {
      if (fillWidth) {
        const w = scroller.clientWidth;
        setBox({ w, h: inner.scrollHeight });
        return;
      }
      setBox({ w: inner.scrollWidth, h: inner.scrollHeight });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(inner);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [fillWidth]);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) {
      return;
    }
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) {
        return;
      }
      event.preventDefault();
      const direction = event.deltaY > 0 ? -step : step;
      setClamped((current) => current + direction);
    };
    scroller.addEventListener("wheel", onWheel, { passive: false });
    return () => scroller.removeEventListener("wheel", onWheel);
  }, [setClamped]);

  return (
    <div className="zoom-viewport">
      <Group className="zoom-toolbar" gap={6} wrap="nowrap">
        <Tooltip label="کوچک‌نمایی">
          <ActionIcon
            variant="filled"
            color="teal"
            size="md"
            aria-label="کوچک‌نمایی"
            onClick={() => setClamped((current) => current - step)}
            disabled={zoom <= minZoom}
          >
            <IconMinus size={16} />
          </ActionIcon>
        </Tooltip>
        <Text size="xs" w={40} ta="center" ff="monospace">
          {Math.round(zoom * 100)}%
        </Text>
        <Tooltip label="بزرگ‌نمایی">
          <ActionIcon
            variant="filled"
            color="teal"
            size="md"
            aria-label="بزرگ‌نمایی"
            onClick={() => setClamped((current) => current + step)}
            disabled={zoom >= maxZoom}
          >
            <IconPlus size={16} />
          </ActionIcon>
        </Tooltip>
        <Tooltip label="اندازه اصلی">
          <ActionIcon
            variant="light"
            color="gray"
            size="md"
            aria-label="بازنشانی زوم"
            onClick={() => setZoom(1)}
            disabled={zoom === 1}
          >
            <IconZoomReset size={16} />
          </ActionIcon>
        </Tooltip>
        {onFullscreen ? (
          <Tooltip label="تمام‌صفحه">
            <ActionIcon
              variant="filled"
              color="teal"
              size="md"
              aria-label="نمایش تمام‌صفحه"
              onClick={onFullscreen}
            >
              <IconMaximize size={16} />
            </ActionIcon>
          </Tooltip>
        ) : null}
        {extra}
      </Group>

      <div className="zoom-scroll" ref={scrollRef}>
        <div style={{ width: box.w * zoom || "100%", height: box.h * zoom || "auto" }}>
          <div
            ref={innerRef}
            className="zoom-scale"
            style={{
              transform: `scale(${zoom})`,
              width: fillWidth && box.w ? box.w : undefined,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
