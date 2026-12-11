import { doctors } from "../data/doctors";
import { PageHero } from "../ui/PageHero";

const highlights = ["✅ Verified doctors", "⭐ Genuine reviews", "💰 Fees shown upfront", "🎥 Video & in-clinic"];

/** 1. Page banner. */
export function FindDoctorHero() {
  return (
    <PageHero
      breadcrumb="Find a Doctor"
      eyebrow="Find a doctor"
      title="Book trusted doctors near you"
      description={`Search ${doctors.length} featured doctors by speciality, city or consultation type, and book a slot in seconds.`}
    >
      <ul className="mt-8 flex flex-wrap gap-2 text-sm">
        {highlights.map((h) => (
          <li key={h} className="rounded-full bg-white/15 px-4 py-1.5">{h}</li>
        ))}
      </ul>
    </PageHero>
  );
}
