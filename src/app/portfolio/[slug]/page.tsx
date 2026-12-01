import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Calendar, User, Tag, Layers, Globe, ArrowRight, Wrench } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import ScrollIndicator from "@/components/portfolio/ScrollIndicator";
import Footer from "@/components/layout/Footer";
import PortfolioCTA from "@/components/portfolio/PortfolioCTA";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";
import { getPublishedProjects, getPublishedProjectBySlug } from "@/modules/portfolio/services/portfolio.service";
import { mapDbCategoryToPublic } from "@/modules/portfolio/types/portfolio";
import PortfolioGallery from "@/modules/portfolio/components/public/PortfolioGallery";
import { PortfolioViewTracker } from "@/components/common/AnalyticsTracker";
import Breadcrumbs from "@/components/common/Breadcrumbs";


// Type definition for detailed project specification
interface CaseStudyDetails {
  client: string;
  year: string;
  role: string;
  techStack: string[];
  challenge: string;
  approach: string;
  results: string;
}

// Map of mock project details mapping slug keys to details object
const CASE_STUDY_METADATA: Record<string, CaseStudyDetails> = {
  "enterprise-data-nexus": {
    client: "Global Logistics Corp",
    year: "2025",
    role: "Full Stack Architecture & Optimization",
    techStack: ["Next.js", "Go", "PostgreSQL", "Kafka", "Docker", "Kubernetes"],
    challenge: "Handling 15M+ daily transaction logs with real-time updates without bottlenecking database writes or causing analytics lag.",
    approach: "Introduced an asynchronous message queue buffer using Kafka and optimized heavy writes via bulk database insert procedures.",
    results: "Reduced database CPU load by 45% and improved tracking query latency to sub-100ms globally.",
  },
  "finstream-mobile": {
    client: "FinStream Technologies",
    year: "2025",
    role: "Mobile App Development & Cryptography",
    techStack: ["React Native", "TypeScript", "Node.js", "Firebase Auth", "Biometric APIs"],
    challenge: "Building a biometrically secured mobile banking solution with low-latency transfers and AI-driven wealth alerts.",
    approach: "Implemented face and touch ID integration alongside custom cryptographic signature generation for secure transfers.",
    results: "Achieved 99.99% transaction success rates and maintained a steady 4.8 star App Store rating.",
  },
  "aerosystem-portal": {
    client: "AeroMaintenance Group",
    year: "2024",
    role: "UI/UX Engineering & Cognitive Systems",
    techStack: ["Figma", "React", "Tailwind CSS", "Framer Motion", "D3.js"],
    challenge: "Designing a high-density, safety-critical aerospace UI that avoids operator fatigue and cognitive overload.",
    approach: "Created a customized dark mode design system with strict color hierarchy, layout grids, and visual alarms.",
    results: "Decreased inspection logging errors by 32% and shortened operator onboarding times by half.",
  },
  "cloudflow-infrastructure": {
    client: "CloudFlow Inc.",
    year: "2025",
    role: "DevOps & SRE Consulting",
    techStack: ["AWS", "Terraform", "GitHub Actions", "Prometheus", "Grafana"],
    challenge: "Ensuring 99.99% uptime for a rapidly expanding SaaS suite with highly volatile daily traffic surges.",
    approach: "Designed a multi-region self-healing microservices cluster using Terraform, auto-scaling, and health check alerts.",
    results: "Successfully scaled traffic by 300% during peak hours while keeping infrastructure costs within constraints.",
  },
  "autocode-engine": {
    client: "HexaKode Internal R&D",
    year: "2024",
    role: "Machine Learning & Automation",
    techStack: ["Python", "PyTorch", "FastAPI", "React", "Rust"],
    challenge: "Migrating millions of lines of legacy enterprise code to modern frameworks efficiently.",
    approach: "Trained specialized neural pattern matchers to automate 80% of syntax translation and validation tests.",
    results: "Cut down project migration timelines from months to weeks, achieving 98% accuracy on compiled outputs.",
  },
  "omnicommerce-360": {
    client: "OmniBrands Global",
    year: "2025",
    role: "E-Commerce Architecture & API Orchestration",
    techStack: ["Next.js 16", "GraphQL", "Shopify Hydrogen", "Tailwind CSS"],
    challenge: "Synchronizing real-time inventory counts across 250+ physical stores and multiple digital storefronts.",
    approach: "Built a headless GraphQL orchestration layer that unified ERP stock counts with high-performance edge caching.",
    results: "Reduced out-of-stock ordering errors to zero and boosted client page load speed by 2.4x.",
  },
};

