import Link from "next/link";
import { consultModes } from "../data/content";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

/** 4. In-clinic vs video consultation. */
export function FindDoctorConsultModes() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="Consultation types" title="Consult the way that suits you" />
        <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
          {consultModes.map((m) => (
            <div key={m.title} className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
              <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-2xl bg-teal-50 text-3xl">{m.icon}</span>
              <h3 className="mt-5 text-xl font-bold text-slate-900">{m.title}</h3>
              <ul className="mt-4 flex-1 space-y-2">
                {m.points.map((p) => (
                  <li key={p} className="flex gap-2 text-slate-600">
                    <span aria-hidden="true" className="text-teal-600">✓</span>
                    {p}
                  </li>
                ))}
              </ul>
              <Link href={m.href} className="mt-6 font-semibold text-teal-700 hover:underline">
                {m.cta} →
              </Link>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
