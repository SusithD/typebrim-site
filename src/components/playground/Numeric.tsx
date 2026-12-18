import { useState } from "react";
import { clamp, limits } from "./model";
import s from "./playground.module.css";
export function Numeric({
  field,
  value,
  label,
  onChange,
}: {
  field: keyof typeof limits;
  value: number;
  label: string;
  onChange: (v: number) => void;
}) {
  const [draft, setDraft] = useState<string>();
  const [min, max] = limits[field];
  function commit() {
    if (draft?.trim() && Number.isFinite(Number(draft)))
      onChange(clamp(+draft, field));
    setDraft(undefined);
  }
  return (
    <label className={s.numeric}>
      <input
        aria-label={label}
        type="number"
        min={min}
        max={max}
        value={draft ?? value}
        onChange={(e) => {
          const raw = e.target.value;
          setDraft(raw);
          if (raw && +raw >= min && +raw <= max) onChange(clamp(+raw, field));
        }}
        onFocus={(e) => e.target.select()}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
      {field !== "weight" && "px"}
    </label>
  );
}
