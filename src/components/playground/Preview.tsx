import { type CSSProperties, useRef, useState, useLayoutEffect } from "react";
import { CheckCircle2, TriangleAlert, WrapText, Undo2 } from "lucide-react";
import { variants, initial } from "./model";
import s from "./playground.module.css";
export function Preview({
  config,
  toggle,
}: {
  config: typeof initial;
  toggle: () => void;
}) {
  const { text, width, variant, wrap } = config;
  const { font, weight, padding } = variants[variant];
  const ref = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ overflow: 0, scale: 1, ready: false });
  useLayoutEffect(() => {
    const node = ref.current!,
      stage = box.current!;
    let active = true;
    function measure() {
      if (!active) return;
      const overflow = Math.max(0, node.scrollWidth - node.clientWidth);
      const scale = Math.min(
        1,
        (stage.clientWidth - 42) / (width + Math.min(overflow, 116)),
      );
      setSize({ overflow, scale, ready: true });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    observer.observe(stage);
    document.fonts.ready.then(measure);
    measure();
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [text, width, wrap, variant]);
  const { overflow, scale, ready } = size;
  const shift = Math.min(overflow, 116);
  return (
    <section className={s.preview} aria-label="Live preview">
      <div className={s.previewBar}>
        <span>
          <i />
          Live preview
        </span>
        <span>{Math.round(scale * 100)}% zoom</span>
      </div>
      <div className={s.canvas} ref={box}>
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
            style={{
              fontSize: font,
              fontWeight: weight,
              paddingInline: padding,
            }}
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
          {overflow > 0 && (
            <div className={s.edge}>
              <b />
              <b />
            </div>
          )}
          {overflow > 0 && (
            <div className={s.excess} style={{ width: shift }}>
              <span>+{overflow} px</span>
            </div>
          )}
        </div>
      </div>
      <div className={s.result}>
        <output aria-live="polite" data-testid="verdict">
          {!text.trim() ? (
            "Enter some text"
          ) : !ready ? (
            "Measuring…"
          ) : overflow ? (
            <>
              <TriangleAlert size={18} />
              Clipped by {overflow} px
            </>
          ) : (
            <>
              <CheckCircle2 size={18} />
              Text fits
            </>
          )}
        </output>
        <button disabled={!text.trim()} onClick={toggle}>
          {wrap ? (
            <>
              <Undo2 size={16} />
              Undo wrap
            </>
          ) : (
            <>
              <WrapText size={17} />
              Preview wrap
            </>
          )}
        </button>
      </div>
    </section>
  );
}
