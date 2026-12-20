import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("next.config.ts Image Host Pattern & Retired Redirect Hardening", () => {
  it("contains no *.supabase.co wildcard in images.remotePatterns and allows exact portfolio-assets and blog-assets paths", () => {
    const nextConfig = fs.readFileSync(
      path.resolve("next.config.ts"),
      "utf8"
    );
    const imagesBlock = nextConfig.slice(
      nextConfig.indexOf("images:"),
      nextConfig.indexOf("experimental:")
    );
    assert.equal(imagesBlock.includes("*.supabase.co"), false);
    assert.equal(
      imagesBlock.includes("/storage/v1/object/public/portfolio-assets/**"),
      true
    );
    assert.equal(
      imagesBlock.includes("/storage/v1/object/public/blog-assets/**"),
      true
    );
  });

  it("permanently redirects /year-end-offer and /year-end-offer/ to relative /contact", () => {
    const nextConfig = fs.readFileSync(
      path.resolve("next.config.ts"),
      "utf8"
    );
    const redirectsBlock = nextConfig.slice(
      nextConfig.indexOf("async redirects()"),
      nextConfig.indexOf("async headers()")
    );

    const exactRedirectPattern = (source: string) =>
      new RegExp(
        `\\{[^}]*source:\\s*"${source.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^}]*destination:\\s*"/contact"[^}]*permanent:\\s*true[^}]*\\}`
      );

    assert.match(redirectsBlock, exactRedirectPattern("/year-end-offer"));
    assert.match(redirectsBlock, exactRedirectPattern("/year-end-offer/"));
  });
});
