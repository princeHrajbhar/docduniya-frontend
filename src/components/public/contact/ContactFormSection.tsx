import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { ContactForm } from "./ContactForm";

const promises = [
  "Reply within 2 working hours",
  "Dedicated help for doctors and clinics",
  "Your details are never shared",
];

/** 3. Message form with a short intro. */
export function ContactFormSection() {
  return (
    <section className="py-16 sm:py-20">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Send a message"
            title="Tell us how we can help"
            description="Fill in the form and the right person from our team will reach out to you."
          />
          <ul className="mt-8 space-y-3">
            {promises.map((p) => (
              <li key={p} className="flex items-center gap-3 text-slate-700">
                <span aria-hidden="true" className="grid h-6 w-6 place-items-center rounded-full bg-teal-100 text-xs text-teal-700">✓</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <ContactForm />
        </div>
      </Container>
    </section>
  );
}
