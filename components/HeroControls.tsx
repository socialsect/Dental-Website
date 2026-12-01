"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { hero, SPOTS, TINTS } from "@/lib/hero";

/** The surface over the molar that turns it when dragged, plus the hint that says so. */
export function DragSurface() {
  const last = useRef<{ x: number; y: number } | null>(null);
  const [used, setUsed] = useState(false);

  const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(window.matchMedia("(hover: none)").matches), []);

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    hero.touched = true;
    const motion = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (e.pointerType === "touch" && typeof motion.requestPermission === "function") motion.requestPermission().catch(() => {});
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
      className="pointer-events-auto absolute top-[var(--nav-h)] right-[20%] bottom-[24svh] left-[20%] cursor-grab touch-pan-y outline-none active:cursor-grabbing max-lg:inset-x-0 max-lg:top-[30%] max-lg:bottom-[30%]"
    >
      {/* a slowly turning badge that says what to do; it fades once the tooth has been turned */}
      <span
        aria-hidden="true"
        className={`absolute top-[60%] left-[-16.5vw] block size-[clamp(96px,9vw,132px)] -translate-y-1/2 transition-opacity duration-700 max-lg:top-auto max-lg:right-[var(--margin)] max-lg:left-auto max-lg:bottom-0 max-lg:size-[88px] max-lg:translate-y-0 ${
          used ? "opacity-0" : "opacity-100"
        }`}
      >
        <svg viewBox="0 0 120 120" className="badge-spin absolute inset-0 size-full text-ink">
          <defs>
            <path id="badge-ring" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" />
          </defs>
          <text fontSize="11" fontWeight="600" fill="currentColor" style={{ fontFamily: "Satoshi, sans-serif" }}>
            <textPath href="#badge-ring" textLength="286" lengthAdjust="spacing">
              {touch ? "SWIPE · TO · TURN · TAP · + ·" : "DRAG · TO · TURN · 360° ·"}
            </textPath>
          </text>
        </svg>
        <span className="absolute inset-[30%] flex items-center justify-center rounded-full bg-accent text-[1.25rem] text-accent-ink">↻</span>
      </span>
    </div>
  );
}

/** Glowing points on the molar; hovering one (or tapping, or focusing it) shows a short note about that part of the tooth. */
export function Hotspots() {
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    hero.hold = open !== null;
  }, [open]);

  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches) return;
    let shut: ReturnType<typeof setTimeout> | undefined;
    const show = setTimeout(() => {
      setOpen((v) => v ?? "crown");
      shut = setTimeout(() => setOpen((v) => (v === "crown" ? null : v)), 3800);
    }, 3200);
    return () => {
      clearTimeout(show);
      if (shut) clearTimeout(shut);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-spot]")) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {SPOTS.map((s, i) => (
        <div
          key={s.id}
          ref={(n) => {
            hero.spotEls[i] = n;
          }}
          data-spot
          onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(s.id)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setOpen((v) => (v === s.id ? null : v))}
          className="absolute top-0 left-0 opacity-0 transition-opacity duration-300"
          style={{ zIndex: open === s.id ? 3 : 2 }}
        >
          <button
            type="button"
            aria-expanded={open === s.id}
            aria-controls={`spot-${s.id}`}
            aria-label={`About the ${s.title.toLowerCase()}`}
            onClick={(e) => {
              // a mouse already opened it on hover; taps and keys toggle it
              if (e.detail === 0 || (e.nativeEvent as PointerEvent).pointerType !== "mouse") setOpen((v) => (v === s.id ? null : s.id));
            }}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOpen(s.id)}
            onBlur={() => setOpen((v) => (v === s.id ? null : v))}
            className="hotspot pointer-events-auto absolute top-[-18px] left-[-18px] grid size-9 cursor-pointer place-items-center rounded-full bg-accent text-accent-ink"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M8 2.5v11M2.5 8h11" />
            </svg>
          </button>
          <div
            id={`spot-${s.id}`}
            role="region"
            aria-label={s.title}
            hidden={open !== s.id}
            className="spot-card absolute top-[-18px] left-[22px] max-lg:!hidden w-[min(240px,60vw)] bg-paper p-4 shadow-[0_18px_40px_-22px_rgba(17,23,38,0.6)]"
          >
            <p className="font-serif text-[length:var(--step-lead)] leading-none">{s.title}</p>
            <p className="mt-2 text-[length:var(--step-small)] leading-[1.5]">{s.text}</p>
          </div>
        </div>
      ))}
      {SPOTS.filter((s) => s.id === open).map((s) => (
        <div
          key={s.id}
          data-spot
          role="region"
          aria-label={s.title}
          className="spot-card pointer-events-auto absolute inset-x-[var(--margin)] bottom-[31%] z-10 bg-paper p-4 shadow-[0_18px_40px_-22px_rgba(17,23,38,0.6)] lg:hidden"
        >
          <p className="font-serif text-[length:var(--step-lead)] leading-none">{s.title}</p>
          <p className="mt-2 text-[length:var(--step-small)] leading-[1.5]">{s.text}</p>
        </div>
      ))}
    </div>
  );
}

/** Shade swatches: pick one and the molar's enamel eases to it. */
export function ShadePicker() {
  const [active, setActive] = useState("BL1");
  return (
    <div className="flex items-center gap-4">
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
