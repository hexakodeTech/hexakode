import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const APP_BUILD_DIR = path.resolve(".next/server/app");
const HOME_HTML_PATH = path.join(APP_BUILD_DIR, "index.html");

function readHomeHtml(): string {
  assert.equal(
    fs.existsSync(HOME_HTML_PATH),
    true,
    "Built home page HTML (.next/server/app/index.html) not found. Run npm run build first."
  );
  return fs.readFileSync(HOME_HTML_PATH, "utf8");
}

function collectBuiltHtmlFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectBuiltHtmlFiles(full, out);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      out.push(full);
    }
  }
  return out;
}

function extractJsonLdBlocks(html: string): Record<string, unknown>[] {
  const regex =
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const blocks: Record<string, unknown>[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const raw = match[1].trim();
    blocks.push(JSON.parse(raw) as Record<string, unknown>);
  }
  return blocks;
}

function flattenNodes(blocks: Record<string, unknown>[]): Record<string, unknown>[] {
  const nodes: Record<string, unknown>[] = [];
  for (const block of blocks) {
    if (Array.isArray(block["@graph"])) {
      for (const item of block["@graph"]) {
        if (item && typeof item === "object") {
          nodes.push(item as Record<string, unknown>);
        }
      }
    } else {
      nodes.push(block);
    }
  }
  return nodes;
}

function findForbiddenKeys(obj: unknown, forbidden: Set<string>, found: string[] = []): string[] {
  if (!obj || typeof obj !== "object") return found;
  if (Array.isArray(obj)) {
    for (const item of obj) findForbiddenKeys(item, forbidden, found);
    return found;
  }
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (forbidden.has(key)) found.push(key);
    findForbiddenKeys(value, forbidden, found);
  }
  return found;
}

function collectSourceFiles(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(full, out);
    } else if (entry.isFile() && /\.(ts|tsx|js|jsx|mjs|css|json)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function findRetiredBrandInJsonLdNodes(
  obj: unknown,
  found: string[] = []
): string[] {
  if (!obj || typeof obj !== "object") return found;
  if (Array.isArray(obj)) {
    for (const item of obj) findRetiredBrandInJsonLdNodes(item, found);
    return found;
  }
  const rec = obj as Record<string, unknown>;
  for (const field of ["name", "alternateName", "legalName"]) {
    const val = rec[field];
    if (typeof val === "string" && /hexakode engineering/i.test(val)) {
      found.push(`${field}: ${val}`);
    }
  }
  const publisher = rec["publisher"];
  if (publisher && typeof publisher === "object" && !Array.isArray(publisher)) {
    const pubName = (publisher as Record<string, unknown>)["name"];
    if (typeof pubName === "string" && /hexakode engineering/i.test(pubName)) {
      found.push(`publisher.name: ${pubName}`);
    }
  }
  for (const value of Object.values(rec)) {
    findRetiredBrandInJsonLdNodes(value, found);
  }
  return found;
}

function extractMetaContent(html: string, attr: string, value: string): string[] {
  const re = new RegExp(
    `<meta[^>]*${attr}=["']${value}["'][^>]*content=["']([^"']*)["'][^>]*>|<meta[^>]*content=["']([^"']*)["'][^>]*${attr}=["']${value}["'][^>]*>`,
    "gi"
  );
  const results: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    results.push((match[1] ?? match[2] ?? "").replace(/&amp;/g, "&"));
  }
  return results;
}

