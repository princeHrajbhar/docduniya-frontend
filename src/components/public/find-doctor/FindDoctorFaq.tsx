import { findDoctorFaqs } from "../data/content";
import { Container } from "../ui/Container";
import { FaqList } from "../ui/FaqList";
import { SectionHeading } from "../ui/SectionHeading";

/** 7. Booking questions. */
export function FindDoctorFaq() {
  return (
    <section className="bg-slate-50 py-16 sm:py-20">
      <Container>
        <div className="mx-auto max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Questions about booking" />
          <div className="mt-10">
            <FaqList items={findDoctorFaqs} />
          </div>
        </div>
      </Container>
    </section>
  );
}
