import { trustPoints } from "../data/content";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

/** 6. Why patients can trust the listings. */
export function FindDoctorTrust() {
  return (
    <section className="py-16 sm:py-20">
      <Container className="grid items-center gap-10 lg:grid-cols-[1fr_1.5fr]">
        <SectionHeading
          align="left"
          eyebrow="Trust & safety"
          title="Every doctor, checked and verified"
          description="We do the homework so you can book with confidence."
        />
        <div className="grid gap-4 sm:grid-cols-3">
          {trustPoints.map((t) => (
            <div key={t.title} className="rounded-2xl border border-slate-200 p-5">
              <span aria-hidden="true" className="text-3xl">{t.icon}</span>
              <h3 className="mt-3 font-semibold text-slate-900">{t.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{t.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
