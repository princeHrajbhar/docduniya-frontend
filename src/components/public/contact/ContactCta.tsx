import Link from "next/link";
import { buttonClass } from "../ui/button";
import { Container } from "../ui/Container";

/** 8. Closing call to action. */
export function ContactCta() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-br from-teal-600 to-cyan-800 p-8 text-white sm:p-10 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Need a doctor right now?</h2>
            <p className="mt-2 text-teal-50/90">Skip the wait and book a verified doctor in under a minute.</p>
          </div>
          <Link href="/find-doctor" className={buttonClass("light", "w-full shrink-0 md:w-auto")}>
            Find a doctor
          </Link>
        </div>
      </Container>
    </section>
  );
}
