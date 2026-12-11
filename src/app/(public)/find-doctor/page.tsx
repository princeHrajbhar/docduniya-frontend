import type { Metadata } from "next";
import { DoctorFinder } from "@/components/public/find-doctor/DoctorFinder";
import { FindDoctorConsultModes } from "@/components/public/find-doctor/FindDoctorConsultModes";
import { FindDoctorCta } from "@/components/public/find-doctor/FindDoctorCta";
import { FindDoctorFaq } from "@/components/public/find-doctor/FindDoctorFaq";
import { FindDoctorHero } from "@/components/public/find-doctor/FindDoctorHero";
import { FindDoctorHowToBook } from "@/components/public/find-doctor/FindDoctorHowToBook";
import { FindDoctorSpecialities } from "@/components/public/find-doctor/FindDoctorSpecialities";
import { FindDoctorTrust } from "@/components/public/find-doctor/FindDoctorTrust";
import type { FinderFilters } from "@/components/public/find-doctor/types";

export const metadata: Metadata = {
  title: "Find a Doctor – DocDuniya",
  description: "Search verified doctors by speciality, city and consultation type, and book in seconds.",
};

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function FindDoctorPage({ searchParams }: PageProps<"/find-doctor">) {
  const params = await searchParams;
  const mode = first(params.mode);
  const initial: Partial<FinderFilters> = {
    query: first(params.q),
    speciality: first(params.speciality),
    city: first(params.city),
    mode: mode === "clinic" || mode === "video" ? mode : "all",
  };

  return (
    <>
      <FindDoctorHero />
      <FindDoctorSpecialities active={initial.speciality ?? ""} />
      {/* Re-mount when the URL filters change so the finder picks them up. */}
      <DoctorFinder key={JSON.stringify(initial)} initial={initial} />
      <FindDoctorConsultModes />
      <FindDoctorHowToBook />
      <FindDoctorTrust />
      <FindDoctorFaq />
      <FindDoctorCta />
    </>
  );
}
