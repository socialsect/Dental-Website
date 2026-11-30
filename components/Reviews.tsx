import { REVIEWS } from "@/lib/content";
import { asset } from "@/lib/asset";

/** Patient stories, one aligned card each. */
export default function Reviews() {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-blush px-[var(--margin)] py-[var(--section-gap)]">
      <h2 id="reviews-title" data-lines className="text-[length:var(--step-head)]">
        <span className="block">Happy patients,</span>
        <em className="block italic">in their words.</em>
      </h2>

      <ul data-reveal className="mt-14 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-6">
        {REVIEWS.map((r, i) => (
          <li key={r.name} className={`flex bg-paper ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"} ${i === 4 ? "sm:max-lg:col-span-2" : ""}`}>
            <figure className={`m-0 flex w-full flex-col ${i < 2 ? "lg:flex-row" : ""}`}>
              <img
                src={asset(r.img)}
                alt={r.alt}
                width={600}
                height={600}
                loading="lazy"
                className={`aspect-square w-full object-cover object-[50%_25%] ${i < 2 ? "lg:aspect-auto lg:w-[46%] lg:self-stretch" : "lg:aspect-[5/4]"}`}
              />
              <div className="flex flex-1 flex-col justify-between gap-6 p-7">
                <blockquote className="m-0 text-[length:var(--step-body)] leading-[1.55]">&ldquo;{r.quote}&rdquo;</blockquote>
                <figcaption>
                  <span className="block font-serif text-[length:var(--step-lead)] leading-tight">{r.name}</span>
                  <span className="mt-1 block text-[length:var(--step-small)] text-muted">
                    {r.place} · {r.treatment}
                  </span>
                </figcaption>
              </div>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
