"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Section entrances and the slow drift on photographs. Scrolling stays native;
 * the scroll scenes smooth themselves. Everything here is progressive: without
 * script the page is fully visible.
 */
export default function PageMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add("js");

    // section entrances: heading, then text, then picture, staggered
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll("[data-reveal], [data-wipe], [data-lines], [data-rise]").forEach((el) => io.observe(el));

    // slow drift on photographs, tied to scroll
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -6, scale: 1.12 },
          { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    });

    return () => {
      io.disconnect();
      ctx.revert();
    };
  }, []);

  return null;
}
