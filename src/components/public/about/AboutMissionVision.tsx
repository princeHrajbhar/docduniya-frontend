import { missionVision } from "../data/content";
import { Container } from "../ui/Container";

/** 3. Mission, vision and promise. */
export function AboutMissionVision() {
  return (
    <section className="bg-slate-50 py-16 sm:py-20">
      <Container className="grid gap-6 md:grid-cols-3">
        {missionVision.map((item) => (
          <div key={item.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
            <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-xl bg-teal-50 text-2xl">{item.icon}</span>
            <h2 className="mt-4 text-xl font-bold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-slate-600">{item.description}</p>
          </div>
        ))}
      </Container>
    </section>
  );
}
