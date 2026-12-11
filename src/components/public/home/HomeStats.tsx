import { homeStats } from "../data/content";
import { Container } from "../ui/Container";

/** 2. Key numbers strip under the hero. */
export function HomeStats() {
  return (
    <section aria-label="DocDuniya in numbers" className="border-b border-slate-200 bg-teal-50">
      <Container>
        <dl className="grid grid-cols-2 gap-y-6 py-8 lg:grid-cols-4 lg:divide-x lg:divide-teal-200">
          {homeStats.map((s) => (
            <div key={s.label} className="flex flex-col text-center">
              <dt className="text-xs font-medium text-slate-600 sm:text-sm">{s.label}</dt>
              <dd className="order-first text-2xl font-extrabold text-teal-700 sm:text-3xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
