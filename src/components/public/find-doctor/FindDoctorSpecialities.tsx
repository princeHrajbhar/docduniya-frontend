import Link from "next/link";
import { specialities } from "../data/specialities";
import { Container } from "../ui/Container";

/** 2. Quick speciality shortcuts; they set the finder's speciality through the URL. */
export function FindDoctorSpecialities({ active }: { active: string }) {
  const chip = (isActive: boolean) =>
    `flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
      isActive ? "border-teal-600 bg-teal-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:text-teal-700"
    }`;

  return (
    <section aria-label="Browse by speciality" className="border-b border-slate-200 bg-white">
      <Container>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          <Link href="/find-doctor" scroll={false} aria-current={!active ? "true" : undefined} className={chip(!active)}>
            All specialities
          </Link>
          {specialities.map((s) => (
            <Link
              key={s.slug}
              href={`/find-doctor?speciality=${s.slug}`}
              scroll={false}
              aria-current={active === s.slug ? "true" : undefined}
              className={chip(active === s.slug)}
            >
              <span aria-hidden="true">{s.icon}</span>
              {s.name}
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
