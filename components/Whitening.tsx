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

/**
 * The live thing: drag the shade and watch a real smile whiten.
 */
export default function Whitening() {
  const [i, setI] = useState(0);
  const touched = useRef(false);
  const ref = useRef<HTMLElement>(null);
  const shade = SHADE_STEPS[i];

  // scrolling through the section whitens the smile, shade by shade, until the slider is touched
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 60%",
      end: "bottom 70%",
      onUpdate: (self) => {
        if (touched.current) return;
        setI(Math.round(self.progress * (SHADE_STEPS.length - 1)));
      },
    });
    return () => st.kill();
  }, []);

  return (
    <section ref={ref} id="whitening" aria-labelledby="whitening-title" className="relative overflow-hidden bg-sky py-[var(--section-gap)]">
      <div className="grid grid-cols-12 gap-x-6 gap-y-12 px-[var(--margin)]">
        <div data-reveal className="col-span-12 lg:col-span-5">
          <h2 id="whitening-title" data-lines className="text-[length:var(--step-head)]">
            <span className="block">Whitening,</span>
            <em className="block italic">shade by shade.</em>
          </h2>
          <p className="mt-8 max-w-[42ch] text-[length:var(--step-body)] leading-[1.55]">
            Dentists measure tooth colour with a shade guide, from A3 (a typical stained tooth) to BL1 (the brightest). One 90-minute
            in-office session usually lifts teeth four to eight shades. Scroll, or drag the slider, to watch a real smile whiten.
          </p>
          <label htmlFor="shade" className="mt-10 flex items-baseline justify-between gap-4 text-[length:var(--step-small)] font-medium">
            <span>Drag or scroll to whiten</span>
            <span className="tabular" aria-hidden="true">
              {shade.id}, {shade.label.toLowerCase()}
            </span>
          </label>
          <input
            id="shade"
            type="range"
            min={0}
            max={SHADE_STEPS.length - 1}
            step={1}
            value={i}
            aria-valuetext={`${shade.id}, ${shade.label}`}
            onChange={(e) => {
              touched.current = true;
              setI(Number(e.target.value));
            }}
            className="shade-range mt-2"
          />
          <div className="mt-1 flex justify-between text-[length:var(--step-small)] tabular text-muted" aria-hidden="true">
            {SHADE_STEPS.map((s) => (
              <span key={s.id}>{s.id}</span>
            ))}
          </div>
        </div>

        {/* the real smile; a multiply layer clipped to the teeth carries the stain */}
        <figure className="col-span-12 m-0 lg:col-span-6 lg:col-start-7">
          <div data-wipe className="relative aspect-[4/3] overflow-hidden">
            <div className="absolute inset-0 origin-[40%_50%] scale-[1.35]">
              <div className="absolute left-0 top-1/2 aspect-[2/3] w-full -translate-y-[44%]">
                <img
                  src={asset("/photos/smile-close.jpg")}
                  alt="Close-up of a smile with rose lipstick; the teeth change colour as the shade slider moves"
                  width={2000}
                  height={3000}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{ ...masked, background: "#c99b52", mixBlendMode: "multiply", opacity: STAIN[i] }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{ ...masked, background: "#ffffff", mixBlendMode: "soft-light", opacity: BRIGHT[i] * 3 }}
                />
              </div>
            </div>
          </div>
          <figcaption className="mt-3 text-[length:var(--step-small)] text-muted">Shade shown: {shade.id}. A simulation for illustration.</figcaption>
        </figure>
      </div>

    </section>
  );
}
