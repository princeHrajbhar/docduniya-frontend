import Link from "next/link";
import { siteConfig } from "../data/site";
import { buttonClass } from "../ui/button";
import { Container } from "../ui/Container";

/** 8. Help for people who couldn't find the right doctor. */
export function FindDoctorCta() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="rounded-3xl bg-slate-900 px-6 py-12 text-center text-white sm:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Can&apos;t find the right doctor?</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">
            Tell us what you need and our care team will help you find a suitable specialist, free of charge.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/contact" className={buttonClass("primary")}>Request a callback</Link>
            <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className={buttonClass("ghost")}>
              Call {siteConfig.phone}
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
