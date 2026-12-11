import { bookingSteps } from "../data/content";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

/** 4. The four booking steps. */
export function HomeHowItWorks() {
  return (
    <section className="bg-slate-50 py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="Simple process" title="How DocDuniya works" description="Getting care takes just four easy steps." />
        <div className="relative mt-12">
          <div aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-8 hidden h-0.5 bg-teal-200 lg:block" />
          <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {bookingSteps.map((step, i) => (
            <li key={step.title} className="relative text-center">
              <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full bg-teal-600 text-2xl font-bold text-white ring-8 ring-slate-50">
                {i + 1}
              </span>
              <h3 className="mt-5 text-lg font-semibold text-slate-900">{step.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-slate-600">{step.description}</p>
            </li>
          ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
