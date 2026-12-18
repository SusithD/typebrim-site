"use client";
import { Play, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { pathFor } from "@/lib/site";
const nav = [
  ["/", "Playground"],
  ["/lab", "Layout lab"],
  ["/support", "Support"],
] as const;
export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <div
      className="navigation"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        className="menu"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="nav"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav aria-label="Main" id="nav" data-open={open}>
        {nav.map(([to, label]) => (
          <a
            key={to}
            href={pathFor(to)}
            aria-current={
              (pathname.replace(/\.html$|\/$/, "") || "/") === to
                ? "page"
                : undefined
            }
          >
            {label}
          </a>
        ))}
      </nav>
      <a
        className="watch"
        href={pathFor("/") + "#demo"}
        onClick={() => setOpen(false)}
      >
        <Play size={15} fill="currentColor" />
        Watch demo
      </a>
    </div>
  );
}
