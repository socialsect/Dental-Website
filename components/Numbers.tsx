"use client";

import { useEffect, useRef } from "react";

const FACTS = [
  { to: 2, decimals: 0, unit: "weeks", label: "from first visit to your new smile" },
  { to: 0.5, decimals: 1, unit: "mm", label: "of tooth gently shaped, thinner than a fingernail" },
  { to: 15, decimals: 0, unit: "years", label: "a porcelain veneer can last with good care" },
  { to: 8, decimals: 0, unit: "shades", label: "lighter in one 90-minute whitening visit" },
];

/** The whole treatment in four numbers that count up as they arrive. */
export default function Numbers() {
  const wrap = useRef<HTMLElement>(null);
  const nums = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const el = wrap.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    nums.current.forEach((n, i) => n && (n.textContent = (0).toFixed(FACTS[i].decimals)));
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          nums.current.forEach((n, i) => {
            if (!n) return;
            const t = Math.min(1, Math.max(0, (now - start - i * 160) / 1400));
            const eased = 1 - Math.pow(1 - t, 4);
            n.textContent = (FACTS[i].to * eased).toFixed(FACTS[i].decimals);
          });
          if (now - start < 1400 + FACTS.length * 160) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={wrap} aria-labelledby="numbers-title" className="bg-paper px-[var(--margin)] py-[var(--section-gap)]">
      <h2 id="numbers-title" data-lines className="max-w-[18ch] text-[length:var(--step-head)]">
        <span className="block">The whole treatment,</span>
        <em className="block italic text-accent">in four numbers.</em>
      </h2>
      <dl data-reveal className="mt-14 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {FACTS.map((f, i) => (
          <div key={f.unit} className="flex flex-col-reverse justify-end gap-4">
            <dt className="max-w-[24ch] text-[length:var(--step-body)] leading-[1.45]">{f.label}</dt>
            <dd className="m-0 font-serif leading-none tabular">
              <span
                ref={(n) => {
                  nums.current[i] = n;
                }}
                className="text-[clamp(4.5rem,min(9vw,16svh),8.5rem)] tracking-[-0.03em] text-ink"
              >
                {f.to.toFixed(f.decimals)}
              </span>
              <span className="ml-2 text-[length:var(--step-lead)] italic text-accent">{f.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