interface ProjectRelatedService {
  title: string;
  href: string;
  description: string;
}

interface ProjectRelatedGuide {
  title: string;
  href: string;
  description: string;
}

interface ProjectRelatedData {
  services: ProjectRelatedService[];
  guides: ProjectRelatedGuide[];
}

const CASE_STUDY_INTERLINKS: Record<string, ProjectRelatedData> = {
  "revopz-website": {
    services: [
      {
        title: "Website Development & Engineering",
        href: "/services/web-development",
        description: "Explore our Next.js App Router, SSR, and custom corporate web engineering services.",
      },
      {
        title: "UI/UX Design Systems",
        href: "/services/ui-ux-design",
        description: "Learn how we engineer responsive, conversion-focused design systems in Figma and clean code.",
      },
    ],
    guides: [
      {
        title: "Web Engineering: Complete Guide to Modern Web Applications",
        href: "/blog/web-engineering-a-complete-guide-to-building-modern-scalable-web-applications",
        description: "In-depth guide covering frontend performance, Core Web Vitals, API security, and database scalability.",
      },
      {
        title: "How Much Does a Business Website Cost in Kerala? (2026 Pricing Guide)",
        href: "/blog/how-much-does-a-business-website-cost-in-kerala",
        description: "Realistic budget allocations, architecture tiers, and scope breakdown for commercial websites in Kerala.",
      },
    ],
  },
  "revopz-internal-management-system": {
    services: [
      {
        title: "Mobile App Development",
        href: "/services/mobile-app-development",
        description: "High-performance cross-platform Android and iOS solutions built on React Native and clean architecture.",
      },
      {
        title: "Website Development & Cloud Engineering",
        href: "/services/web-development",
        description: "Real-time cloud database synchronization, administrative portals, and secure API infrastructure.",
      },
    ],
    guides: [
      {
        title: "Why We Built HexaKode: Our Story, Mission & Engineering Vision",
        href: "/blog/why-we-built-hexakode",
        description: "How our remote-first engineering team develops custom software to automate core business operations.",
      },
      {
        title: "What Does a UI/UX Designer Do? A Beginner's Guide (2026)",
        href: "/blog/what-is-ui-ux-designer",
        description: "Explore how workflow ergonomics and interaction architecture power high-efficiency enterprise apps.",
      },
    ],
  },
};

export async function generateStaticParams() {
  const dbProjects = await getPublishedProjects();
  return dbProjects.map((project) => ({
    slug: project.slug,
  }));
}

import { constructMetadata, clampTitle, clampDescription } from "@/lib/seo";

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const project = await getPublishedProjectBySlug(params.slug);
  
  if (!project) {
    return {
      title: "Project Not Found | HexaKode",
      robots: { index: false, follow: false },
    };
  }

  const fallbackTitle = project.title.length + 11 <= 59 ? `${project.title} | HexaKode` : project.title;
  const title = clampTitle(project.metaTitle || fallbackTitle);
  const description = clampDescription(project.metaDescription || project.shortDescription || "");
  const image = project.ogImage || project.coverImage;

  return constructMetadata({
    title,
    description,
    path: `/portfolio/${project.slug}`,
    image,
    imageAlt: `${project.title} — HexaKode Case Study`,
  });
}

/**
 * Formats a URL string to display only the readable domain name.
 * e.g., "https://www.example.com/demo" -> "example.com"
 */
function getDisplayDomain(urlStr: string): string {
  try {
    let parsedUrl = urlStr.trim();
    if (!/^https?:\/\//i.test(parsedUrl)) {
      parsedUrl = "https://" + parsedUrl;
    }
    const url = new URL(parsedUrl);
    let host = url.hostname;
    if (host.startsWith("www.")) {
      host = host.substring(4);
    }
    return host;
  } catch {
    return urlStr;
  }
}

