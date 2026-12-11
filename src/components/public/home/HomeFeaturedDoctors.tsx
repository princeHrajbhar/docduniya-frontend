import Link from "next/link";
import { featuredDoctors } from "../data/doctors";
import { buttonClass } from "../ui/button";
import { Container } from "../ui/Container";
import { DoctorCard } from "../ui/DoctorCard";
import { SectionHeading } from "../ui/SectionHeading";

/** 5. A few highly rated doctors. */
export function HomeFeaturedDoctors() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow="Meet the experts"
            title="Top-rated doctors near you"
            description="Every profile is verified against the doctor's medical council registration."
          />
          <Link href="/find-doctor" className={buttonClass("secondary", "shrink-0")}>
            View all doctors →
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {featuredDoctors.map((d) => (
            <DoctorCard key={d.id} doctor={d} />
          ))}
        </div>
      </Container>
    </section>
  );
}
