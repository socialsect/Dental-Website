"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { hero, SPOTS, TINTS } from "@/lib/hero";

/** The surface over the molar that turns it when dragged, plus the hint that says so. */
export function DragSurface() {
  // the faint name behind the molar drifts against the pointer
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * -40;
      const y = (e.clientY / window.innerHeight - 0.5) * -24;
      document.documentElement.style.setProperty("--drift", `${x}px ${y}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [used, setUsed] = useState(false);

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = { x: e.clientX, y: e.clientY };
    hero.dragging = true;
    hero.vy = hero.vp = 0;
    setUsed(true);
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!last.current) return;
    const dx = e.clientX - last.current.x;
    const dy = e.clientY - last.current.y;
    last.current = { x: e.clientX, y: e.clientY };
    hero.yaw += dx * 0.011;
    hero.vy = dx * 0.011;
    // touch keeps vertical moves for scrolling the page
    if (e.pointerType !== "touch") {
      hero.pitch = Math.max(-0.6, Math.min(0.6, hero.pitch + dy * 0.006));
      hero.vp = dy * 0.006;
    }
  };
  const up = () => {
    last.current = null;
    hero.dragging = false;
  };

  // the arrow keys turn it too
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") hero.vy = -0.06;
    else if (e.key === "ArrowRight") hero.vy = 0.06;
    else return;
    e.preventDefault();
    setUsed(true);
  };

  return (
    <div
      role="application"
      tabIndex={0}
      aria-label="Turn the 3D tooth. Drag, or use the left and right arrow keys."
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
      className="pointer-events-auto absolute top-[var(--nav-h)] right-0 bottom-0 w-[54%] cursor-grab touch-pan-y outline-none active:cursor-grabbing max-lg:inset-x-0 max-lg:top-[24%] max-lg:bottom-[38%] max-lg:w-auto"
    >
      <span
        aria-hidden="true"
        className={`absolute bottom-[9%] left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap bg-paper px-5 py-2.5 text-[length:var(--step-small)] font-semibold shadow-[0_14px_30px_-18px_rgba(17,23,38,0.55)] transition-opacity duration-500 max-lg:right-[var(--margin)] max-lg:bottom-2 max-lg:left-auto max-lg:translate-x-0 ${
          used ? "opacity-0" : "hint-nudge opacity-100"
        }`}
      >
        <span className="text-accent">←</span> Drag to turn the tooth <span className="text-accent">→</span>
      </span>
    </div>
  );
}

/** Glowing points on the molar; each opens a short note about that part of the tooth. */
export function Hotspots() {
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {SPOTS.map((s, i) => (
        <div
          key={s.id}
          ref={(n) => {
            hero.spotEls[i] = n;
          }}
          className="absolute top-0 left-0 opacity-0 transition-opacity duration-300"
          style={{ zIndex: open === s.id ? 3 : 2 }}
        >
          <button
            type="button"
            aria-expanded={open === s.id}
            aria-controls={`spot-${s.id}`}
            aria-label={`About the ${s.title.toLowerCase()}`}
            onClick={() => setOpen(open === s.id ? null : s.id)}
            className="hotspot pointer-events-auto absolute flex size-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-accent text-accent-ink"
          >
            <span aria-hidden="true" className={`text-[1.125rem] leading-none transition-transform duration-300 ${open === s.id ? "rotate-45" : ""}`}>
              +
            </span>
          </button>
          <div
            id={`spot-${s.id}`}
            role="region"
            aria-label={s.title}
            hidden={open !== s.id}
            className="spot-card absolute top-0 left-7 w-[min(240px,60vw)] -translate-y-1/4 bg-paper p-4 shadow-[0_18px_40px_-22px_rgba(17,23,38,0.6)]"
          >
            <p className="font-serif text-[length:var(--step-lead)] leading-none">{s.title}</p>
            <p className="mt-2 text-[length:var(--step-small)] leading-[1.5]">{s.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Shade swatches: pick one and the molar's enamel eases to it. */
export function ShadePicker() {
  const [active, setActive] = useState("BL1");
  return (
    <div className="mt-7 flex items-center gap-4 max-lg:mt-4">
      <span id="shade-pick" className="text-[length:var(--step-small)] font-semibold">
        Try a shade
      </span>
      <div role="radiogroup" aria-labelledby="shade-pick" className="flex gap-2">
        {TINTS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={active === t.id}
            aria-label={t.label}
            onClick={() => {
              setActive(t.id);
              hero.tint = t.tint;
              hero.flash = 1;
            }}
            className={`group flex cursor-pointer flex-col items-center gap-1 px-1 py-1 text-[length:var(--step-small)] tabular ${active === t.id ? "font-semibold text-accent" : "text-muted"}`}
          >
            <span
              aria-hidden="true"
              className={`block size-8 rounded-full ring-offset-2 ring-offset-bg transition-[box-shadow,transform] duration-300 group-hover:scale-110 ${
                active === t.id ? "ring-2 ring-accent" : "ring-1 ring-ink/20"
              }`}
              style={{ background: t.swatch }}
            />
            {t.id}
          </button>
        ))}
      </div>
    </div>
  );
}
