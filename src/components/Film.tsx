"use client";
import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { asset } from "@/lib/site";
import s from "@/app/home.module.css";
export function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  return (
    <div className={s.movie}>
      <video
        ref={video}
        controls={started}
        playsInline
        muted
        preload="metadata"
        poster={asset("poster.webp")}
        src={asset("demo.webm")}
        aria-label="Silent walkthrough of testing a long label and previewing a CSS fix"
        onPlay={() => setStarted(true)}
        onEnded={() => setStarted(false)}
      />
      {!started && (
        <button
          aria-label="Play Typebrim walkthrough"
          onClick={() => {
            video.current?.play().catch(() => setStarted(true));
          }}
        >
          <Play size={30} fill="currentColor" />
        </button>
      )}
    </div>
  );
}
