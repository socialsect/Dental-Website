"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const LINKS = [
  { href: "#how", label: "How it works", ids: ["tooth", "plan"] },
  { href: "#whitening", label: "Whitening", ids: ["whitening"] },
  { href: "#treatments", label: "Treatments", ids: ["treatments"] },
  { href: "#reviews", label: "Reviews", ids: ["reviews", "faq"] },
];

/** The header stays put: clear over the opening, solid once the page moves, with a line showing how far you are. */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 12);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      // the section crossing the middle of the screen is the current one
      const mid = window.innerHeight / 2;
      let current = "";
      for (const link of LINKS) {
        for (const id of link.ids) {
          const r = document.getElementById(id)?.getBoundingClientRect();
          if (r && r.top <= mid && r.bottom > mid) current = link.href;
        }
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        scrolled || open ? "bg-paper shadow-[0_10px_30px_-22px_rgba(17,23,38,0.55)]" : "bg-transparent"
      }`}
    >
      <div className="grid h-[var(--nav-h)] grid-cols-[1fr_auto_1fr] items-center gap-4 px-[var(--margin)]">
        <a href="#top" className="justify-self-start font-serif text-[length:var(--step-lead)] leading-none tracking-[-0.02em] text-ink" aria-label="Opaline, back to top">
          Opaline
        </a>
        <nav aria-label="Main" className="max-lg:hidden">
          <ul className="m-0 flex list-none items-center gap-[clamp(24px,2.6vw,44px)] p-0">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={active === l.href ? "true" : undefined}
                  className="relative block whitespace-nowrap py-2 text-[1rem] font-medium leading-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 hover:after:scale-x-100 aria-[current]:text-accent aria-[current]:after:scale-x-100"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="col-start-3 flex items-center justify-end gap-3">
          <a href="#book" className="btn min-h-11 whitespace-nowrap px-5 text-[1rem] max-sm:hidden">
            Book a consultation
          </a>
          <button
            type="button"
            className="min-h-11 px-1 text-[1rem] font-semibold lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <span ref={bar} aria-hidden="true" className="absolute inset-x-0 bottom-0 block h-[3px] origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Main"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-[var(--margin)] top-[calc(var(--nav-h)+8px)] bg-ink px-6 py-6 text-bg lg:hidden"
          >
            <ul className="m-0 flex list-none flex-col gap-3 p-0 font-serif text-[length:var(--step-lead)]">
              {[...LINKS, { href: "#book", label: "Book a consultation" }].map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={() => setOpen(false)} className="block py-1">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
