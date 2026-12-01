"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CLINIC } from "@/lib/content";
import { asset } from "@/lib/asset";

const LINKS = [
  { href: "#how", label: "How it works", ids: ["plan"] },
  { href: "#whitening", label: "Whitening", ids: ["whitening"] },
  { href: "#treatments", label: "Treatments", ids: ["treatments"] },
  { href: "#reviews", label: "Reviews", ids: ["reviews", "faq"] },
];

// the full-screen menu says what is behind each link
const MENU = [
  { href: "#how", label: "How it works", note: "Watch a veneer being made, step by step" },
  { href: "#whitening", label: "Whitening", note: "A real smile, brighter shade by shade" },
  { href: "#treatments", label: "Treatments", note: "Veneers, makeovers, bonding and fees" },
  { href: "#reviews", label: "Reviews", note: "Patients, in their own words" },
  { href: "#book", label: "Book a visit", note: "60 minutes, a 3D scan and your preview" },
];

type Smooth = { stop: () => void; start: () => void };
const lenis = () => (window as Window & { __lenis?: Smooth }).__lenis;

const EASE = [0.16, 1, 0.3, 1] as const;

/** The header stays put: clear over the opening, solid once the page moves, with a line showing how far you are. */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const bar = useRef<HTMLSpanElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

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

  // while the menu is open the page holds still, Escape closes it, focus moves in and back out
  useEffect(() => {
    if (!open) return;
    lenis()?.stop();
    document.documentElement.style.overflow = "hidden";
    const id = setTimeout(() => firstLink.current?.focus(), 350);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const button = toggle.current;
    return () => {
      clearTimeout(id);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis()?.start();
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  // a link inside the menu: let the page move again before the smooth scroll starts
  const go = () => {
    lenis()?.start();
    document.documentElement.style.overflow = "";
    setOpen(false);
  };

  const onDark = open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        open ? "bg-transparent" : scrolled ? "bg-paper shadow-[0_10px_30px_-22px_rgba(17,23,38,0.55)]" : "bg-transparent"
      }`}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "circle(0% at 100% 0%)" }}
            animate={{ clipPath: "circle(150% at 100% 0%)" }}
            exit={{ clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: 0.75, ease: EASE }}
            className="fixed inset-0 overflow-y-auto bg-ink text-paper"
          >
            <div className="grid min-h-full grid-cols-12 gap-x-6 px-[var(--margin)] pt-[calc(var(--nav-h)+4svh)] pb-8">
              <nav aria-label="Menu" className="col-span-12 flex flex-col justify-center lg:col-span-7">
                <ul className="m-0 list-none p-0">
                  {MENU.map((m, i) => (
                    <li key={m.href} className="overflow-hidden border-b border-paper/12 last:border-b-0">
                      <motion.a
                        ref={i === 0 ? firstLink : undefined}
                        href={m.href}
                        onClick={go}
                        initial={{ y: "110%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "110%" }}
                        transition={{ duration: 0.8, ease: EASE, delay: 0.18 + i * 0.06 }}
                        className="group flex items-baseline justify-between gap-6 py-[1.4svh] outline-none focus-visible:text-[#bcd2ff]"
                      >
                        <span className="font-serif text-[min(8.4vw,9.5svh)] leading-[1.05] tracking-[-0.03em] transition-[font-style,color,transform] duration-300 group-hover:translate-x-3 group-hover:text-[#bcd2ff] group-hover:italic">
                          {m.label}
                        </span>
                        <span className="max-w-[30ch] text-right text-[length:var(--step-small)] text-paper/65 max-md:hidden">{m.note}</span>
                      </motion.a>
                    </li>
                  ))}
                </ul>
              </nav>

              <motion.aside
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.45 }}
                className="col-span-12 mt-10 flex flex-col justify-between gap-8 lg:col-span-4 lg:col-start-9 lg:mt-0"
              >
                <img
                  src={asset("/photos/smile-lips.jpg")}
                  alt=""
                  width={2000}
                  height={1335}
                  className="h-[min(50svh,440px)] w-full object-cover object-[42%_50%] max-lg:hidden"
                />
                <div className="grid grid-cols-2 gap-6 text-[length:var(--step-small)] leading-[1.6] text-paper/80">
                  <div>
                    {CLINIC.address.map((l) => (
                      <p key={l}>{l}</p>
                    ))}
                  </div>
                  <div>
                    <p>
                      <a className="link" href={CLINIC.phoneHref}>
                        {CLINIC.phone}
                      </a>
                    </p>
                    <p>
                      <a className="link" href={`mailto:${CLINIC.email}`}>
                        {CLINIC.email}
                      </a>
                    </p>
                  </div>
                </div>
                <a href="#book" onClick={go} className="btn btn-light w-full">
                  Book a consultation <span className="btn-arrow" aria-hidden="true">→</span>
                </a>
              </motion.aside>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative grid h-[var(--nav-h)] grid-cols-[1fr_auto_1fr] items-center gap-4 px-[var(--margin)]">
        <a
          href="#top"
          onClick={open ? go : undefined}
          className={`justify-self-start font-serif text-[length:var(--step-lead)] leading-none tracking-[-0.02em] transition-colors duration-300 ${onDark ? "text-paper" : "text-ink"}`}
          aria-label="Opaline, back to top"
        >
          Opaline
        </a>
        <nav aria-label="Main" className={`max-lg:hidden transition-opacity duration-300 ${open ? "pointer-events-none opacity-0" : ""}`}>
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
          <a href="#book" className={`btn min-h-11 whitespace-nowrap px-5 text-[1rem] transition-opacity duration-300 max-sm:hidden ${open ? "pointer-events-none opacity-0" : ""}`}>
            Book a consultation
          </a>
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
            className={`group flex min-h-11 cursor-pointer items-center gap-3 pl-3 text-[1rem] font-medium transition-colors duration-300 ${onDark ? "text-paper" : "text-ink"}`}
          >
            <span className="max-sm:sr-only">{open ? "Close" : "Menu"}</span>
            {/* two lines that cross into an X */}
            <span aria-hidden="true" className="relative block h-[10px] w-6">
              <span className={`absolute left-0 block h-[1.5px] w-full rounded-full bg-current transition-transform duration-500 ${open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 block h-[1.5px] w-full rounded-full bg-current transition-transform duration-500 ${open ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"}`} />
            </span>
          </button>
        </div>
      </div>
      <span
        ref={bar}
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-0 block h-[3px] origin-left bg-accent transition-opacity duration-300 ${open ? "opacity-0" : ""}`}
        style={{ transform: "scaleX(0)" }}
      />
    </header>
  );
}
