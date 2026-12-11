import { aboutStats } from "../data/content";
import { Container } from "../ui/Container";

/** 4. DocDuniya by the numbers. */
export function AboutStats() {
  return (
    <section aria-label="DocDuniya by the numbers" className="py-16 sm:py-20">
      <Container>
        <dl className="grid grid-cols-2 gap-4 rounded-3xl bg-gradient-to-br from-teal-600 to-cyan-800 p-6 text-white sm:p-10 lg:grid-cols-4">
          {aboutStats.map((s) => (
            <div key={s.label} className="flex flex-col rounded-2xl bg-white/10 p-5 text-center ring-1 ring-white/15">
              <dt className="mt-1 text-xs text-teal-50/90 sm:text-sm">{s.label}</dt>
              <dd className="order-first text-xl font-extrabold sm:text-4xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
