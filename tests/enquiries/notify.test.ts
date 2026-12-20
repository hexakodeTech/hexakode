import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildEnquiryEmailContent,
  notifyNewEnquiry,
} from "../../src/lib/enquiries/notify.ts";
import { OFFER_PLACEHOLDER_EMAIL } from "../../src/lib/enquiries/constants.ts";

describe("Enquiry Email Notification Helper", () => {
  it("formats Contact form subjects/fields, escapes HTML, strips subject CR/LF, and caps subject at 120 chars", () => {
    const injectedMail = buildEnquiryEmailContent({
      source: "Contact form",
      name: "Asha\r\nBcc: evil@attacker.com",
      business: "Malabar <Crafts> & Co",
      phone: "9539828694",
      email: "asha@example.com",
      requirement: "Website",
      note: "<script>alert(1)</script>",
      sourceLine: "[Source] utm_source=instagram",
    });

    assert.equal(injectedMail.subject.includes("\r"), false);
    assert.equal(injectedMail.subject.includes("\n"), false);
    assert.equal(injectedMail.subject.length <= 120, true);
    assert.equal(injectedMail.subject.includes("(Contact form)"), true);
    assert.equal(injectedMail.replyTo, "asha@example.com");
    assert.equal(injectedMail.html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), true);
    assert.equal(injectedMail.html.includes("Malabar &lt;Crafts&gt; &amp; Co"), true);
    assert.equal(injectedMail.text.includes("[Source] utm_source=instagram"), true);

    const longNameMail = buildEnquiryEmailContent({
      source: "Contact form",
      name: "A".repeat(200),
      email: "asha@example.com",
      requirement: "Website",
    });
    assert.equal(longNameMail.subject.length, 120);

    const contactMail = buildEnquiryEmailContent({
      source: "Contact form",
      name: "Navaneeth",
      email: "navaneeth@example.com",
      requirement: "web-development (50k-100k)",
      note: "Looking for a redesign.",
    });
    assert.equal(contactMail.subject, "New enquiry: Navaneeth (Contact form)");
    assert.equal(contactMail.replyTo, "navaneeth@example.com");
  });

  it("never uses placeholder email as replyTo and includes WhatsApp link for phone-only enquiries", () => {
    const phoneOnly = buildEnquiryEmailContent({
      source: "Contact form",
      name: "Ravi",
      phone: "9539828694",
      email: OFFER_PLACEHOLDER_EMAIL,
      requirement: "Mobile app",
    });

    assert.equal(phoneOnly.replyTo, undefined);
    assert.equal(phoneOnly.text.includes(OFFER_PLACEHOLDER_EMAIL), false);
    assert.equal(phoneOnly.html.includes(OFFER_PLACEHOLDER_EMAIL), false);
    assert.equal(phoneOnly.text.includes("Reply by phone or WhatsApp: 9539828694"), true);
    assert.equal(phoneOnly.text.includes("https://wa.me/919539828694"), true);
  });

  it("skips sending silently when SMTP env vars are missing and never throws on transport failure", async () => {
    const skipped = await notifyNewEnquiry(
      {
        source: "Contact form",
        name: "Asha",
        email: "asha@example.com",
        requirement: "Website",
      },
      { env: {} }
    );
    assert.deepEqual(skipped, { sent: false, skipped: true });

    const failed = await notifyNewEnquiry(
      {
        source: "Contact form",
        name: "Asha",
        email: "asha@example.com",
        requirement: "Website",
      },
      {
        env: { ENQUIRY_NOTIFY_FROM: "noreply@hexakode.in" },
        transport: {
          sendMail: async () => {
            throw new Error("SMTP down");
          },
        },
      }
    );
    assert.deepEqual(failed, { sent: false, error: true });
  });
});
