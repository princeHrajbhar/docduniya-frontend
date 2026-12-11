import { findDoctorSteps } from "../data/content";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

/** 5. Three steps to book. */
export function FindDoctorHowToBook() {
  return (
    <section className="bg-teal-50 py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="How to book" title="Book an appointment in 3 steps" />
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {findDoctorSteps.map((step, i) => (
            <li key={step.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-teal-100">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-teal-600 font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-slate-600">{step.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
