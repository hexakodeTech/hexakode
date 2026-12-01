export interface FeaturedOfferProject {
  slug: string;
  title: string;
  shortDescription: string;
  imageUrl: string | null;
  technologies: string[];
  category: string;
}

export interface PortfolioProjectLike {
  slug: string;
  title: string;
  shortDescription: string;
  coverImage?: string | null;
  category: string;
  gallery?: Array<{ imageUrl: string }>;
  technologies?: Array<{ name: string }>;
}

/**
 * Pure helper to select and order featured projects by slug from published projects.
 * Picks coverImage first, falling back to the first gallery image if coverImage is empty.
 */
export function selectFeaturedProjectsBySlugs(
  dbProjects: PortfolioProjectLike[],
  slugs: readonly string[]
): FeaturedOfferProject[] {
  const bySlug = new Map(dbProjects.map((project) => [project.slug, project]));
  const result: FeaturedOfferProject[] = [];

  for (const slug of slugs) {
    const project = bySlug.get(slug);
    if (!project) continue;

    const cover = project.coverImage?.trim() || "";
    const firstGallery = project.gallery?.[0]?.imageUrl?.trim() || "";
    const imageUrl = cover || firstGallery || null;

    result.push({
      slug: project.slug,
      title: project.title,
      shortDescription: project.shortDescription,
      imageUrl,
      technologies: (project.technologies ?? []).map((t) => t.name),
      category: project.category,
    });
  }

  return result;
}
