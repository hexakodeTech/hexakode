export const BLOG_LIST_DEFAULT_PAGE = 1;
export const BLOG_LIST_MAX_PAGE = 1000;
export const BLOG_LIST_DEFAULT_LIMIT = 12;
export const BLOG_LIST_PUBLIC_MAX_LIMIT = 24;
export const BLOG_LIST_ADMIN_MAX_LIMIT = 100;
export const BLOG_LIST_MAX_SEARCH_LENGTH = 100;

function parseBoundedInt(
  raw: string | null,
  fallback: number,
  min: number,
  max: number
): number {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) return fallback;
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export interface ParsedBlogListQuery {
  search: string | undefined;
  category: string | undefined;
  tag: string | undefined;
  rawStatus: string | null;
  featured: true | undefined;
  sort: "newest" | "oldest";
  page: number;
  limit: number;
}

/**
 * Safely parse and bound public/admin GET /api/blog query parameters.
 */
export function parseBlogListQuery(
  searchParams: URLSearchParams,
  isAdmin: boolean
): ParsedBlogListQuery {
  const rawSearch = searchParams.get("search");
  const search = rawSearch
    ? rawSearch.slice(0, BLOG_LIST_MAX_SEARCH_LENGTH)
    : undefined;

  const category = searchParams.get("category") || undefined;
  const tag = searchParams.get("tag") || undefined;
  const rawStatus = searchParams.get("status");
  const featured = searchParams.get("featured") === "true" ? true : undefined;

  const rawSort = searchParams.get("sort");
  const sort: "newest" | "oldest" = rawSort === "oldest" ? "oldest" : "newest";

  const page = parseBoundedInt(
    searchParams.get("page"),
    BLOG_LIST_DEFAULT_PAGE,
    1,
    BLOG_LIST_MAX_PAGE
  );

  const maxLimit = isAdmin
    ? BLOG_LIST_ADMIN_MAX_LIMIT
    : BLOG_LIST_PUBLIC_MAX_LIMIT;
  const limit = parseBoundedInt(
    searchParams.get("limit"),
    BLOG_LIST_DEFAULT_LIMIT,
    1,
    maxLimit
  );

  return {
    search,
    category,
    tag,
    rawStatus,
    featured,
    sort,
    page,
    limit,
  };
}
