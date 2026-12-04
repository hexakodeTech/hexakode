import React from "react";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";

export default function BlogArticleLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading article"
      className="flex-1 flex flex-col w-full bg-background overflow-x-hidden pt-28"
    >
      <Section variant="white" className="py-12 md:py-16">
        <Container className="max-w-4xl flex flex-col gap-6">
          <div className="h-4 w-48 bg-slate-100 rounded motion-safe:animate-pulse" />
          <div className="h-6 w-28 bg-slate-100 rounded-full motion-safe:animate-pulse" />
          <div className="h-12 w-full bg-slate-200/80 rounded-xl motion-safe:animate-pulse" />
          <div className="h-12 w-3/4 bg-slate-200/80 rounded-xl motion-safe:animate-pulse" />
          <div className="flex items-center gap-3 pt-2">
            <div className="w-10 h-10 rounded-full bg-slate-200/80 motion-safe:animate-pulse" />
            <div className="flex flex-col gap-1.5">
              <div className="h-4 w-32 bg-slate-100 rounded motion-safe:animate-pulse" />
              <div className="h-3 w-24 bg-slate-100 rounded motion-safe:animate-pulse" />
            </div>
          </div>
          <div className="aspect-[16/9] w-full bg-slate-100 rounded-3xl mt-4 motion-safe:animate-pulse" />
          <div className="flex flex-col gap-3 mt-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className={`h-4 bg-slate-100 rounded motion-safe:animate-pulse ${
                  idx % 3 === 2 ? "w-4/5" : "w-full"
                }`}
              />
            ))}
          </div>
        </Container>
      </Section>
    </main>
  );
}
