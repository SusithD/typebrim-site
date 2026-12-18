"use client";
import { useState, useRef, type CSSProperties } from "react";
import {
  MousePointer2,
  Tag,
  Heading1,
  RotateCcw,
  Copy,
  Check,
  CodeXml,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Preset } from "./Preset";
import { Numeric } from "./Numeric";
import { Preview } from "./Preview";
import { Comparison } from "./Comparison";
import { cssFor, initial, variants, type Settings } from "./model";
import s from "./playground.module.css";
const kinds = [
  ["Button", MousePointer2],
  ["Badge", Tag],
  ["Heading", Heading1],
] as const;
export function Playground() {
  const [config, set] = useState(initial);
  const [feedback, notify] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  function update(change: Partial<Settings>) {
    notify("");
    set((prev) => ({ ...prev, ...change }));
  }
  const css = cssFor(config);
  async function copy() {
    try {
      await navigator.clipboard.writeText(css);
      notify("Copied");
    } catch {
      notify("Select the code to copy it manually.");
    }
  }
  return (
    <section className={s.tool} aria-label="Text playground">
      <div className={s.board}>
        <div className={s.workspace}>
          <Preview config={config} update={update}>
            <div role="group" aria-label="Component type" className={s.kinds}>
              {kinds.map(([name, Icon]) => (
                <button
                  key={name}
                  aria-pressed={config.variant === name}
                  onClick={() => update({ variant: name, ...variants[name] })}
                >
                  <Icon size={15} />
                  {name}
                </button>
              ))}
            </div>
          </Preview>
        </div>
        <aside className={s.controls} aria-label="Inspector">
          <div className={s.title}>
            <h2>
              <SlidersHorizontal size={15} />
              Inspector
            </h2>
            <button className={s.reset} onClick={() => update(initial)}>
              <RotateCcw size={13} />
              Reset
            </button>
          </div>
          <div className={s.group}>
            <div className={s.row}>
              <label htmlFor="words">Label text</label>
              <Preset
                text={config.text}
                change={(text) => update({ text, wrap: false })}
              />
            </div>
            <textarea
              id="words"
              spellCheck={false}
              autoComplete="off"
              maxLength={100}
              rows={2}
              placeholder="Type a label to test"
              value={config.text}
              onChange={(e) =>
                update({ text: e.target.value.replace(/\n/g, " ") })
              }
            />
          </div>
          <div className={s.group}>
            <div className={s.row}>
              <label htmlFor="width">Container width</label>
              <Numeric
                label="Exact width"
                field="width"
                value={config.width}
                onChange={(width) => update({ width })}
              />
            </div>
            <input
              id="width"
              type="range"
              min={120}
              max={400}
              value={config.width}
              aria-valuetext={config.width + " pixels"}
              onChange={(e) => update({ width: e.target.valueAsNumber })}
              style={
                {
                  "--progress": (config.width - 120) / 2.8 + "%",
                } as CSSProperties
              }
            />
            <div className={s.row}>
              <span>Side padding</span>
              <Numeric
                field="padding"
                label="Side padding"
                value={config.padding}
                onChange={(padding) => update({ padding })}
              />
            </div>
          </div>
          <div className={s.group}>
            <div className={s.row}>
              <span>Typeface</span>
              <span className={s.face}>Geist</span>
            </div>
            <div className={s.pair}>
              <div>
                Size
                <Numeric
                  field="font"
                  label="Font size"
                  value={config.font}
                  onChange={(font) => update({ font })}
                />
              </div>
              <div>
                Weight
                <Numeric
                  field="weight"
                  label="Font weight"
                  value={config.weight}
                  onChange={(weight) => update({ weight })}
                />
              </div>
            </div>
          </div>
          <div className={s.actions}>
            <button
              className={s.code}
              onClick={() => {
                notify("");
                dialog.current?.showModal();
              }}
            >
              <CodeXml size={17} />
              View CSS
            </button>
          </div>
        </aside>
      </div>
      <Comparison
        config={config}
        change={(text) => update({ text, wrap: false })}
      />
      <dialog aria-labelledby="css-title" ref={dialog} className={s.dialog}>
        <div className={s.row}>
          <h2 id="css-title">{config.variant} CSS</h2>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={18} />
          </button>
        </div>
        <p>
          Layout rules for the current preview. Check the font and spacing in
          your project.
        </p>
        <pre>{css}</pre>
        <button className={s.code} onClick={copy}>
          {feedback === "Copied" ? <Check size={16} /> : <Copy size={16} />}{" "}
          {feedback === "Copied" ? "Copied" : "Copy CSS"}
        </button>
        <span role="status">{feedback}</span>
      </dialog>
    </section>
  );
}
