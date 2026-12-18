import {
  useRef,
  useState,
  useLayoutEffect,
  type ReactNode,
  type CSSProperties,
} from "react";
import {
  CheckCircle2,
  TriangleAlert,
  WrapText,
  Undo2,
  Scan,
} from "lucide-react";
import { type Settings, clamp, typeStyle } from "./model";
import s from "./playground.module.css";
export function Preview({
  config,
  update,
  children,
}: {
  config: Settings;
  update: (v: Partial<Settings>) => void;
  children: ReactNode;
}) {
  const { text, width, variant, wrap, padding, font, weight } = config;
  const ref = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const natural = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; width: number; scale: number } | null>(null);
  const [zoom, setZoom] = useState(true);
  const [size, setSize] = useState({
    overflow: 0,
    scale: 1,
    required: 0,
    canZoom: false,
    ready: false,
  });
  useLayoutEffect(() => {
    const node = ref.current!,
      stage = box.current!,
      line = natural.current!;
    let active = true;
    function measure() {
      if (!active) return;
      const overflow = Math.max(0, node.scrollWidth - node.clientWidth);
      const scale = Math.min(
        zoom && stage.clientWidth > 560 ? 1.5 : 1,
        (stage.clientWidth - 54) / (width + Math.min(overflow, 144)),
      );
      setSize({
        overflow,
        canZoom:
          stage.clientWidth > 560 &&
          stage.clientWidth - 54 > width + Math.min(overflow, 144),
        scale,
        required: Math.round(line.getBoundingClientRect().width),
        ready: true,
      });
    }
    const observer = new ResizeObserver(measure);
    [node, stage, line].forEach((e) => observer.observe(e));
    document.fonts.ready.then(measure);
    measure();
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [text, width, wrap, variant, padding, font, weight, zoom]);
  const { overflow, scale, ready, required } = size;
  const shift = Math.min(overflow, 144);
  return (
    <section className={s.preview} aria-label="Live preview">
      <div className={s.previewBar}>
        {children}
        <button
          className={s.zoom}
          aria-label={Math.round(scale * 100) + "% preview scale"}
          disabled={!size.canZoom}
          aria-pressed={zoom}
          title={
            size.canZoom
              ? "Toggle magnification"
              : "Preview scaled to available space"
          }
          onClick={() => setZoom(!zoom)}
        >
          <Scan size={15} />
          {Math.round(scale * 100)}%
        </button>
      </div>
      <div className={s.canvas} ref={box}>
        <div className={s.measure} aria-hidden="true" style={typeStyle(config)}>
          <span ref={natural}>{text}</span>
        </div>
        <div
          className={s.frame}
          style={
            {
              width,
              marginRight: shift * scale,
              transform: "scale(" + scale + ")",
              "--inset": padding + "px",
              "--edge": width - 2 * padding + "px",
            } as CSSProperties
          }
        >
          <div className={s.ruler}>
            <span>{width} px</span>
          </div>
          <div
            className={s.specimen}
            data-kind={variant}
            data-fail={!!overflow}
            style={{ ...typeStyle(config), paddingInline: padding }}
          >
            <div
              data-testid="measured-text"
              className={s.text}
              style={{ whiteSpace: wrap ? "normal" : "nowrap" }}
              ref={ref}
            >
              {text || " "}
            </div>
            {overflow > 0 && !wrap && (
              <div
                className={s.bleed}
                aria-hidden="true"
                style={{
                  left: padding,
                  clipPath: "inset(0 0 0 " + (width - 2 * padding) + "px)",
                }}
              >
                {text}
              </div>
            )}
          </div>
          {overflow > 0 && <div className={s.edge} />}
          {overflow > 0 && (
            <div
              className={s.excess}
              data-truncated={overflow > shift}
              style={{ width: shift }}
            >
              <span>+{overflow} px</span>
            </div>
          )}
          <div
            aria-hidden="true"
            title="Drag to change width"
            data-testid="width-handle"
            className={s.handle}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, width, scale };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (d && e.currentTarget.hasPointerCapture(e.pointerId))
                update({
                  width: clamp(d.width + (e.clientX - d.x) / d.scale, "width"),
                });
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          />
        </div>
      </div>
      <div className={s.result}>
        <output aria-live="polite" data-testid="verdict" data-fail={!!overflow}>
          {!text.trim() ? (
            "Enter some text"
          ) : !ready ? (
            "Measuring…"
          ) : overflow ? (
            <>
              <TriangleAlert size={16} />
              Clipped by {overflow} px
            </>
          ) : (
            <>
              <CheckCircle2 size={16} />
              Text fits
            </>
          )}
        </output>
        <span>
          {required} px text · {width - 2 * padding} px available
        </span>
        <button disabled={!text.trim()} onClick={() => update({ wrap: !wrap })}>
          {wrap ? (
            <>
              <Undo2 size={15} />
              Undo wrap
            </>
          ) : (
            <>
              <WrapText size={16} />
              Preview wrap
            </>
          )}
        </button>
      </div>
    </section>
  );
}