export default async function ProjectDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const dbProject = await getPublishedProjectBySlug(params.slug);

  if (!dbProject) {
    notFound();
  }

  const publicCategory = mapDbCategoryToPublic(dbProject.category);
  const isWebProject = publicCategory === "Web";
  const hasLiveUrl = !!(dbProject.projectUrl && dbProject.projectUrl.trim() !== "");
  const defaultPlaceholder = "https://lh3.googleusercontent.com/aida-public/AB6AXuB2YxLvd3x5jPAxgZFL6XMO5u3FKnZOqm3Sw5jiYFwt6C_1rbby046caqliXpWGTpjLpPwnIvaeaOmdE4lDZVyZ_sdZvktvMtR48G9PDwq9PdT4z5dmEyDZmvTGdtk0tGLYG3aND_F-CKnXlxCnvDioVyszWJ-5hrLBoAQmefvVnmK51ys89hcKnm770jq6SVjM3Pg-onRL9YM_DO5PLioIGZ3Onw3JrHAYxnPC4ePN8pVa9SN1k4ErAvN0hneQVUTOK8JkgL9fql8e";
  const displayImage = dbProject.coverImage && dbProject.coverImage.trim() !== "" ? dbProject.coverImage.trim() : defaultPlaceholder;

  const project = {
    id: dbProject.id,
    title: dbProject.title,
    category: publicCategory,
    description: dbProject.shortDescription,
    image: displayImage,
    slug: dbProject.slug,
  };

  const mockDetails = CASE_STUDY_METADATA[dbProject.slug];
  const interlinks: ProjectRelatedData = CASE_STUDY_INTERLINKS[dbProject.slug] || {
    services: [
      {
        title: "Website Development & Engineering",
        href: "/services/web-development",
        description: "Custom web applications and high-throughput corporate platforms engineered for speed.",
      },
      {
        title: "UI/UX Design Systems",
        href: "/services/ui-ux-design",
        description: "User research, intuitive wireframes, and scalable component libraries.",
      },
    ],
    guides: [
      {
        title: "Web Engineering: Complete Guide to Modern Web Applications",
        href: "/blog/web-engineering-a-complete-guide-to-building-modern-scalable-web-applications",
        description: "Explore architectural patterns, performance optimization, and scalable web infrastructure.",
      },
      {
        title: "HexaKode's 5 Promises to Clients Before You Hire a Developer",
        href: "/blog/hexakode-5-client-promises",
        description: "Guarantees on source code ownership, fixed-price contracts, and post-launch support.",
      },
    ],
  };
  const details = {
    client: dbProject.clientName || mockDetails?.client || "Internal Project",
    year: dbProject.publishedAt 
      ? new Date(dbProject.publishedAt).getFullYear().toString()
      : dbProject.createdAt
        ? new Date(dbProject.createdAt).getFullYear().toString()
        : mockDetails?.year || new Date().getFullYear().toString(),
    role: dbProject.category ? `${publicCategory} Architecture & Engineering` : mockDetails?.role || `${publicCategory} Architecture & Design`,
    techStack: dbProject.technologies.length > 0
      ? dbProject.technologies.map((t) => t.name)
      : mockDetails?.techStack || [],
    challenge: dbProject.shortDescription || mockDetails?.challenge || "",
    approach: dbProject.fullDescription || mockDetails?.approach || "Designed and implemented robust technical architecture using modern development standards.",
    results: mockDetails?.results || (dbProject.features.length > 0 ? dbProject.features.map(f => `${f.title}: ${f.description}`).join(". ") : "Successfully integrated with standard system benchmarks."),
  };

  const rawGallery = dbProject.gallery || [];
  const galleryImages = rawGallery
    .map((img: unknown, idx: number) => {
      if (typeof img === "string") {
        return {
          url: img,
          alt: `Gallery image ${idx + 1}`,
          order: idx,
        };
      }
      const item = img as Record<string, unknown>;
      const url = (item?.imageUrl || item?.url || "") as string;
      const alt = (item?.alt || `Gallery image ${idx + 1}`) as string;
      const order =
        typeof item?.displayOrder === "number"
          ? item.displayOrder
          : typeof item?.order === "number"
          ? item.order
          : idx;
      return { url, alt, order };
    })
    .filter((img) => img.url && img.url.trim() !== "")
    .sort((a, b) => a.order - b.order);

  return (
    <>
      <Navbar />
      <PortfolioViewTracker projectName={project.title} projectSlug={project.slug} category={project.category} />
      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col w-full bg-background overflow-x-hidden pt-0 outline-none">
        
        {/* Hero Section */}
        <section 
          id="hero-section"
          className="relative w-full overflow-hidden flex flex-col min-h-viewport border-b border-outline-variant/10"
        >
          {/* Optimized Next.js LCP Hero Image */}
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <Image
              src={project.image}
              alt={`${project.title} cover`}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 1200px"
              quality={60}
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />
          </div>
          <Container className="relative z-10 w-full flex-1 flex flex-col justify-between pt-28 md:pt-32 lg:pt-40 pb-16 md:pb-24">
            {/* Top portion of Hero: Breadcrumbs & Back Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <Breadcrumbs
                variant="dark"
                items={[
                  { label: "Home", href: "/" },
                  { label: "Portfolio", href: "/portfolio" },
                  { label: project.title, href: `/portfolio/${project.slug}` },
                ]}
              />
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 text-sm font-label-mono text-label-mono text-white/70 hover:text-white transition-colors duration-200 group focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 rounded shrink-0"
              >
                <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
                BACK TO PORTFOLIO
              </Link>
            </div>

            {/* Bottom portion of Hero: Category, Title, Description */}
            <div className="max-w-4xl text-white mb-6 md:mb-10">
              {/* Category pill */}
              <span className="inline-block px-3 py-1 font-label-mono text-label-mono uppercase tracking-widest text-white bg-white/10 border border-white/20 rounded mb-4">
                {project.category}
              </span>
              
              <h1 className="font-headline-xl text-display-lg md:text-display-lg text-white mb-6 tracking-tight font-bold drop-shadow-md">
                {project.title}
              </h1>
              
              <p className="font-body-lg text-body-lg text-white/80 max-w-3xl leading-relaxed drop-shadow-sm">
                {project.description}
              </p>
            </div>

            {/* Scroll Indicator */}
            <ScrollIndicator />
          </Container>
        </section>

        {/* Content Section */}
        <Section id="case-study-content" variant="white" spacing="large">
          <Container className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Left: Main details (8 columns on lg) */}
            <div className="lg:col-span-8 flex flex-col gap-12">
              
              {/* Narratives */}
              <div className="flex flex-col gap-12">
                {/* 3. Our Engineering Approach (Descriptive content only, heading removed) */}
                <div>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    {details.approach}
                  </p>
                </div>

                {/* 4. Redesigned Key Features cards */}
                <div className="flex flex-col gap-6">
                  <h2 className="font-headline-md text-headline-sm text-on-background uppercase tracking-wider border-l-2 border-secondary pl-4">
                    Key Features
                  </h2>
                  <div className="flex flex-col gap-6">
                    {dbProject.features && dbProject.features.length > 0 ? (
                      [...dbProject.features]
                        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
                        .map((feature) => (
                          <div
                            key={feature.id}
                            className="p-6 md:p-8 bg-surface-container-lowest border border-outline-variant/15 rounded-xl hover-lift hover-glow transition-all duration-300 hover:border-secondary/40"
                          >
                            <h3 className="font-headline-sm text-headline-sm text-on-background mb-3">
                              {feature.title}
                            </h3>
                            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                              {feature.description}
                            </p>
                          </div>
                        ))
                    ) : (
                      <p className="font-body-md text-body-md text-on-surface-variant/60 italic">
                        No features specified for this project.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Gallery Section */}
              <PortfolioGallery images={galleryImages} />

              {/* Services Applied to This Project */}
              <div className="flex flex-col gap-6 pt-6 border-t border-outline-variant/15">
                <h2 className="font-headline-md text-headline-sm text-on-background uppercase tracking-wider border-l-2 border-secondary pl-4">
                  Services Applied to This Project
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {interlinks.services.map((serv) => (
                    <Link
                      key={serv.href}
                      href={serv.href}
                      className="p-6 bg-surface-container-lowest border border-outline-variant/15 rounded-xl hover-lift hover-glow transition-all duration-300 hover:border-secondary/40 flex flex-col justify-between group"
                    >
                      <div>
                        <h3 className="font-headline-sm text-[17px] font-bold text-on-background group-hover:text-primary transition-colors mb-2">
                          {serv.title}
                        </h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                          {serv.description}
                        </p>
                      </div>
                      <span className="inline-flex items-center text-xs font-semibold text-secondary group-hover:text-primary mt-4">
                        Explore Service <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Related Technical & Strategy Guides */}
              <div className="flex flex-col gap-6 pt-6 border-t border-outline-variant/15">
                <h2 className="font-headline-md text-headline-sm text-on-background uppercase tracking-wider border-l-2 border-secondary pl-4">
                  Related Engineering &amp; Strategy Guides
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {interlinks.guides.map((guide) => (
                    <Link
                      key={guide.href}
                      href={guide.href}
                      className="p-6 bg-surface-container-lowest border border-outline-variant/15 rounded-xl hover-lift hover-glow transition-all duration-300 hover:border-secondary/40 flex flex-col justify-between group"
                    >
                      <div>
                        <h3 className="font-headline-sm text-[17px] font-bold text-on-background group-hover:text-primary transition-colors mb-2">
                          {guide.title}
                        </h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                          {guide.description}
                        </p>
                      </div>
                      <span className="inline-flex items-center text-xs font-semibold text-secondary group-hover:text-primary mt-4">
                        Read Guide <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>


            {/* Right: Info panel (4 columns on lg) */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 bg-surface-container-low rounded-xl p-8 border border-outline-variant/10 shadow-sm flex flex-col gap-8">
                
                <h2 className="font-headline-sm text-headline-sm text-on-background pb-4 border-b border-outline-variant/10">
                  Project Specs
                </h2>

                <div className="flex flex-col gap-6">
                  {/* Client */}
                  <div className="flex items-start gap-4">
                    <User className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-label-mono text-label-mono text-on-surface-variant uppercase tracking-wider">Client</span>
                      <span className="font-body-md text-body-md text-on-surface font-semibold">{details.client}</span>
                    </div>
                  </div>

                  {/* Year */}
                  <div className="flex items-start gap-4">
                    <Calendar className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-label-mono text-label-mono text-on-surface-variant uppercase tracking-wider">Year</span>
                      <span className="font-body-md text-body-md text-on-surface font-semibold">{details.year}</span>
                    </div>
                  </div>

                  {/* Role */}
                  <div className="flex items-start gap-4">
                    <Layers className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-label-mono text-label-mono text-on-surface-variant uppercase tracking-wider">Role</span>
                      <span className="font-body-md text-body-md text-on-surface font-semibold">{details.role}</span>
                    </div>
                  </div>

                  {/* Category */}
                  <div className="flex items-start gap-4">
                    <Tag className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-label-mono text-label-mono text-on-surface-variant uppercase tracking-wider">Category</span>
                      <span className="font-body-md text-body-md text-on-surface font-semibold">{project.category}</span>
                    </div>
                  </div>

                  {/* Related Services */}
                  <div className="flex items-start gap-4">
                    <Wrench className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-label-mono text-label-mono text-on-surface-variant uppercase tracking-wider mb-1">Services</span>
                      <div className="flex flex-col gap-1">
                        {interlinks.services.map((s) => (
                          <Link
                            key={s.href}
                            href={s.href}
                            className="font-body-sm text-body-sm text-secondary hover:text-primary font-medium transition-colors"
                          >
                            {s.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-outline-variant/10">
                  <span className="block font-label-mono text-label-mono text-on-surface-variant uppercase tracking-wider mb-4">Tech Stack</span>
                  <div className="flex flex-wrap gap-2">
                    {details.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 bg-surface-container text-on-surface font-label-mono text-[10px] rounded border border-outline-variant/10"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {isWebProject && hasLiveUrl && (
                  <div className="pt-4 border-t border-outline-variant/10 flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-on-surface-variant">
                      <Globe className="w-4 h-4 text-secondary" />
                      <span className="block font-label-mono text-label-mono uppercase tracking-wider">
                        Live Project
                      </span>
                    </div>
                    <a
                      href={dbProject.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-body-md text-body-md text-secondary hover:text-primary font-semibold transition-colors duration-200 w-fit focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 rounded"
                    >
                      {getDisplayDomain(dbProject.projectUrl)}
                    </a>
                    <a
                      href={dbProject.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 bg-primary text-on-primary font-label-mono text-label-mono rounded hover:bg-secondary transition-colors duration-300 hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                      aria-label={`Visit live website of ${project.title} (opens in a new tab)`}
                    >
                      Visit Live Website <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                )}

                <Link
                  href="/contact#contact-form"
                  className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 bg-primary text-on-primary font-label-mono text-label-mono rounded hover:bg-secondary transition-colors duration-300 mt-2"
                >
                  Inquire About Similar <ExternalLink className="w-4 h-4" />
                </Link>

              </div>
            </div>

          </Container>
        </Section>

        {/* CTA Section */}
        <PortfolioCTA />


      </main>
      <Footer />
    </>
  );
}
