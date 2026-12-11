import { contactFaqs } from "../data/content";
import { Container } from "../ui/Container";
import { FaqList } from "../ui/FaqList";
import { SectionHeading } from "../ui/SectionHeading";

/** 7. Common support questions. */
export function ContactFaq() {
  return (
    <section className="bg-slate-50 py-16 sm:py-20">
      <Container>
        <div className="mx-auto max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Quick answers" description="You may find what you need right here." />
          <div className="mt-10">
            <FaqList items={contactFaqs} />
          </div>
        </div>
      </Container>
    </section>
  );
}
