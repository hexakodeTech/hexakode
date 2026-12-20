import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  OFFER_BUDGET_MARKER,
  OFFER_PLACEHOLDER_EMAIL,
} from "../../src/lib/enquiries/constants.ts";
import {
  parseSourceLineFromNote,
  sanitizeUtmParams,
} from "../../src/lib/enquiries/source.ts";

describe("Historical Enquiry Constants & Source Parsing", () => {
  it("keeps OFFER_PLACEHOLDER_EMAIL and OFFER_BUDGET_MARKER exact to match existing DB rows", () => {
    // These literal values must match historical December 2026 rows stored in the
    // enquiries table and must never be changed.
    assert.equal(OFFER_PLACEHOLDER_EMAIL, "year-end-offer@hexakode.in");
    assert.equal(OFFER_BUDGET_MARKER, "year-end-offer");
  });

  it("sanitizes UTM values, drops disallowed chars, truncates to 64 chars, and ignores unknown keys", () => {
    const longVal = "a".repeat(80);
    const cleaned = sanitizeUtmParams({
      utm_source: "insta<script>!gram",
      utm_medium: "paid social+feed_1.0",
      utm_campaign: longVal,
      unknown_key: "should-be-ignored",
    });

    assert.equal(cleaned.utm_source, "instascriptgram");
    assert.equal(cleaned.utm_medium, "paid social+feed_1.0");
    assert.equal(cleaned.utm_campaign?.length, 64);
    assert.equal("unknown_key" in cleaned, false);
  });

  it("parses a trailing [Source] line and returns null when absent", () => {
    assert.equal(parseSourceLineFromNote("Need a website").sourceLine, null);

    const parsed = parseSourceLineFromNote(
      "Need a website\n[Source] utm_source=instagram; utm_medium=social; utm_campaign=year-end"
    );
    assert.equal(
      parsed.sourceLine,
      "[Source] utm_source=instagram; utm_medium=social; utm_campaign=year-end"
    );
    assert.deepEqual(parsed.utms, {
      utm_source: "instagram",
      utm_medium: "social",
      utm_campaign: "year-end",
    });
  });

  it("renders 'No email (phone only)' without mailto and shows 'Year-end offer' tag in EnquiryTable", () => {
    const table = fs.readFileSync(
      path.resolve("src/components/admin/EnquiryTable.tsx"),
      "utf8"
    );
    const actions = fs.readFileSync(
      path.resolve("src/lib/enquiries/actions.ts"),
      "utf8"
    );
    assert.equal(table.includes("OFFER_PLACEHOLDER_EMAIL"), true);
    assert.equal(table.includes("No email (phone only)"), true);
    assert.equal(table.includes("mailto:"), false);
    assert.equal(table.includes("OFFER_BUDGET_MARKER"), true);
    assert.equal(table.includes("Year-end offer"), true);
    assert.equal(actions.includes("budget: e.budget || ''"), true);
  });
});
