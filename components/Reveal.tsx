"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { asset } from "@/lib/asset";

const WORDS = ["Porcelain veneers", "Whitening", "Smile makeovers", "Composite bonding", "Clear aligners"];

/** From the 3D tooth to a real smile: a circle opens onto the photograph. */
export default function Reveal() {
  const wrap = useRef<HTMLElement>(null);
  const win = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = wrap.current;
    const w = win.current;
    if (!el || !w || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        w,
        { clipPath: "circle(14% at 50% 50%)" },
        { clipPath: "circle(80% at 50% 50%)", ease: "none", scrollTrigger: { trigger: el, start: "top 70%", end: "top top", scrub: true } },
      );
      gsap.fromTo(
        w.querySelector("img"),
        { scale: 1.25 },
        { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <>
      <section ref={wrap} aria-labelledby="reveal-title" className="relative h-[100svh] overflow-hidden bg-blush">
        <div ref={win} className="absolute inset-0 overflow-hidden">
          <img
            src={asset("/photos/smile-lips.jpg")}
            alt="Close-up of a woman's smile: rose lipstick and bright, even white teeth"
            width={2000}
            height={1335}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-[42%_50%]"
          />
        </div>
        <h2 id="reveal-title" className="absolute bottom-0 left-0 bg-bg px-[var(--margin)] pt-6 pb-5 text-[length:var(--step-head)] max-md:right-0">
          This is what
          <br />
          <em className="italic">you walk out with.</em>
        </h2>
      </section>

      {/* a slow band naming everything the studio does */}
      <div className="overflow-hidden bg-ink py-5 text-bg">
        <p className="sr-only">{WORDS.join(", ")}</p>
        <div className="marquee flex w-max" aria-hidden="true">
          {[0, 1].map((k) => (
            <span key={k} className="flex">
              {WORDS.map((w) => (
                <span key={w} className="whitespace-nowrap px-8 font-serif text-[length:var(--step-lead)] italic">
                  {w}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
