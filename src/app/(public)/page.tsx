import { HomeCta } from "@/components/public/home/HomeCta";
import { HomeFeaturedDoctors } from "@/components/public/home/HomeFeaturedDoctors";
import { HomeHero } from "@/components/public/home/HomeHero";
import { HomeHowItWorks } from "@/components/public/home/HomeHowItWorks";
import { HomeSpecialities } from "@/components/public/home/HomeSpecialities";
import { HomeStats } from "@/components/public/home/HomeStats";
import { HomeTestimonials } from "@/components/public/home/HomeTestimonials";
import { HomeWhyChooseUs } from "@/components/public/home/HomeWhyChooseUs";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeStats />
      <HomeSpecialities />
      <HomeHowItWorks />
      <HomeFeaturedDoctors />
      <HomeWhyChooseUs />
      <HomeTestimonials />
      <HomeCta />
    </>
  );
}