describe("SEO / GEO / AEO Phase 1 — Home Page Structured Data & Metadata", () => {
  it("parses every JSON-LD block in the built home page HTML as valid JSON", () => {
    const html = readHomeHtml();
    const blocks = extractJsonLdBlocks(html);
    assert.ok(blocks.length >= 2, `Expected at least 2 JSON-LD blocks, found ${blocks.length}`);
  });

  it("uses a single combined Organization + ProfessionalService node (#organization) with exact name 'HexaKode'", () => {
    const nodes = flattenNodes(extractJsonLdBlocks(readHomeHtml()));
    const org = nodes.find((n) => n["@id"] === "https://hexakode.in/#organization");

    assert.ok(org, "Missing Organization node with @id https://hexakode.in/#organization");
    assert.deepEqual(org["@type"], ["Organization", "ProfessionalService"]);
    assert.equal(org["name"], "HexaKode");
    assert.equal(
      nodes.some((n) => n["@id"] === "https://hexakode.in/#localbusiness"),
      false,
      "Should not emit separate #localbusiness node"
    );

    const contactPoint = org["contactPoint"];
    assert.ok(Array.isArray(contactPoint) && contactPoint.length >= 1);
    assert.equal((contactPoint[0] as Record<string, unknown>)["areaServed"], "IN");

    const website = nodes.find((n) => n["@type"] === "WebSite");
    assert.ok(website, "Missing WebSite node");
    assert.deepEqual(website["publisher"], {
      "@id": "https://hexakode.in/#organization",
    });
  });

  it("has no parentOrganization property anywhere in the graph", () => {
    const blocks = extractJsonLdBlocks(readHomeHtml());
    const found = findForbiddenKeys(blocks, new Set(["parentOrganization"]));
    assert.deepEqual(found, []);
  });

  it("contains no google.com/search link in any sameAs entry", () => {
    const nodes = flattenNodes(extractJsonLdBlocks(readHomeHtml()));
    for (const node of nodes) {
      const sameAs = node["sameAs"];
      if (!Array.isArray(sameAs)) continue;
      for (const entry of sameAs) {
        assert.equal(
          typeof entry === "string" && entry.includes("google.com/search"),
          false,
          `Found disallowed google.com/search URL in sameAs: ${String(entry)}`
        );
      }
    }
  });

  it("points Organization logo URL at an existing file in public/", () => {
    const nodes = flattenNodes(extractJsonLdBlocks(readHomeHtml()));
    const org = nodes.find((n) => n["@id"] === "https://hexakode.in/#organization");
    assert.ok(org && typeof org["logo"] === "string", "Missing Organization logo URL");
    const logoPath = new URL(org["logo"] as string).pathname.replace(/^\/+/, "");
    assert.equal(
      fs.existsSync(path.resolve("public", logoPath)),
      true,
      `Logo file public/${logoPath} does not exist`
    );
  });

  it("contains no fabricated review/rating fields anywhere in JSON-LD", () => {
    const blocks = extractJsonLdBlocks(readHomeHtml());
    const forbidden = new Set(["aggregateRating", "reviewCount", "ratingValue"]);
    const found = findForbiddenKeys(blocks, forbidden);
    assert.deepEqual(found, []);
  });

  it("contains no streetAddress in any PostalAddress node", () => {
    const blocks = extractJsonLdBlocks(readHomeHtml());
    const findPostalAddresses = (obj: unknown, out: Record<string, unknown>[] = []): Record<string, unknown>[] => {
      if (!obj || typeof obj !== "object") return out;
      if (Array.isArray(obj)) {
        for (const item of obj) findPostalAddresses(item, out);
        return out;
      }
      const rec = obj as Record<string, unknown>;
      if (rec["@type"] === "PostalAddress") out.push(rec);
      for (const value of Object.values(rec)) findPostalAddresses(value, out);
      return out;
    };
    const addresses = findPostalAddresses(blocks);
    assert.ok(addresses.length >= 1, "Expected at least one PostalAddress node");
    for (const addr of addresses) {
      assert.equal("streetAddress" in addr, false);
    }
  });

  it("contains no 'HexaKode Engineering' in any page <title>", () => {
    const htmlFiles = collectBuiltHtmlFiles(APP_BUILD_DIR);
    assert.ok(htmlFiles.length > 0, "No built HTML files found under .next/server/app");
    const offenders: string[] = [];
    for (const file of htmlFiles) {
      const content = fs.readFileSync(file, "utf8");
      const titleMatch = content.match(/<title>([^<]*)<\/title>/i);
      if (titleMatch && /hexakode engineering/i.test(titleMatch[1])) {
        offenders.push(`${path.relative(process.cwd(), file)}: ${titleMatch[1]}`);
      }
    }
    assert.deepEqual(offenders, [], `Found 'HexaKode Engineering' in <title>: ${offenders.join(", ")}`);
  });

  it("contains no 'HexaKode Engineering' in og:title, og:site_name, twitter:title, or meta description", () => {
    const htmlFiles = collectBuiltHtmlFiles(APP_BUILD_DIR);
    assert.ok(htmlFiles.length > 0, "No built HTML files found under .next/server/app");
    const offenders: string[] = [];
    const checks: Array<[string, string]> = [
      ["property", "og:title"],
      ["property", "og:site_name"],
      ["name", "twitter:title"],
      ["name", "description"],
    ];
    for (const file of htmlFiles) {
      const content = fs.readFileSync(file, "utf8");
      for (const [attr, name] of checks) {
        for (const val of extractMetaContent(content, attr, name)) {
          if (/hexakode engineering/i.test(val)) {
            offenders.push(`${path.relative(process.cwd(), file)} [${name}]: ${val}`);
          }
        }
      }
    }
    assert.deepEqual(offenders, [], `Found 'HexaKode Engineering' in meta tags: ${offenders.join(", ")}`);
  });

  it("contains no 'HexaKode Engineering' in JSON-LD name, alternateName, legalName, or publisher.name", () => {
    const htmlFiles = collectBuiltHtmlFiles(APP_BUILD_DIR);
    assert.ok(htmlFiles.length > 0, "No built HTML files found under .next/server/app");
    const offenders: string[] = [];
    for (const file of htmlFiles) {
      const content = fs.readFileSync(file, "utf8");
      const blocks = extractJsonLdBlocks(content);
      const hits = findRetiredBrandInJsonLdNodes(blocks);
      for (const hit of hits) {
        offenders.push(`${path.relative(process.cwd(), file)}: ${hit}`);
      }
    }
    assert.deepEqual(offenders, [], `Found 'HexaKode Engineering' in JSON-LD: ${offenders.join(", ")}`);
  });

  it("contains no 'HexaKode Engineering' anywhere in src/", () => {
    const srcFiles = collectSourceFiles(path.resolve("src"));
    assert.ok(srcFiles.length > 0, "No source files found under src/");
    const offenders: string[] = [];
    for (const file of srcFiles) {
      const content = fs.readFileSync(file, "utf8");
      if (/hexakode engineering/i.test(content)) {
        offenders.push(path.relative(process.cwd(), file));
      }
    }
    assert.deepEqual(offenders, [], `Found 'HexaKode Engineering' in src/: ${offenders.join(", ")}`);
  });

  it("gives every Question in FAQPage a non-empty acceptedAnswer.text", () => {
    const nodes = flattenNodes(extractJsonLdBlocks(readHomeHtml()));
    const faq = nodes.find((n) => n["@type"] === "FAQPage");
    assert.ok(faq, "Missing FAQPage node");
    const mainEntity = faq["mainEntity"];
    assert.ok(Array.isArray(mainEntity) && mainEntity.length === 8, "Expected 8 FAQ questions");
    for (const q of mainEntity as Record<string, unknown>[]) {
      assert.equal(q["@type"], "Question");
      const accepted = q["acceptedAnswer"] as Record<string, unknown> | undefined;
      assert.ok(
        accepted && typeof accepted["text"] === "string" && accepted["text"].trim().length > 0,
        `Question "${String(q["name"])}" missing non-empty acceptedAnswer.text`
      );
    }
  });

  it("contains no 'ISO compliant' or 'ISO certified' claim in any built page HTML", () => {
    const htmlFiles = collectBuiltHtmlFiles(APP_BUILD_DIR);
    assert.ok(htmlFiles.length > 0, "No built HTML files found under .next/server/app");
    const offenders: string[] = [];
    for (const file of htmlFiles) {
      const content = fs.readFileSync(file, "utf8");
      if (/iso\s+(compliant|certified)/i.test(content)) {
        offenders.push(path.relative(process.cwd(), file));
      }
    }
    assert.deepEqual(offenders, [], `Found ISO claim in built HTML: ${offenders.join(", ")}`);
  });

  it("contains no fabricated mock portfolio clients or HIPAA claim in any built page HTML", () => {
    const htmlFiles = collectBuiltHtmlFiles(APP_BUILD_DIR);
    assert.ok(htmlFiles.length > 0, "No built HTML files found under .next/server/app");
    const forbidden = ["NovaPay", "VitaSync", "Timberlane", "LearnPath", "Ember & Oak", "HIPAA"];
    const offenders: string[] = [];
    for (const file of htmlFiles) {
      const content = fs.readFileSync(file, "utf8");
      for (const term of forbidden) {
        if (content.includes(term)) {
          offenders.push(`${path.relative(process.cwd(), file)}: ${term}`);
        }
      }
    }
    assert.deepEqual(offenders, [], `Found fabricated mock claim in built HTML: ${offenders.join(", ")}`);
  });

  it("renders exactly one <h1> on the home page", () => {
    const html = readHomeHtml();
    const h1Matches = html.match(/<h1[\s>]/gi) ?? [];
    assert.equal(h1Matches.length, 1, `Expected exactly 1 <h1>, found ${h1Matches.length}`);
  });

  it("keeps home title <= 60 chars and meta description <= 160 chars", () => {
    const html = readHomeHtml();
    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    assert.ok(titleMatch, "Missing <title> tag");
    const title = titleMatch[1].replace(/&amp;/g, "&");
    assert.ok(title.length > 0 && title.length <= 60, `Title length ${title.length} exceeds 60: "${title}"`);

    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
    assert.ok(descMatch, "Missing meta description tag");
    const desc = descMatch[1].replace(/&amp;/g, "&");
    assert.ok(desc.length > 0 && desc.length <= 160, `Description length ${desc.length} exceeds 160: "${desc}"`);
  });
});
