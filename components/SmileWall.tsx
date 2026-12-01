"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { asset } from "@/lib/asset";

type Tile = {
  src: string;
  /** which band of the screen: above the headline, beside it, or below it */
  row: "top" | "side" | "bottom";
  /** left edge, % of the screen */
  x: number;
  /** height as a share of its band (of the screen width for the side tiles) */
  size: number;
  /** vertical place inside the band, 0 top to 100 bottom */
  v: number;
  /** left edge on phones; tiles without one are hidden there */
  mx?: number;
  tilt: number;
};

const TILES: Tile[] = [
  { src: "/photos/review-daniel.jpg", row: "top", x: 12, size: 0.8, v: 40, mx: 4, tilt: 5 },
  { src: "/photos/wall/b.jpg", row: "top", x: 31, size: 0.96, v: 20, mx: 28, tilt: -3 },
  { src: "/photos/smile-cheek.jpg", row: "top", x: 52, size: 0.72, v: 62, mx: 53, tilt: 3 },
  { src: "/photos/wall/k.jpg", row: "top", x: 68, size: 1, v: 10, mx: 77, tilt: 4 },
  { src: "/photos/wall/f.jpg", row: "top", x: 87, size: 0.78, v: 80, tilt: 7 },
  { src: "/photos/wall/c.jpg", row: "side", x: 2.5, size: 8.2, v: 42, tilt: -7 },
  { src: "/photos/portrait-bob.jpg", row: "side", x: 90, size: 7.6, v: 58, tilt: -6 },
  { src: "/photos/wall/l.jpg", row: "bottom", x: 6, size: 0.82, v: 20, mx: 4, tilt: 8 },
  { src: "/photos/wall/a.jpg", row: "bottom", x: 23, size: 0.98, v: 80, mx: 29, tilt: 4 },
  { src: "/photos/review-claire.jpg", row: "bottom", x: 42, size: 0.74, v: 30, mx: 53, tilt: -2 },
  { src: "/photos/laugh-sunset.jpg", row: "bottom", x: 58, size: 0.95, v: 60, mx: 76, tilt: -3 },
  { src: "/photos/portrait-mono.jpg", row: "bottom", x: 77, size: 0.8, v: 25, tilt: 5 },
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);

const GIANT = "font-serif font-extrabold uppercase leading-[0.9] tracking-[-0.035em]";

/**
 * The opening: a wall of smiles around one headline. Scrolling pushes the
 * faces apart, and one photograph opens from the middle to fill the screen.
 */
