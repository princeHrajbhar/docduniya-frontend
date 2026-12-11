import Link from "next/link";
import { cities } from "../data/site";
import { specialities } from "../data/specialities";
import { Container } from "../ui/Container";
import { Avatar } from "../ui/Avatar";

/** 1. Hero banner with doctor search. */
export function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-teal-700 to-cyan-900 text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" />

      <Container className="relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-2 lg:py-28">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs sm:text-sm">
            🇮🇳 Trusted by 5 lakh+ patients across India
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
            Your health, <br />
            <span className="text-cyan-200">our priority.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base text-teal-50/90 sm:text-lg">
            Find and book India&apos;s top verified doctors for in-clinic visits or video consultations, all in one place.
          </p>

          <form action="/find-doctor" className="mt-8 grid gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:grid-cols-[1fr_auto_auto]">
            <label htmlFor="hero-q" className="sr-only">Search doctors or specialities</label>
            <input
              id="hero-q"
              name="q"
              placeholder="Search doctors, specialities…"
              className="min-w-0 rounded-xl px-4 py-3 text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500"
            />
            <label htmlFor="hero-city" className="sr-only">City</label>
            <select
              id="hero-city"
              name="city"
              defaultValue=""
              className="rounded-xl border border-slate-200 px-3 py-3 text-slate-700 outline-none focus:ring-2 focus:ring-teal-500 sm:border-0 sm:border-l sm:rounded-none"
            >
              <option value="">All cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button type="submit" className="rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white hover:bg-teal-700">
              Search
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-teal-100">Popular:</span>
            {specialities.slice(0, 4).map((s) => (
              <Link
                key={s.slug}
                href={`/find-doctor?speciality=${s.slug}`}
                className="rounded-full border border-white/30 px-3 py-1 text-teal-50 transition-colors hover:bg-white/10"
              >
                {s.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Decorative preview of a booking, hidden from small phones to keep the hero short. */}
        <div aria-hidden="true" className="relative mx-auto hidden w-full max-w-md sm:block">
          <div className="rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center gap-4">
              <Avatar name="Dr. Ananya Sharma" />
              <div>
                <p className="font-semibold">Dr. Ananya Sharma</p>
                <p className="text-sm text-teal-700">Cardiologist · 16 yrs exp.</p>
                <p className="text-sm text-slate-500"><span className="text-amber-400">★★★★★</span> 4.9 (1,284)</p>
              </div>
            </div>
            <p className="mt-6 text-sm font-medium text-slate-500">Available slots today</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
              {["4:30 PM", "5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM"].map((t, i) => (
                <span
                  key={t}
                  className={`rounded-lg border px-2 py-2 text-center ${i === 2 ? "border-teal-600 bg-teal-600 text-white" : "border-slate-200"}`}
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-6 rounded-xl bg-teal-600 py-3 text-center font-semibold text-white">Confirm booking · ₹900</div>
          </div>
          <div className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-slate-900 shadow-xl sm:-left-10">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-100 text-lg">✅</span>
            <div>
              <p className="text-sm font-semibold">Appointment confirmed</p>
              <p className="text-xs text-slate-500">Today, 5:30 PM</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
