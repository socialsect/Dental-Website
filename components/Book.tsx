"use client";

import { useState, type FormEvent } from "react";
import { CLINIC, TREATMENTS } from "@/lib/content";

/** The consultation request, cut like a coupon. No backend: it opens a pre-filled email. */
export default function Book() {
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = [
      `Name: ${d.get("name")}`,
      `Phone: ${d.get("phone")}`,
      `Email: ${d.get("email")}`,
      `Interested in: ${d.get("treatment")}`,
    ].join("\n");
    window.location.href = `mailto:${CLINIC.email}?subject=${encodeURIComponent("Smile consultation request")}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const field =
    "block h-[52px] w-full border-0 bg-[#2c4f92] px-4 text-[length:var(--step-body)] text-paper placeholder:text-[#c9d4ea] outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-paper";

  return (
    <section id="book" aria-labelledby="book-title" className="px-[var(--margin)] pb-[var(--section-gap)]">
      <div className="coupon mx-auto grid max-w-[1180px] grid-cols-[46fr_54fr] bg-accent text-paper max-lg:grid-cols-1">
        <div className="flex flex-col justify-between gap-10 p-12 max-lg:p-7 max-lg:pb-10">
          <h2 id="book-title" data-lines className="text-[clamp(2rem,1.2rem+2.6vw,3.5rem)] leading-[1]">
            <span className="block">Book your</span>
            <em className="block italic">smile consultation.</em>
          </h2>
          <div className="text-[length:var(--step-body)] leading-[1.55]">
            <p>
              60 minutes with your dentist, a 3D scan and an on-screen preview of your new smile. $250, credited in full to your treatment.
            </p>
            <p className="mt-4">
              Rather call?{" "}
              <a className="link tabular" href={CLINIC.phoneHref}>
                {CLINIC.phone}
              </a>
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="coupon-perf flex flex-col gap-2.5 p-12 max-lg:p-7 max-lg:pt-10">
          <label className="sr-only" htmlFor="b-name">Your name</label>
          <input id="b-name" name="name" required autoComplete="name" placeholder="Your name" className={field} />
          <label className="sr-only" htmlFor="b-phone">Phone</label>
          <input id="b-phone" name="phone" type="tel" required autoComplete="tel" placeholder="Phone" className={field} />
          <label className="sr-only" htmlFor="b-email">Email</label>
          <input id="b-email" name="email" type="email" required autoComplete="email" placeholder="Email" className={field} />
          <label className="sr-only" htmlFor="b-treatment">What would you like to change?</label>
          <select id="b-treatment" name="treatment" defaultValue="" required className={`${field} appearance-none`}>
            <option value="" disabled>
              What would you like to change?
            </option>
            {TREATMENTS.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name}
              </option>
            ))}
            <option value="Not sure yet">Not sure yet</option>
          </select>
          <button type="submit" className="mt-2 flex h-14 w-full cursor-pointer items-center justify-center gap-2 bg-ink text-[length:var(--step-body)] font-medium text-paper transition-colors hover:bg-black">
            Request my consultation <span aria-hidden="true">→</span>
          </button>
          <p className="min-h-[1.5em] text-[length:var(--step-small)] text-[#dce4f3]" aria-live="polite">
            {sent ? "Your email app should open with your request. We reply within one working day." : "We reply within one working day."}
          </p>
        </form>
      </div>
    </section>
  );
}
