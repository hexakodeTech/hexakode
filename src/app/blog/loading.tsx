import React from "react";
import Container from "@/components/ui/Container";
import Section from "@/components/ui/Section";

export default function BlogLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading blog articles"
      className="flex-1 flex flex-col w-full bg-background overflow-x-hidden pt-28"
    >
      <Section variant="muted" className="py-16 md:py-20 border-b border-outline-variant/10 text-left">
        <Container className="max-w-4xl">
          <div className="h-4 w-32 bg-slate-200/80 rounded mb-6 motion-safe:animate-pulse" />
          <div className="h-6 w-28 bg-slate-200/80 rounded-full mb-4 motion-safe:animate-pulse" />
          <div className="h-12 w-3/4 bg-slate-200/80 rounded-xl mb-6 motion-safe:animate-pulse" />
          <div className="h-5 w-full max-w-2xl bg-slate-200/70 rounded mb-2 motion-safe:animate-pulse" />
          <div className="h-5 w-2/3 max-w-xl bg-slate-200/70 rounded motion-safe:animate-pulse" />
        </Container>
      </Section>

      <Section variant="white" className="py-8 border-b border-slate-100/60 text-left">
        <Container className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex gap-2.5 overflow-hidden">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="h-8 w-24 bg-slate-100 rounded-full shrink-0 motion-safe:animate-pulse"
              />
            ))}
          </div>
          <div className="h-11 w-full max-w-md bg-slate-100 rounded-xl motion-safe:animate-pulse" />
        </Container>
      </Section>

      <Section variant="white" spacing="large" className="pt-16 pb-24">
        <Container className="flex flex-col gap-16">
          {/* Featured card skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 md:p-8 rounded-3xl border border-slate-100 bg-slate-50/50">
            <div className="lg:col-span-6 aspect-[16/10] bg-slate-200/70 rounded-2xl motion-safe:animate-pulse" />
            <div className="lg:col-span-6 flex flex-col justify-center gap-4">
              <div className="h-5 w-24 bg-slate-200/70 rounded-full motion-safe:animate-pulse" />
              <div className="h-9 w-5/6 bg-slate-200/80 rounded-lg motion-safe:animate-pulse" />
              <div className="h-4 w-full bg-slate-200/60 rounded motion-safe:animate-pulse" />
              <div className="h-4 w-4/5 bg-slate-200/60 rounded motion-safe:animate-pulse" />
              <div className="h-10 w-40 bg-slate-200/70 rounded-full mt-2 motion-safe:animate-pulse" />
            </div>
          </div>

          {/* Grid skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col rounded-2xl border border-slate-100 overflow-hidden bg-white"
              >
                <div className="aspect-[16/10] w-full bg-slate-100 motion-safe:animate-pulse" />
                <div className="p-6 flex flex-col gap-3">
                  <div className="h-4 w-20 bg-slate-100 rounded-full motion-safe:animate-pulse" />
                  <div className="h-6 w-5/6 bg-slate-100 rounded motion-safe:animate-pulse" />
                  <div className="h-4 w-full bg-slate-100 rounded motion-safe:animate-pulse" />
                  <div className="h-4 w-2/3 bg-slate-100 rounded motion-safe:animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </main>
  );
}
