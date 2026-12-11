import type { Metadata } from "next";
import { AboutCta } from "@/components/public/about/AboutCta";
import { AboutHero } from "@/components/public/about/AboutHero";
import { AboutJourney } from "@/components/public/about/AboutJourney";
import { AboutMissionVision } from "@/components/public/about/AboutMissionVision";
import { AboutStats } from "@/components/public/about/AboutStats";
import { AboutStory } from "@/components/public/about/AboutStory";
import { AboutTeam } from "@/components/public/about/AboutTeam";
import { AboutValues } from "@/components/public/about/AboutValues";

export const metadata: Metadata = {
  title: "About Us – DocDuniya",
  description: "Learn about DocDuniya's story, mission, values and the team making healthcare easier to reach.",
};

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutStory />
      <AboutMissionVision />
      <AboutStats />
      <AboutValues />
      <AboutJourney />
      <AboutTeam />
      <AboutCta />
    </>
  );
}
