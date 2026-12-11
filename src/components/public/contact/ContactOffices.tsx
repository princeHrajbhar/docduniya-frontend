import { offices } from "../data/content";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

/** 4. Office addresses. */
export function ContactOffices() {
  return (
    <section id="offices" className="scroll-mt-20 bg-slate-50 py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="Our offices" title="Visit us in person" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {offices.map((o) => (
            <address key={o.city} className="rounded-2xl bg-white p-6 not-italic shadow-sm ring-1 ring-slate-200">
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">{o.label}</span>
              <h3 className="mt-4 text-xl font-bold text-slate-900">{o.city}</h3>
              <p className="mt-2 text-slate-600">{o.address}</p>
              <a href={`tel:${o.phone.replace(/\s/g, "")}`} className="mt-4 inline-block font-medium text-teal-700 hover:underline">
                {o.phone}
              </a>
            </address>
          ))}
        </div>
      </Container>
    </section>
  );
}
