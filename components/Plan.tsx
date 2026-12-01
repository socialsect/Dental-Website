"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PLAN } from "@/lib/content";
import { asset } from "@/lib/asset";

// the day each group of the plan happens, for the counter beside the slip
const DAYS = [1, 3, 4, 14];
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * The treatment plan prints like a receipt as the page scrolls: one line at a
 * time, while the day counter beside it runs from the first visit to the last.
 */
export default function Plan() {
  const wrap = useRef<HTMLElement>(null);
  const lines = useRef<(HTMLElement | null)[]>([]);
  const groups = useRef<number[]>([]);
  const day = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const total = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = wrap.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = lines.current;
    const show = (p: number) => {
      // the counter follows the last line that has printed
      let g = 0;
      items.forEach((n, i) => {
        if (!n) return;
        const t = clamp((p * (items.length + 1) - i) * 1.6);
        n.style.opacity = String(t);
        n.style.translate = `0 ${(1 - t) * 14}px`;
        if (t > 0.5) g = Math.max(g, groups.current[i] ?? 0);
      });
      if (day.current) day.current.textContent = String(DAYS[g]).padStart(2, "0");
      if (label.current) label.current.textContent = PLAN[g].day;
      if (total.current) total.current.style.clipPath = `inset(0 ${100 - clamp((p - 0.86) / 0.12) * 100}% 0 0)`;
    };
    if (reduce) {
      show(1);
      return;
    }
    show(0);
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 55%",
      end: "bottom 85%",
      onUpdate: (self) => show(self.progress),
      onRefresh: (self) => show(self.progress),
    });
    return () => st.kill();
  }, []);

  // every printed line registers itself in reading order
  let n = 0;
  const line = (group = 0) => {
    const i = n++;
    groups.current[i] = group;
    return (node: HTMLElement | null) => {
      lines.current[i] = node;
    };
  };

  return (
    <section ref={wrap} id="plan" aria-labelledby="plan-title" className="py-[var(--section-gap)]">
      <div className="grid grid-cols-12 gap-x-6 gap-y-12 px-[var(--margin)]">
        <div className="col-span-12 lg:col-span-6">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+5svh)]">
            <h2 id="plan-title" data-lines className="text-[length:var(--step-head)]">
              <span className="block">Three visits,</span>
              <em className="block italic">about two weeks.</em>
            </h2>
            <p className="mt-6 max-w-[38ch] text-[length:var(--step-body)] leading-[1.55]">
              A typical plan for six to ten porcelain veneers. You leave the second visit wearing a trial smile, so nobody sees you without
              teeth in between.
            </p>
            <p className="mt-8 flex items-end gap-5" aria-hidden="true">
              <span className="font-serif text-[clamp(5rem,min(11vw,20svh),10rem)] leading-[0.8] tabular text-accent">
                <span className="mr-2 align-top text-[length:var(--step-lead)] text-ink">Day</span>
                <span ref={day}>01</span>
              </span>
              <span ref={label} className="pb-2 text-[length:var(--step-body)] font-semibold">
                {PLAN[0].day}
              </span>
            </p>
            <img
              src={asset("/photos/lab-craft.webp")}
              alt="A ceramist's hands finishing a set of porcelain teeth with a fine brush"
              width={1600}
              height={1000}
              loading="lazy"
              data-wipe
              className="mt-8 aspect-[16/9] w-full max-w-[460px] object-cover max-lg:hidden"
            />
          </div>
        </div>

        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <div className="slip-cut mx-auto w-full max-w-[520px] lg:mr-0 bg-paper px-8 pt-9 pb-12 text-[length:var(--step-body)] leading-[1.45] tabular max-md:px-5">
            <p ref={line()} className="flex justify-between font-medium">
              <span>Opaline, Madison Ave</span>
              <span>Treatment plan</span>
            </p>
            {PLAN.map((g, gi) => (
              <div key={g.day} className="mt-8">
                <h3 ref={line(gi)} className="flex items-baseline gap-3 font-sans text-[length:var(--step-body)] font-semibold tracking-normal">
                  <span className="font-serif text-[length:var(--step-lead)] font-normal text-accent">Day {DAYS[gi]}</span>
                  {g.day}
                </h3>
                <ul className="mt-2 list-none p-0">
                  {g.rows.map((r) => (
                    <li key={r.what} ref={line(gi)} className="flex items-baseline py-1.5">
                      <span>{r.what}</span>
                      <span className="leader" aria-hidden="true" />
                      <span className="shrink-0">{r.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p
              ref={(node) => {
                total.current = node;
                line(PLAN.length - 1)(node);
              }}
              className="-mx-8 mt-9 flex h-12 items-center justify-between bg-accent px-8 font-medium text-accent-ink max-md:-mx-5 max-md:px-5"
            >
              <span>Your new smile</span>
              <span>about 14 days</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
