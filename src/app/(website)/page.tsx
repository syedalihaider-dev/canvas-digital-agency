import type { Metadata } from "next";
import Hero from "@/sections/Home/Hero/Hero";
import BrandStatement from "@/sections/Home/BrandStatement/BrandStatement";
import Showreel from "@/sections/Home/Showreel/Showreel";
import Services from "@/sections/Home/Services/Services";
import FeaturedWork from "@/sections/Home/FeaturedWork/FeaturedWork";
import CreativeApproach from "@/sections/Home/CreativeApproach/CreativeApproach";
import Capabilities from "@/sections/Home/Capabilities/Capabilities";
import BrandExperience from "@/sections/Home/BrandExperience/BrandExperience";
import Credentials from "@/sections/Home/Credentials/Credentials";
import ContactCTA from "@/sections/Home/ContactCTA/ContactCTA";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: { absolute: SITE.title },
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <BrandStatement />
      <Showreel />
      <Services />
      <FeaturedWork />
      <CreativeApproach />
      <Capabilities />
      <BrandExperience />
      <Credentials />
      <ContactCTA />
    </>
  );
}
