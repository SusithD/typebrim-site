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
} from "lucide-react";
import { Preset } from "./Preset";
import { Preview } from "./Preview";
import { cssFor, initial, type Variant } from "./model";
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
  function update(change: Partial<typeof initial>) {
    notify("");
    set((prev) => ({ ...prev, ...change }));
  }
  function select(variant: Variant) {
    update({ variant });
  }
  const css = cssFor(config);
  async function copy() {
    try {
      await navigator.clipboard.writeText(css);
      notify("Copied");
    } catch {
      notify("Select the code above to copy it manually.");
    }
  }
  return (
    <section className={s.tool} aria-label="Text playground">
      <Preview config={config} toggle={() => update({ wrap: !config.wrap })} />
      <div className={s.controls}>
        <div className={s.row}>
          <h2>Component</h2>
          <button className={s.reset} onClick={() => update(initial)}>
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
        <div role="group" aria-label="Component type" className={s.kinds}>
          {kinds.map(([name, Icon]) => (
            <button
              key={name}
              aria-pressed={config.variant === name}
              onClick={() => select(name)}
            >
              <Icon size={16} />
              {name}
            </button>
          ))}
        </div>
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
          onChange={(e) => update({ text: e.target.value.replace(/\n/g, " ") })}
        />
        <div className={s.row}>
          <label htmlFor="width">Container width</label>
          <span className={s.pixels}>{config.width} px</span>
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
            { "--progress": (config.width - 120) / 2.8 + "%" } as CSSProperties
          }
        />
        <button
          className={s.code}
          onClick={() => {
            notify("");
            dialog.current?.showModal();
          }}
        >
          <CodeXml size={18} />
          View CSS
        </button>
      </div>
      <dialog aria-labelledby="css-title" ref={dialog} className={s.dialog}>
        <h2 id="css-title">{config.variant} CSS</h2>
        <p>
          These rules reproduce the text layout. Your project’s font and spacing
          can change the result.
        </p>
        <pre>{css}</pre>
        <div className={s.row}>
          <button className={s.close} onClick={() => dialog.current?.close()}>
            Close
          </button>
          <button className={s.code} onClick={copy}>
            {feedback === "Copied" ? <Check size={16} /> : <Copy size={16} />}{" "}
            {feedback === "Copied" ? "Copied" : "Copy CSS"}
          </button>
        </div>
        <span role="status">{feedback}</span>
      </dialog>
    </section>
  );
}
