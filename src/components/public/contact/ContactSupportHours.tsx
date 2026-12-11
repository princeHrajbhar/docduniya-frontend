import { supportHours } from "../data/content";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

/** 6. Support hours and emergency notice. */
export function ContactSupportHours() {
  return (
    <section className="pb-16 sm:pb-20">
      <Container className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <SectionHeading align="left" title="Support hours" description="All times are in IST." />
          <dl className="mt-6 divide-y divide-slate-100">
            {supportHours.map((h) => (
              <div key={h.day} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <dt className="text-slate-600">{h.day}</dt>
                <dd className="font-semibold text-slate-900">{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col justify-center rounded-3xl bg-rose-50 p-6 ring-1 ring-rose-200 sm:p-8">
          <span aria-hidden="true" className="text-4xl">🚑</span>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">Medical emergency?</h2>
          <p className="mt-2 text-slate-700">
            DocDuniya is not an emergency service. If you or someone near you needs urgent care, call the national emergency
            number or go to the nearest hospital.
          </p>
          <a href="tel:112" className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 font-semibold text-white hover:bg-rose-700">
            Call 112
          </a>
        </div>
      </Container>
    </section>
  );
}
