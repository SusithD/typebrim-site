import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { samples } from "./model";
import s from "./playground.module.css";

export function Preset({
  text,
  change,
}: {
  text: string;
  change: (text: string) => void;
}) {
  const value =
    Object.entries(samples).find(([, label]) => label === text)?.[0] ?? "";
  return (
    <Select.Root
      value={value}
      onValueChange={(key) => change(samples[key as keyof typeof samples])}
    >
      <Select.Trigger aria-label="Sample text" className={s.trigger}>
        <Select.Value placeholder="Custom text" />
        <Select.Icon>
          <ChevronDown size={17} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          className={s.options}
        >
          <Select.Viewport>
            {Object.keys(samples).map((name) => (
              <Select.Item key={name} value={name} className={s.option}>
                <Select.ItemText>{name}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={16} />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
