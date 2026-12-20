import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  sanitizeText,
  validateEnquiryInput,
} from "../../src/lib/enquiries/validation.ts";

describe("Shared Enquiry Validation & Sanitization", () => {
  it("strips control characters and trims whitespace", () => {
    assert.equal(sanitizeText("  Hello\u0000\nWorld\u007F  "), "Hello  World");
  });

  it("validates standard contact form submissions", () => {
    const ok = validateEnquiryInput({
      name: "Navaneeth",
      email: "navaneeth@example.com",
      service: "website-development",
      budget: "50k-100k",
      message: "Looking for a corporate website redesign.",
    });
    assert.equal(ok.success, true);

    const badEmail = validateEnquiryInput({
      name: "Navaneeth",
      email: "not-an-email",
      service: "website-development",
      budget: "50k-100k",
      message: "Looking for a corporate website redesign.",
    });
    assert.equal(badEmail.success, false);
  });

  it('keeps data-clarity-mask="true" on ContactForm', () => {
    const contactForm = fs.readFileSync(
      path.resolve("src/components/contact/ContactForm.tsx"),
      "utf8"
    );
    assert.equal(contactForm.includes('data-clarity-mask="true"'), true);
  });
});
