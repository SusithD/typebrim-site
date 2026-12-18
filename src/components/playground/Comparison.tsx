import { useLayoutEffect, useRef, useState } from "react";
import { Check, ArrowUpRight, ListFilter } from "lucide-react";
import { samples, typeStyle, type Settings } from "./model";
import s from "./playground.module.css";
const rows = Object.entries(samples);
export function Comparison({
  config,
  change,
}: {
  config: Settings;
  change: (text: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const [widths, save] = useState<number[]>([]);
  const { font, weight, width, padding } = config;
  useLayoutEffect(() => {
    const labels = Array.from(el.current!.children);
    const observer = new ResizeObserver(() =>
      save(
        labels.map((node) => Math.round(node.getBoundingClientRect().width)),
      ),
    );
    labels.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [font, weight]);
  const available = width - 2 * padding;
  return (
    <section className={s.compare} aria-label="Preset comparison">
      <div
        ref={el}
        aria-hidden="true"
        className={s.measure}
        style={typeStyle(config)}
      >
        {rows.map(([key, text]) => (
          <span key={key}>{text}</span>
        ))}
      </div>
      <div className={s.title}>
        <h2>
          <ListFilter size={16} />
          Preset comparison
        </h2>
        <span>Single line · {available} px available</span>
      </div>
      <div className={s.columns} aria-hidden="true">
        <span>Preset</span>
        <span>Sample text</span>
        <span>Text width</span>
        <span>Overflow</span>
        <span />
      </div>
      {rows.map(([name, text], i) => {
        const w = widths[i],
          extra = w - available;
        return (
          <button
            key={name}
            className={s.entry}
            title={"Load " + name + " into the playground"}
            aria-pressed={config.text === text && !config.wrap}
            onClick={() => {
              change(text);
              document
                .querySelector("#main")
                ?.scrollIntoView({ block: "start" });
              document.getElementById("words")?.focus({ preventScroll: true });
            }}
          >
            <span>{name}</span>
            <span>{text}</span>
            <span>{w ? w + " px" : "—"}</span>
            <span data-overflow={extra > 0}>
              {!w ? (
                "—"
              ) : extra > 0 ? (
                "+" + extra + " px"
              ) : (
                <>
                  <Check size={13} /> Fits
                </>
              )}
            </span>
            <ArrowUpRight size={14} />
          </button>
        );
      })}
    </section>
  );
}
