import { testimonials } from "../data/content";
import { Avatar } from "../ui/Avatar";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { StarRating } from "../ui/StarRating";

/** 7. What patients and doctors say. */
export function HomeTestimonials() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="Testimonials" title="Loved by patients and doctors" />
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="flex flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <StarRating rating={t.rating} />
              <blockquote className="mt-4 flex-1 text-slate-700">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <Avatar name={t.name} size="sm" />
                <div>
                  <p className="font-semibold text-slate-900">{t.name}</p>
                  <p className="text-sm text-slate-500">{t.meta}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
