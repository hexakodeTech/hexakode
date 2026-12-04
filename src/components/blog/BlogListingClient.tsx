"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import FeaturedBlog from "./FeaturedBlog";
import BlogGrid from "./BlogGrid";

export interface AdaptedBlogPost {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  featuredImage: { asset: { _ref: string } } | null;
  _featuredImageUrl: string;
  publishedAt: string;
  readingTime: number;
  featured: boolean;
  author: { name: string; avatar: string };
  category?: { name: string; slug: string };
  tags: { name: string; slug: string }[];
}

interface ApiBlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  featuredImage?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  readingTime: number;
  featured: boolean;
  authorName: string;
  authorAvatar: string;
  category?: { id: string; name: string; slug: string } | null;
  tags?: { tag: { id: string; name: string; slug: string } }[];
}

function adaptApiPost(p: ApiBlogPost): AdaptedBlogPost {
  return {
    _id: p.id,
    title: p.title,
    slug: p.slug,
    shortDescription: p.excerpt || "",
    featuredImage: p.featuredImage ? { asset: { _ref: p.featuredImage } } : null,
    _featuredImageUrl: p.featuredImage || "",
    publishedAt: p.publishedAt ?? p.createdAt,
    readingTime: p.readingTime,
    featured: p.featured,
    author: { name: p.authorName, avatar: p.authorAvatar },
    category: p.category ? { name: p.category.name, slug: p.category.slug } : undefined,
    tags: p.tags?.map((t) => ({ name: t.tag.name, slug: t.tag.slug })) ?? [],
  };
}

interface BlogListingClientProps {
  initialFeatured: AdaptedBlogPost | null;
  initialPosts: AdaptedBlogPost[];
  initialTotal: number;
  limit: number;
}

export default function BlogListingClient({
  initialFeatured,
  initialPosts,
  initialTotal,
  limit,
}: BlogListingClientProps) {
  const searchParams = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const tag = searchParams.get("tag") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = parseInt(searchParams.get("page") || "1", 10);

  const filterKey = searchParams.toString();
  const isFiltered = Boolean(search || category || tag || sort !== "newest" || page > 1);

  const [fetched, setFetched] = useState<{
    key: string;
    posts: AdaptedBlogPost[];
    total: number;
  } | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isFiltered) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingKey(filterKey);
      try {
        const params = new URLSearchParams();
        params.set("status", "PUBLISHED");
        params.set("limit", String(limit));
        params.set("page", String(page));
        params.set("sort", sort);
        if (search) params.set("search", search);
        if (category) params.set("category", category);
        if (tag) params.set("tag", tag);

        const res = await fetch(`/api/blog?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to fetch filtered blogs");
        const data = await res.json();
        setFetched({
          key: filterKey,
          posts: (data.posts ?? []).map(adaptApiPost),
          total: data.total ?? 0,
        });
      } catch (err) {
        if ((err as { name?: string })?.name !== "AbortError") {
          console.error("Failed to filter blogs:", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingKey((prev) => (prev === filterKey ? null : prev));
        }
      }
    }, search ? 150 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [isFiltered, filterKey, search, category, tag, sort, page, limit]);

  const isLoading = isFiltered && loadingKey === filterKey;
  const showFeatured = !isFiltered && Boolean(initialFeatured);
  const activeFetched = isFiltered && fetched?.key === filterKey ? fetched : null;
  const displayPosts = isFiltered
    ? (activeFetched?.posts ?? fetched?.posts ?? initialPosts)
    : showFeatured && initialFeatured
      ? initialPosts.filter((p) => p._id !== initialFeatured._id)
      : initialPosts;
  const displayTotal = isFiltered
    ? (activeFetched?.total ?? fetched?.total ?? initialTotal)
    : showFeatured
      ? Math.max(0, initialTotal - 1)
      : initialTotal;

  return (
    <>
      {showFeatured && initialFeatured && (
        <div className="w-full">
          <FeaturedBlog post={initialFeatured} />
        </div>
      )}
      <div className={`w-full transition-opacity duration-200 ${isLoading ? "opacity-60" : "opacity-100"}`}>
        <BlogGrid
          posts={displayPosts}
          total={displayTotal}
          limit={limit}
        />
      </div>
    </>
  );
}
