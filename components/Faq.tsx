"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FAQ } from "@/lib/content";

/** The questions people ask first; one open at a time. */
export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" aria-labelledby="faq-title" className="py-[var(--section-gap)]">
      <div className="grid grid-cols-12 gap-x-6 px-[var(--margin)]">
        {/* heading on the left, held while the questions scroll beside it */}
        <div className="col-span-12 lg:col-span-4">
          <h2 id="faq-title" data-lines className="text-[length:var(--step-head)] lg:sticky lg:top-[calc(var(--nav-h)+5svh)]">
            <span className="block">Questions</span>
            <em className="block italic">people ask first.</em>
          </h2>
        </div>
        <div className="col-span-12 lg:col-span-7 lg:col-start-6">
          <div className="max-lg:mt-12">
            {FAQ.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.tab} className="mb-3 bg-paper">
                  <h3 className="font-sans text-[length:var(--step-lead)] font-medium tracking-[-0.01em]">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-${i}`}
                      id={`faq-q-${i}`}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      className="flex min-h-[84px] w-full cursor-pointer items-center justify-between gap-6 px-7 py-5 text-left max-md:min-h-[72px] max-md:px-5"
                    >
                      <span>{f.q}</span>
                      <span aria-hidden="true" className="text-[length:var(--step-lead)] leading-none transition-transform duration-300" style={{ transform: isOpen ? "rotate(45deg)" : "none" }}>
                        +
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-${i}`}
                        role="region"
                        aria-labelledby={`faq-q-${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[56ch] px-7 pb-7 text-[length:var(--step-body)] leading-[1.55] max-md:px-5 max-md:text-[length:var(--step-body)]">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
