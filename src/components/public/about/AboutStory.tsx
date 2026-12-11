import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

/** 2. Who we are and why we started. */
export function AboutStory() {
  return (
    <section className="py-16 sm:py-20">
      <Container className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading align="left" eyebrow="Our story" title="Born from a long wait in a hospital corridor" />
          <div className="mt-6 space-y-4 text-slate-600">
            <p>
              In 2019, our co-founder spent six hours trying to find a cardiologist for his father. Phone lines were busy, fees
              were unclear and nobody could say who was available. DocDuniya started with a simple question: why is finding a
              doctor this hard?
            </p>
            <p>
              Today we help lakhs of families find the right doctor, compare fees and book a slot in under a minute, whether
              they live in a metro or a small town.
            </p>
          </div>
        </div>

        <div aria-hidden="true" className="relative">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid aspect-[4/5] place-items-center rounded-3xl bg-gradient-to-br from-teal-100 to-cyan-100 text-6xl sm:text-7xl">👩‍⚕️</div>
            <div className="mt-10 grid aspect-[4/5] place-items-center rounded-3xl bg-gradient-to-br from-amber-100 to-rose-100 text-6xl sm:text-7xl">👨‍👩‍👧</div>
          </div>
          <div className="absolute -bottom-6 left-1/2 w-max -translate-x-1/2 rounded-2xl bg-white px-6 py-4 text-center shadow-xl ring-1 ring-slate-200">
            <p className="text-2xl font-extrabold text-teal-700">25 Lakh+</p>
            <p className="text-sm text-slate-500">consultations booked</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
