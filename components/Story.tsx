"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STEPS } from "@/lib/content";
import { asset } from "@/lib/asset";
import SceneGuard from "./three/SceneGuard";
import { DragSurface, Hotspots, ShadePicker } from "./HeroControls";
import { hero } from "@/lib/hero";

const StoryScene = dynamic(() => import("./three/StoryScene"), {
  ssr: false,
});

// sized by both width and height so it never runs into the tooth or off a short screen
const GIANT = "font-serif font-normal text-[clamp(2.75rem,min(6.2vw,11svh),6.75rem)] leading-[0.94] tracking-[-0.03em]";
const PANEL = "absolute inset-0 flex flex-col px-[var(--margin)] pt-[calc(var(--nav-h)+16px)] pb-6";
const MOVE = "translate-y-[var(--shift,0px)]";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * The hero and the story share one pinned screen. First the molar, which the
 * visitor can turn, recolour and explore; then the words change in place
 * around the front tooth while it performs each step.
 */
export default function Story() {
  const wrap = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const panels = useRef<(HTMLElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const heroBottom = useRef<HTMLDivElement>(null);

  // phones: measure the real space, so the title, the molar and the controls never overlap on any screen
  useEffect(() => {
    const st = stage.current;
    const head = backdrop.current;
    const foot = heroBottom.current;
    if (!st || !head || !foot) return;
    const measure = () => {
      const s = st.getBoundingClientRect();
      st.style.setProperty("--hero-bottom", `${Math.ceil(s.bottom - foot.getBoundingClientRect().top)}px`);
      const lines = head.querySelectorAll<HTMLElement>(".mask-line");
      if (lines.length < 2) return;
      const top = lines[0].getBoundingClientRect().bottom - s.top;
      const bottom = lines[1].getBoundingClientRect().top - s.top;
      hero.band = { top, bottom };
      st.style.setProperty("--band-top", `${Math.round(top)}px`);
    };
    // twice: the title moves once the bottom block's height is known
    const run = () => {
      measure();
      requestAnimationFrame(measure);
    };
    run();
    const ro = new ResizeObserver(run);
    [st, head, foot].forEach((el) => ro.observe(el));
    document.fonts?.ready.then(run);
    return () => ro.disconnect();
  }, []);
  const meterBar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = wrap.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const apply = (p: number) => {
      progress.current = p;
      const s = p * STEPS.length;
      stage.current?.style.setProperty("--glow", `${65 - 15 * clamp01(s)}%`);
      panels.current.forEach((panel, i) => {
        if (!panel) return;
        const d = s - i;
        const o = clamp01((0.5 - Math.abs(d)) / 0.2);
        panel.style.opacity = String(o);
        // a faded panel must not catch clicks
        panel.inert = o < 0.6;
        panel.style.setProperty("--shift", `${reduce ? 0 : Math.sign(d) * (1 - o) * -48}px`);
        panel.style.setProperty("--spin", `${reduce ? 0 : d * 38}deg`);
      });
      // the hero title leaves as the story begins
      if (backdrop.current) backdrop.current.style.opacity = String(clamp01(1 - s * 2.2));
      if (meterBar.current) meterBar.current.style.transform = `scaleX(${p})`;
      if (meter.current) meter.current.style.opacity = String(clamp01((s - 0.5) * 3));
    };
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => apply(self.progress),
      onRefresh: (self) => apply(self.progress),
    });
    apply(st.progress);
    return () => st.kill();
  }, []);

  const setPanel = (i: number) => (node: HTMLElement | null) => {
    panels.current[i] = node;
  };

  return (
    <section ref={wrap} id="top" className="relative" style={{ height: `${(STEPS.length + 1) * 100}svh` }} aria-labelledby="hero-title">
      {/* anchor for the navigation: lands on the first step */}
      <span id="how" className="absolute top-[100svh]" aria-hidden="true" />

      <div ref={stage} className="stage sticky top-0 h-[100svh] overflow-hidden">
        {/* the title, set huge behind the molar so the tooth stands in front of the words */}
        <div
          ref={backdrop}
          className="pointer-events-none absolute inset-x-0 top-[calc(var(--nav-h)+2svh)] bottom-[25svh] px-[var(--margin)] max-lg:top-[calc(var(--nav-h)+1svh)] max-lg:bottom-[calc(var(--hero-bottom,24svh)+6px)]"
        >
          <h1 id="hero-title" className="flex h-full flex-col justify-between font-serif text-[min(9.4vw,18svh)] leading-[0.86] tracking-[-0.045em] max-lg:text-[min(15.5vw,8.4svh)] max-lg:leading-[0.92] max-lg:tracking-[-0.03em]">
            {/* the molar stands in the gap between the words: beside them on wide screens, below "smile," on phones */}
            <span className="mask-line flex flex-col lg:flex-row lg:justify-between">
              <span className="self-start">Your new</span>{" "}
              <span className="self-end" style={{ animationDelay: "0.07s" }}>
                smile,
              </span>
            </span>
            <span className="mask-line block text-right">
              <em className="italic text-accent" style={{ animationDelay: "0.14s" }}>
                seen first.
              </em>
            </span>
          </h1>
        </div>
        <SceneGuard
          fallback={
            <img
              src={asset("/posters/tooth.jpg")}
              alt="A single tooth with its roots"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
          }
        >
          <StoryScene
            progress={progress}
            label="A 3D tooth. As you scroll, a front tooth is shown being scanned, gently shaped, fitted with a porcelain veneer and bonded with a curing light."
            className="pointer-events-none absolute inset-0"
          />
        </SceneGuard>

        <div ref={setPanel(0)} className={`${PANEL} pointer-events-none justify-end`}>
          <DragSurface />
          <Hotspots />
          <div ref={heroBottom} className="hero-in pointer-events-auto relative flex items-end justify-between gap-10 max-lg:flex-col-reverse max-lg:items-stretch max-lg:gap-4" style={{ animationDelay: "0.3s" }}>
            <div>
              <p className="max-w-[34ch] text-[length:var(--step-body)] leading-[1.5] max-lg:hidden">
                Porcelain veneers, whitening and smile makeovers on Madison Avenue, New York.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3 max-lg:mt-0">
                <a href="#book" className="btn max-md:w-full">
                  Book a consultation <span className="btn-arrow" aria-hidden="true">→</span>
                </a>
                <a href="#how" className="link text-[length:var(--step-body)] font-medium max-md:hidden">
                  See how it works
                </a>
              </div>
            </div>
            <ShadePicker />
            {/* phones: what the tooth can do, said once in plain words */}
            <p className="flex items-center justify-center gap-2 text-[0.8125rem] font-medium text-muted lg:hidden" aria-hidden="true">
              <span className="text-accent">↻</span> Swipe the tooth to turn it · tap
              <span className="grid size-4 place-items-center rounded-full bg-accent text-[0.7rem] leading-none text-accent-ink">+</span>
              to explore
            </p>
          </div>
        </div>

        <ol aria-label="How a porcelain veneer is made, step by step" className="m-0 list-none p-0">
          {STEPS.map((step, i) => (
            <li key={step.title} ref={setPanel(i + 1)} className={`${PANEL} justify-between opacity-0 lg:pt-[calc(var(--nav-h)+4svh)] lg:pb-14`}>
              <div className={MOVE}>
                <h2 className={GIANT}>
                  <span className="block">{step.head[0]}</span>
                  <em className="block italic text-accent lg:text-right">{step.head[1]}</em>
                </h2>
              </div>
              <div className={`${MOVE} max-lg:bg-paper max-lg:p-5 lg:max-w-[28%]`}>
                <h3 className="font-sans text-[length:var(--step-body)] font-semibold leading-[1.3] tracking-normal">
                  {step.when}: {step.title.toLowerCase()}
                </h3>
                <p className="mt-2 max-w-[42ch] text-[length:var(--step-body)] leading-[1.55] max-lg:text-[length:var(--step-small)]">
                  {step.text}
                </p>
              </div>
              <p
                className={`absolute right-[var(--margin)] bottom-[8svh] flex aspect-square w-[clamp(140px,min(12vw,22svh),210px)] rotate-[var(--spin,0deg)] flex-col items-center justify-center rounded-full text-center max-lg:hidden ${
                  i % 2 ? "bg-paper text-ink" : "bg-accent text-accent-ink"
                }`}
              >
                <span className="font-serif text-[clamp(1.75rem,min(2.6vw,5svh),3rem)] leading-none tabular">{step.badge.value}</span>
                <span className="mt-2 max-w-[13ch] text-[length:var(--step-small)] font-medium leading-[1.35]">{step.badge.label}</span>
              </p>
            </li>
          ))}
        </ol>

        <div ref={meter} className="absolute bottom-6 left-[var(--margin)] w-[min(340px,40%)] opacity-0 max-lg:hidden" aria-hidden="true">
          <span className="block h-1 bg-ink/10">
            <span ref={meterBar} className="block h-full origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
          </span>
        </div>
      </div>
    </section>
  );
}
