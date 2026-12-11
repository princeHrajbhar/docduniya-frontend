import Link from "next/link";
import { specialities } from "../data/specialities";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

/** 3. Browse doctors by speciality. */
export function HomeSpecialities() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Specialities"
          title="Consult top doctors across specialities"
          description="From everyday illnesses to specialist care, find the right doctor in seconds."
        />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-4 md:grid-cols-4">
          {specialities.map((s) => (
            <Link
              key={s.slug}
              href={`/find-doctor?speciality=${s.slug}`}
              className="group rounded-2xl border border-slate-200 bg-white p-4 text-center transition hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg sm:p-6"
            >
              <span aria-hidden="true" className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-2xl transition group-hover:bg-teal-100 sm:h-14 sm:w-14">
                {s.icon}
              </span>
              <h3 className="mt-3 text-sm font-semibold text-slate-900 sm:mt-4 sm:text-base">{s.name}</h3>
              <p className="mt-1 hidden text-xs text-slate-500 sm:block">{s.description}</p>
              <p className="mt-2 text-xs font-medium text-teal-600">{s.doctors.toLocaleString("en-IN")}+ doctors</p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
