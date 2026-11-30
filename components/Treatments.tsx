import { TREATMENTS } from "@/lib/content";
import { asset } from "@/lib/asset";

const MARKS = ["var(--accent)", "#7f9cc9", "var(--ink)"];

/** The outline of a front tooth: the page's one shape, used as the bullet. */
function ToothMark({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 20 24" className="mr-2 inline-block h-[0.85em] w-auto align-[-0.06em]" aria-hidden="true">
      <path d="M2 2.5C2 1.1 3.2 0 4.6 0h10.8C16.8 0 18 1.1 18 2.5c0 7-1.6 13.6-3.3 19.4-.4 1.3-1.8 2.1-3.1 2.1H8.4c-1.3 0-2.7-.8-3.1-2.1C3.6 16.1 2 9.5 2 2.5Z" fill={color} transform="rotate(180 10 12)" />
    </svg>
  );
}

export default function Treatments() {
  return (
    <section id="treatments" aria-labelledby="treatments-title" className="overflow-x-clip py-[var(--section-gap)]">
      <div className="grid grid-cols-12 gap-x-6 gap-y-14">
        {/* a smile inside the arch of a tooth, held in view while the list scrolls */}
        <div className="col-span-12 lg:col-span-5">
          <div data-wipe className="relative ml-[var(--margin)] h-[calc(100svh-var(--nav-h)-48px)] max-h-[860px] overflow-hidden rounded-t-[999px] lg:sticky lg:top-[calc(var(--nav-h)+24px)] max-lg:mr-[var(--margin)] max-lg:h-[480px]">
            <img
              data-drift
              src={asset("/photos/smile-veneers.jpg")}
              alt="Close-up of a woman's smile with even, natural-looking porcelain veneers"
              width={1600}
              height={2000}
              className="absolute inset-0 h-full w-full object-cover object-[60%_55%]"
            />
          </div>
        </div>

        <div data-reveal className="col-span-12 px-[var(--margin)] lg:col-span-7 lg:pl-0">
          <h2 id="treatments-title" data-lines className="text-[length:var(--step-head)]">
            <span className="block">What we</span>
            <em className="block italic">can do for you.</em>
          </h2>
          <ul data-reveal className="mt-14 grid list-none grid-cols-1 gap-x-10 gap-y-11 p-0 md:grid-cols-3">
            {TREATMENTS.map((t, i) => (
              <li key={t.name}>
                <h3 className="font-sans text-[length:var(--step-body)] font-semibold leading-[1.3] tracking-normal max-md:-ml-[1.15em]">
                  <ToothMark color={MARKS[i % 3]} />
                  {t.name}
                </h3>
                <p className="mt-2 text-[length:var(--step-body)] leading-[1.5]">{t.text}</p>
                <p className="mt-2 text-[length:var(--step-small)] text-muted tabular">{t.meta}</p>
              </li>
            ))}
          </ul>
          <p className="mt-12 max-w-[60ch] text-[length:var(--step-small)] text-muted">
            Fees are a guide; your exact plan and fee are written down after your consultation. Financing over 12 to 24 months is available.
          </p>
        </div>
      </div>
    </section>
  );
}
