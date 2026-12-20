import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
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
  fit?: boolean;
  center?: boolean;
  zoom?: number;
  onZoomChange?: (zoom: number) => void;
};

export function ZoomViewport({
  children,
  onFullscreen,
  extra,
  fillWidth,
  fit,
  center,
  zoom: zoomProp,
  onZoomChange,
}: Props) {
  const [internalZoom, setInternalZoom] = useState(1);
  const zoom = zoomProp ?? internalZoom;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const setZoom = (next: number) => {
    zoomRef.current = next;
    if (onZoomChange) {
      onZoomChange(next);
      return;
    }
    setInternalZoom(next);
  };
  const innerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [fitScale, setFitScale] = useState(1);
  const [panning, setPanning] = useState(false);
  const [canPan, setCanPan] = useState(false);
  const dragRef = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);

  const zoomCeiling = fit ? Math.max(maxZoom, Math.ceil((1 / Math.max(fitScale, 0.08)) * 4) / 4) : maxZoom;
  const clamp = (value: number) => Math.min(zoomCeiling, Math.max(minZoom, Math.round(value * 100) / 100));

  const setClamped = useCallback((next: number | ((current: number) => number)) => {
    const current = zoomRef.current;
    setZoom(clamp(typeof next === "function" ? next(current) : next));
  }, [zoomCeiling, onZoomChange]);

  useEffect(() => {
    const inner = innerRef.current;
    const scroller = scrollRef.current;
    if (!inner || !scroller) {
      return;
    }
    const update = () => {
      if (fit) {
        const w = inner.scrollWidth;
        const h = inner.scrollHeight;
        if (!w || !h || !scroller.clientWidth || !scroller.clientHeight) {
          return;
        }
        const pad = 28;
        const scale = Math.min(
          Math.max(scroller.clientWidth - pad, 1) / w,
          Math.max(scroller.clientHeight - pad, 1) / h,
        );
        setFitScale(scale > 0 ? scale : 1);
        setBox({ w, h });
        return;
      }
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
    const images = [...inner.querySelectorAll("img")];
    images.forEach((image) => image.addEventListener("load", update));
    const frame = requestAnimationFrame(update);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      images.forEach((image) => image.removeEventListener("load", update));
    };
  }, [fillWidth, fit]);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) {
      return;
    }
    const syncPan = () => {
      setCanPan(
        scroller.scrollWidth > scroller.clientWidth + 1 || scroller.scrollHeight > scroller.clientHeight + 1,
      );
    };
    syncPan();
    const observer = new ResizeObserver(syncPan);
    observer.observe(scroller);
    if (scroller.firstElementChild) {
      observer.observe(scroller.firstElementChild);
    }
    return () => observer.disconnect();
  }, [box, fitScale, zoom]);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!center || fit || !scroller || !box.w) {
      return;
    }
    scroller.scrollLeft = Math.max(0, (scroller.scrollWidth - scroller.clientWidth) / 2);
    scroller.scrollTop = 0;
  }, [box, center, fit]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !canPan) {
      return;
    }
    const scroller = scrollRef.current;
    if (!scroller) {
      return;
    }
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      left: scroller.scrollLeft,
      top: scroller.scrollTop,
      moved: false,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const scroller = scrollRef.current;
    if (!drag || !scroller) {
      return;
    }
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) {
      return;
    }
    if (!drag.moved) {
      drag.moved = true;
      setPanning(true);
      try {
        scroller.setPointerCapture(event.pointerId);
      } catch {
        // Panning still works if the pointer cannot be captured.
      }
    }
    scroller.scrollLeft = drag.left - dx;
    scroller.scrollTop = drag.top - dy;
  };

  const endPan = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag?.moved) {
      suppressClickRef.current = true;
    }
    dragRef.current = null;
    setPanning(false);
    if (scrollRef.current?.hasPointerCapture(event.pointerId)) {
      scrollRef.current.releasePointerCapture(event.pointerId);
    }
  };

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
        <Tooltip label="Zoom out">
          <ActionIcon
            variant="filled"
            color="teal"
            size="md"
            aria-label="Zoom out"
            onClick={() => setClamped((current) => current - step)}
            disabled={zoom <= minZoom}
          >
            <IconMinus size={16} />
          </ActionIcon>
        </Tooltip>
        <Text size="xs" w={40} ta="center" ff="monospace">
          {Math.round(zoom * 100)}%
        </Text>
        <Tooltip label="Zoom in">
          <ActionIcon
            variant="filled"
            color="teal"
            size="md"
            aria-label="Zoom in"
            onClick={() => setClamped((current) => current + step)}
            disabled={zoom >= zoomCeiling}
          >
            <IconPlus size={16} />
          </ActionIcon>
        </Tooltip>
        <Tooltip label="Actual size">
          <ActionIcon
            variant="light"
            color="gray"
            size="md"
            aria-label="Reset zoom"
            onClick={() => setZoom(1)}
            disabled={zoom === 1}
          >
            <IconZoomReset size={16} />
          </ActionIcon>
        </Tooltip>
        {onFullscreen ? (
          <Tooltip label="Full screen">
            <ActionIcon
              variant="filled"
              color="teal"
              size="md"
              aria-label="Enter full screen"
              onClick={onFullscreen}
            >
              <IconMaximize size={16} />
            </ActionIcon>
          </Tooltip>
        ) : null}
        {extra}
      </Group>

      <div
        className={`zoom-scroll${canPan ? " is-pannable" : ""}${panning ? " is-panning" : ""}`}
        ref={scrollRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPan}
        onPointerCancel={endPan}
        onClickCapture={(event) => {
          if (!suppressClickRef.current) {
            return;
          }
          suppressClickRef.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        <div
          className={fit ? "zoom-fit" : undefined}
          style={{
            width: box.w * (fit ? fitScale : 1) * zoom || "100%",
            height: box.h * (fit ? fitScale : 1) * zoom || "auto",
          }}
        >
          <div
            ref={innerRef}
            className="zoom-scale"
            style={{
              transform: `scale(${(fit ? fitScale : 1) * zoom})`,
              width: fillWidth && !fit && box.w ? box.w : undefined,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
