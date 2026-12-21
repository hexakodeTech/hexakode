import React from "react";
import dynamic from "next/dynamic";
import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/home/HeroSection";
import Footer from "@/components/layout/Footer";
import { getPublishedProjects } from "@/modules/portfolio/services/portfolio.service";
import { mapDbCategoryToPublic } from "@/modules/portfolio/types/portfolio";
import { Project } from "@/types/home";

const ServicesSection = dynamic(() => import("@/components/home/ServicesSection"));
const ProjectsSection = dynamic(() => import("@/components/home/ProjectsSection"));
const LatestInsights = dynamic(() => import("@/components/home/LatestInsights"));
const WhyChooseHexaKode = dynamic(() => import("@/components/home/WhyChooseHexaKode"));
const HomepageFAQ = dynamic(() => import("@/components/home/HomepageFAQ"));
const ProcessSection = dynamic(() => import("@/components/home/ProcessSection"));
const CTASection = dynamic(() => import("@/components/home/CTASection"));
const GoogleReviewCTA = dynamic(() => import("@/components/common/GoogleReviewCTA"));

import { constructMetadata } from "@/lib/seo";

export const metadata: Metadata = constructMetadata({
  title: "Web and Mobile App Development Company in Kerala | HexaKode",
  description:
    "HexaKode builds websites, mobile apps and custom software for businesses across Kerala. Based in Palakkad. Get a customised quote for your project.",
  path: "/",
  image: "/og-image.png",
  imageAlt: "HexaKode — Web and Mobile App Development Company in Kerala",
});

export const revalidate = 3600;

export default async function Home() {
  let mappedProjects: Project[] = [];
  try {
    const dbProjects = await getPublishedProjects();
    const featuredProjects = dbProjects.filter((p) => p.featured).slice(0, 3);
    
    mappedProjects = featuredProjects.map((p) => {
      const publicCategory = mapDbCategoryToPublic(p.category);
      return {
        id: p.id,
        title: p.title,
        category: publicCategory,
        imageUrl: p.coverImage || "https://lh3.googleusercontent.com/aida-public/AB6AXuB2YxLvd3x5jPAxgZFL6XMO5u3FKnZOqm3Sw5jiYFwt6C_1rbby046caqliXpWGTpjLpPwnIvaeaOmdE4lDZVyZ_sdZvktvMtR48G9PDwq9PdT4z5dmEyDZmvTGdtk0tGLYG3aND_F-CKnXlxCnvDioVyszWJ-5hrLBoAQmefvVnmK51ys89hcKnm770jq6SVjM3Pg-onRL9YM_DO5PLioIGZ3Onw3JrHAYxnPC4ePN8pVa9SN1k4ErAvN0hneQVUTOK8JkgL9fql8e",
        tags: p.technologies.map((t) => t.name),
        href: `/portfolio/${p.slug}`,
        description: p.shortDescription,
        featured: p.featured,
      };
    });
  } catch (error) {
    console.error("Error loading featured projects on homepage:", error);
  }

  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col pt-[32px] md:pt-[20px] outline-none">
        <HeroSection />
        <ServicesSection />
        <ProjectsSection projects={mappedProjects} />
        <WhyChooseHexaKode />
        <HomepageFAQ />
        <ProcessSection />
        <LatestInsights />
        <CTASection />
        <GoogleReviewCTA variant="section" />
      </main>
      <Footer />
    </>
  );
}
