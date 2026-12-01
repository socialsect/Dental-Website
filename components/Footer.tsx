import { CLINIC } from "@/lib/content";

/** The close and the footer in one field: an invitation over the cropped name. */
export default function Footer() {
  return (
    <footer className="flex flex-col pb-6 bg-ink px-[var(--margin)] pt-[clamp(64px,8vw,120px)] text-bg">
      <div className="grid grid-cols-12 gap-x-6 gap-y-12">
        <div className="col-span-12 lg:col-span-7">
          <p className="font-serif text-[length:var(--step-head)] leading-[0.95] tracking-[-0.02em]">
            See your new smile
            <br />
            <em className="italic">before we begin.</em>
          </p>
          <a href="#book" className="btn btn-light mt-10 max-md:w-full">
            Book a consultation <span className="btn-arrow" aria-hidden="true">→</span>
          </a>
        </div>
        <div className="col-span-12 text-[length:var(--step-body)] leading-[1.6] md:col-span-6 lg:col-span-3 lg:col-start-10">
          {CLINIC.address.map((l) => (
            <p key={l}>{l}</p>
          ))}
          <p className="mt-4">
            <a className="link tabular" href={CLINIC.phoneHref}>
              {CLINIC.phone}
            </a>
          </p>
          <p>
            <a className="link" href={`mailto:${CLINIC.email}`}>
              {CLINIC.email}
            </a>
          </p>
          <dl className="mt-4 text-[#b7bccb]">
            {CLINIC.hours.map((h) => (
              <div key={h.days} className="flex justify-between gap-4">
                <dt>{h.days}</dt>
                <dd className="m-0 tabular">{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-auto pt-20">
        <p className="max-w-[70ch] text-[length:var(--step-small)] leading-[1.6] text-[#b7bccb]">
          © 2026 Opaline Cosmetic Dentistry, New York. A concept site: patient stories, names, prices and address are samples. Photographs
          by Isaiah McClean, arthur henrique, Vitaly Gariev, Josias Garibay, Kamal Dharma Teja Dasari, Kamal Hoseinianzade, Tony Litvyak,
          ola szkolda, melvin Ankrah, Bansah Photography, Alef Morais, Kate Kozyrka and Sincerely Media (Unsplash), Shiny Diamond and
          Ustinrafa (Pexels). &ldquo;Lab-hands-craft&rdquo; by ACE DNTL STUDIO, CC BY-SA 4.0, via Wikimedia Commons. Studio light: Poly
          Haven, CC0.
        </p>
        <div data-rise className="mt-8 overflow-hidden">
        <svg viewBox="0 0 1000 300" className="block w-full" aria-hidden="true">
          <text x="0" y="225" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="currentColor" style={{ fontFamily: "Zodiak, Georgia, serif", fontSize: 290 }}>
            Opaline
          </text>
        </svg>
        </div>
      </div>
    </footer>
  );
}
