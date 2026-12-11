import { coreValues } from "../data/content";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

/** 5. The values we work by. */
export function AboutValues() {
  return (
    <section className="pb-16 sm:pb-20">
      <Container>
        <SectionHeading eyebrow="Our values" title="What we stand for" description="Four principles guide every product decision we make." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {coreValues.map((v) => (
            <div key={v.title} className="rounded-2xl border border-slate-200 p-6 text-center transition hover:border-teal-300 hover:shadow-lg">
              <span aria-hidden="true" className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-teal-50 text-2xl">{v.icon}</span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{v.title}</h3>
              <p className="mt-2 text-slate-600">{v.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
