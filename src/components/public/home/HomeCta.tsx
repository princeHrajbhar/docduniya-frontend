import Link from "next/link";
import { buttonClass } from "../ui/button";
import { Container } from "../ui/Container";

/** 8. Closing call to action for patients and doctors. */
export function HomeCta() {
  return (
    <section className="pb-16 sm:pb-20">
      <Container>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-gradient-to-br from-teal-600 to-cyan-800 p-8 text-white sm:p-10">
            <h2 className="text-2xl font-bold sm:text-3xl">Talk to a doctor in 10 minutes</h2>
            <p className="mt-3 text-teal-50/90">Skip the queue with a video consultation from home, starting at just ₹299.</p>
            <Link href="/find-doctor?mode=video" className={buttonClass("light", "mt-6")}>
              Consult now
            </Link>
          </div>
          <div className="rounded-3xl bg-amber-50 p-8 ring-1 ring-amber-200 sm:p-10">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Are you a doctor?</h2>
            <p className="mt-3 text-slate-600">Join 10,000+ doctors reaching new patients and managing appointments with ease.</p>
            <Link href="/contact" className={buttonClass("primary", "mt-6")}>
              Join DocDuniya
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
