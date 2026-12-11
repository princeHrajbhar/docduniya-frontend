import Link from "next/link";
import { buttonClass } from "../ui/button";
import { Container } from "../ui/Container";

/** 8. Closing call to action. */
export function AboutCta() {
  return (
    <section className="pb-16 sm:pb-20">
      <Container>
        <div className="rounded-3xl bg-slate-900 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <h2 className="text-2xl font-bold sm:text-3xl lg:text-4xl">Ready to find the right doctor?</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">Browse verified specialists, compare fees and book in under a minute.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/find-doctor" className={buttonClass("primary")}>Find a doctor</Link>
            <Link href="/contact" className={buttonClass("ghost")}>Talk to us</Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
