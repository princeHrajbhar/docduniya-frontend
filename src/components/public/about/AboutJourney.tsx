import { milestones } from "../data/content";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

/** 6. Timeline of milestones. */
export function AboutJourney() {
  return (
    <section id="journey" className="scroll-mt-20 bg-slate-50 py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="Our journey" title="From 50 doctors to 10,000+" />
        <ol className="relative mx-auto mt-12 max-w-3xl border-l-2 border-teal-200 pl-8 sm:pl-10">
          {milestones.map((m) => (
            <li key={m.year} className="relative pb-10 last:pb-0">
              <span aria-hidden="true" className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-4 border-slate-50 bg-teal-600 ring-2 ring-teal-200 sm:-left-[49px]" />
              <p className="text-sm font-bold text-teal-700">{m.year}</p>
              <h3 className="mt-1 text-lg font-semibold text-slate-900">{m.title}</h3>
              <p className="mt-1 text-slate-600">{m.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
