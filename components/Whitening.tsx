"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SHADE_STEPS } from "@/lib/content";
import { asset } from "@/lib/asset";

// The visible teeth in smile-close.jpg (2000 × 3000), as a polygon in % of the image,
// turned into a soft-edged mask so the tint never shows a hard outline.
const PTS: [number, number][] = [
  [0, 33], [6.4, 33.2], [19, 34], [28.7, 36], [41.5, 39], [54, 41.2], [63.8, 45], [70, 48.4], [77, 52.4],
  [70, 54.6], [63.8, 54.6], [44.6, 50.8], [25.5, 45.8], [6.4, 40.8], [0, 40],
];
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><filter id="f"><feGaussianBlur stdDeviation="0.35"/></filter><polygon points="${PTS.map((p) => p.join(",")).join(" ")}" fill="white" filter="url(#f)"/></svg>`;
const MASK = `url("data:image/svg+xml,${encodeURIComponent(SVG)}")`;
const masked = { WebkitMaskImage: MASK, maskImage: MASK, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" } as const;

// how much stain and how much brightening each shade step shows on the real smile
const STAIN = [0.62, 0.42, 0.26, 0.12, 0.03, 0];
const BRIGHT = [0, 0, 0, 0.04, 0.12, 0.2];
const LAST = SHADE_STEPS.length - 1;

/** value between two neighbouring steps, so the colour flows instead of jumping */
const between = (list: number[], v: number) => {
  const a = Math.floor(v);
  const b = Math.min(LAST, a + 1);
  return list[a] + (list[b] - list[a]) * (v - a);
};

/**
 * The live thing: the section holds still while scrolling walks the smile
 * through the shade guide, A3 to BL1, one step after another. The slider can
 * take over at any point.
 */
export default function Whitening() {
  const [i, setI] = useState(0);
  const touched = useRef(false);
  const ref = useRef<HTMLElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const stain = useRef<HTMLDivElement>(null);
  const bright = useRef<HTMLDivElement>(null);
  const value = useRef({ v: 0 });
  const shade = SHADE_STEPS[i];

  // paint a (possibly fractional) shade straight onto the photograph
  const paint = (v: number) => {
    if (stain.current) stain.current.style.opacity = String(between(STAIN, v));
    if (bright.current) bright.current.style.opacity = String(between(BRIGHT, v) * 3);
    if (range.current && document.activeElement !== range.current) range.current.value = String(v);
    setI(Math.round(v));
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    const shadeValue = value.current;
    if (!el) return;
    paint(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const st = ScrollTrigger.create({
      trigger: el,
      // on wide screens the section is pinned by CSS, so the whole run happens in place
      start: () => (window.innerWidth >= 1024 ? "top top" : "top 70%"),
      end: () => (window.innerWidth >= 1024 ? "bottom bottom" : "bottom 40%"),
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (touched.current) return;
        // ease towards the scroll position so the colour glides
        gsap.to(value.current, {
          v: self.progress * LAST,
          duration: 0.6,
          ease: "power2.out",
          overwrite: true,
          onUpdate: () => paint(value.current.v),
        });
      },
    });
    return () => {
      st.kill();
      gsap.killTweensOf(shadeValue);
    };
  }, []);

  return (
    <section ref={ref} id="whitening" aria-labelledby="whitening-title" className="relative bg-sky lg:h-[300svh]">
      <div className="py-[var(--section-gap)] lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:items-center lg:pt-[calc(var(--nav-h)+3svh)] lg:pb-[4svh]">
        <div className="grid w-full grid-cols-12 items-center gap-x-6 gap-y-10 px-[var(--margin)]">
          <div className="col-span-12 lg:col-span-6">
            <h2 id="whitening-title" data-lines className="text-[length:var(--step-head)]">
              <span className="block">Whitening,</span>
              <em className="block italic">shade by shade.</em>
            </h2>
            <p className="mt-6 max-w-[42ch] text-[length:var(--step-body)] leading-[1.55]">
              Dentists measure tooth colour with a shade guide, from A3 (a typical stained tooth) to BL1 (the brightest). One 90-minute
              in-office session usually lifts teeth four to eight shades. Keep scrolling, or drag the slider, to watch a real smile whiten.
            </p>

            <p className="mt-8 flex items-baseline gap-4" aria-live="polite">
              <span className="font-serif text-[clamp(3rem,min(6vw,10svh),5.5rem)] leading-none tabular text-accent">{shade.id}</span>
              <span className="text-[length:var(--step-body)] font-medium">
                Step {i + 1} of {SHADE_STEPS.length}: {shade.label.toLowerCase()}
              </span>
            </p>

            <label htmlFor="shade" className="sr-only">
              Tooth shade
            </label>
            <input
              ref={range}
              id="shade"
              type="range"
              min={0}
              max={LAST}
              step="any"
              defaultValue={0}
              aria-valuetext={`${shade.id}, ${shade.label}`}
              onChange={(e) => {
                touched.current = true;
                gsap.killTweensOf(value.current);
                value.current.v = Number(e.target.value);
                paint(value.current.v);
              }}
              onPointerUp={(e) => {
                // settle on the nearest real shade when the thumb is let go
                const snap = Math.round(Number(e.currentTarget.value));
                gsap.to(value.current, { v: snap, duration: 0.35, ease: "power2.out", overwrite: true, onUpdate: () => paint(value.current.v) });
                e.currentTarget.value = String(snap);
              }}
              className="shade-range mt-4"
            />
            <ol className="m-0 mt-1 flex list-none justify-between p-0 text-[length:var(--step-small)] tabular" aria-hidden="true">
              {SHADE_STEPS.map((s, k) => (
                <li key={s.id} className={`transition-colors duration-300 ${k <= i ? "font-semibold text-accent" : "text-muted"}`}>
                  {s.id}
                </li>
              ))}
            </ol>
          </div>

          {/* the real smile; a multiply layer masked to the teeth carries the stain */}
          <figure className="col-span-12 m-0 lg:col-span-6 lg:col-start-7">
            <div data-wipe className="relative aspect-[4/3] overflow-hidden lg:max-h-[calc(100svh-var(--nav-h)-14svh)] lg:w-full">
              <div className="absolute inset-0 origin-[40%_50%] scale-[1.35]">
                <div className="absolute left-0 top-1/2 aspect-[2/3] w-full -translate-y-[44%]">
                  <img
                    src={asset("/photos/smile-close.jpg")}
                    alt="Close-up of a smile with rose lipstick; the teeth change colour as the shade changes"
                    width={2000}
                    height={3000}
                    className="absolute inset-0 h-full w-full"
                  />
                  <div ref={stain} aria-hidden="true" className="absolute inset-0" style={{ ...masked, background: "#c99b52", mixBlendMode: "multiply", opacity: STAIN[0] }} />
                  <div ref={bright} aria-hidden="true" className="absolute inset-0" style={{ ...masked, background: "#ffffff", mixBlendMode: "soft-light", opacity: 0 }} />
                </div>
              </div>
            </div>
            <figcaption className="mt-3 text-[length:var(--step-small)] text-muted">
              Shade shown: {shade.id}. A simulation for illustration.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
