import { whyChooseUs } from "../data/content";
import { Container } from "../ui/Container";

/** 6. Reasons to use DocDuniya. */
export function HomeWhyChooseUs() {
  return (
    <section className="bg-slate-900 py-16 text-white sm:py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-300">Why DocDuniya</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">Healthcare that&apos;s simple and built around you</h2>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {whyChooseUs.map((f) => (
            <div key={f.title} className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 transition hover:bg-white/10">
              <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-xl bg-teal-500/20 text-xl">{f.icon}</span>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-slate-300">{f.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