export default function SmileWall() {
  const wrap = useRef<HTMLElement>(null);
  const tiles = useRef<(HTMLDivElement | null)[]>([]);
  const screen = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const middle = useRef<HTMLParagraphElement>(null);
  const banner = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = wrap.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // each tile leaves along the line from the centre of the screen through itself
    let vectors: { x: number; y: number }[] = [];
    const measure = () => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      vectors = tiles.current.map((t) => {
        if (!t) return { x: 0, y: 0 };
        let x = t.offsetWidth / 2;
        let y = t.offsetHeight / 2;
        for (let n: HTMLElement | null = t; n && n !== screen.current; n = n.offsetParent as HTMLElement | null) {
          x += n.offsetLeft;
          y += n.offsetTop;
        }
        return { x: x - cx, y: y - cy };
      });
    };

    const apply = (p: number) => {
      const out = smooth(range(p, 0, 0.34));
      tiles.current.forEach((t, i) => {
        if (!t || !vectors[i]) return;
        t.style.translate = `${vectors[i].x * out * 1.15}px ${vectors[i].y * out * 1.15}px`;
        t.style.scale = String(1 + out * 0.5);
        t.style.opacity = String(1 - range(p, 0.22, 0.34));
      });
      const fade = range(p, 0.06, 0.26);
      if (head.current) {
        head.current.style.scale = String(1 + smooth(range(p, 0, 0.3)) * 0.65);
        head.current.style.opacity = String(1 - fade);
      }
      if (foot.current) {
        foot.current.style.opacity = String(1 - range(p, 0.02, 0.14));
        foot.current.inert = p > 0.1;
      }
      const show = range(p, 0.2, 0.3);
      const grow = smooth(range(p, 0.42, 0.74));
      if (middle.current) {
        middle.current.style.opacity = String(range(p, 0.26, 0.36) * (1 - range(p, 0.46, 0.56)));
        middle.current.style.translate = `0 ${(1 - range(p, 0.26, 0.38)) * 40}px`;
      }
      if (banner.current) {
        const narrow = window.innerWidth < 768;
        const top = (narrow ? 42 : 43) * (1 - grow);
        const side = (narrow ? 14 : 33) * (1 - grow);
        const bottom = (narrow ? 24 : 18) * (1 - grow);
        banner.current.style.opacity = String(show);
        banner.current.style.clipPath = `inset(${top}% ${side}% ${bottom}% ${side}%)`;
        banner.current.style.pointerEvents = grow > 0.9 ? "auto" : "none";
      }
      if (picture.current) {
        // small enough at first that both faces sit inside the opening
        const narrow = window.innerWidth < 768;
        const base = narrow ? 0.75 : 0.5;
        picture.current.style.scale = String(base + (1 - base) * grow);
        picture.current.style.translate = `0 ${(narrow ? 9 : 11) * (1 - grow)}%`;
      }
      if (shade.current) shade.current.style.opacity = String(smooth(range(p, 0.62, 0.82)));
      if (words.current) {
        const w = smooth(range(p, 0.68, 0.84));
        words.current.style.opacity = String(w);
        words.current.style.translate = `0 ${(1 - w) * 60}px`;
        words.current.inert = w < 0.6;
      }
    };

    measure();
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => apply(self.progress),
      onRefresh: (self) => {
        measure();
        apply(self.progress);
      },
    });
    apply(st.progress);

    // the faces lean gently away from the pointer, nearer ones further
    const onMove = (e: PointerEvent) => {
      const dx = e.clientX / window.innerWidth - 0.5;
      const dy = e.clientY / window.innerHeight - 0.5;
      tiles.current.forEach((t, i) => {
        const inner = t?.firstElementChild as HTMLElement | null;
        if (!inner) return;
        const depth = 14 + (i % 4) * 9;
        inner.style.translate = `${-dx * depth}px ${-dy * depth}px`;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      st.kill();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const band = (row: Tile["row"]) =>
    TILES.map((t, i) =>
      t.row !== row ? null : (
        <div
          key={t.src}
          ref={(node) => {
            tiles.current[i] = node;
          }}
          className={`wall-tile wall-tile--${row} ${t.mx === undefined ? "max-md:hidden" : ""}`}
          style={{ "--x": `${t.x}%`, "--mx": `${t.mx ?? 0}%`, "--size": t.size, "--v": `${t.v}%` } as React.CSSProperties}
        >
          <div className="h-full transition-[translate] duration-700 ease-out">
            <div className="wall-float h-full" style={{ animationDelay: `${i * -0.7}s` }}>
              <img
                src={asset(t.src)}
                alt=""
                width={520}
                height={680}
                className="wall-in h-full w-full object-cover shadow-[0_18px_40px_-18px_rgba(17,23,38,0.45)]"
                style={{ rotate: `${t.tilt}deg`, animationDelay: `${0.1 + i * 0.07}s` }}
              />
            </div>
          </div>
        </div>
      ),
    );

  return (
    <section ref={wrap} id="wall" className="relative h-[340svh] motion-reduce:h-auto" aria-labelledby="wall-title">
      <div className="sticky top-0 h-[100svh] overflow-hidden motion-reduce:relative motion-reduce:h-auto">
        <div ref={screen} className="relative flex h-[100svh] flex-col pt-[var(--nav-h)]">
          <div className="relative min-h-0 flex-1" aria-hidden="true">
            {band("top")}
          </div>

          <div className="relative py-[1.5svh]">
            <div aria-hidden="true" className="max-lg:hidden">
              {band("side")}
            </div>
            <div ref={head} className="relative px-[var(--margin)] text-center">
              <h2 id="wall-title" className={`${GIANT} wall-rise text-[min(9.4vw,15svh)] max-md:text-[min(13.6vw,8.6svh)]`}>
                <span className="block">Smile freely.</span>
                <span className="block text-accent">Live brighter.</span>
              </h2>
            </div>
          </div>

          <div className="relative min-h-0 flex-1" aria-hidden="true">
            {band("bottom")}
          </div>

          <div
            ref={foot}
            className="relative flex items-center justify-between gap-6 px-[var(--margin)] pb-[max(20px,3svh)] pt-2 max-md:flex-col max-md:items-stretch max-md:gap-4"
          >
            <p className="max-w-[44ch] text-[length:var(--step-body)] font-medium leading-[1.45]">
              Cosmetic dentistry on Madison Avenue, New York, designed around real faces.
            </p>
            <div className="flex shrink-0 gap-3">
              <a href="#how" className="btn whitespace-nowrap max-md:flex-1">
                How it works <span className="btn-arrow" aria-hidden="true">→</span>
              </a>
              <a href="#book" className="btn btn-light whitespace-nowrap max-md:flex-1">
                Book a visit
              </a>
            </div>
          </div>
        </div>

        <p
          ref={middle}
          className="pointer-events-none absolute inset-x-0 top-[calc(var(--nav-h)+5svh)] px-[var(--margin)] text-center font-serif text-[clamp(2rem,min(5.3vw,9.5svh),6rem)] font-extrabold max-md:text-[2.25rem] uppercase leading-[0.95] tracking-[-0.03em] opacity-0 motion-reduce:hidden"
        >
          Every smile, <span className="text-accent">its own story.</span>
        </p>

        <div
          ref={banner}
          className="pointer-events-none absolute inset-0 overflow-hidden opacity-0 motion-reduce:pointer-events-auto motion-reduce:relative motion-reduce:h-[100svh] motion-reduce:opacity-100"
        >
          <img
            ref={picture}
            src={asset("/photos/wall/banner.jpg")}
            alt="Two friends laughing together with bright, natural smiles"
            width={2200}
            height={1467}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div ref={shade} className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent opacity-0 motion-reduce:opacity-100" />
          <div ref={words} className="absolute inset-x-0 bottom-0 px-[var(--margin)] pb-10 text-paper opacity-0 motion-reduce:opacity-100">
            <h2 className={`${GIANT} text-[clamp(2.75rem,min(7.4vw,14svh),7.5rem)]`}>
              <span className="block">Designed around</span>
              <span className="block text-[#bcd2ff]">your face.</span>
            </h2>
            <a href="#book" className="btn btn-light mt-7">
              Book a consultation <span className="btn-arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
