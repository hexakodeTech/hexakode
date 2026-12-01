import nodemailer from "nodemailer";

export const DEFAULT_NOTIFY_TO = "contact@hexakode.in";
export const PLACEHOLDER_OFFER_EMAIL = "year-end-offer@hexakode.in";
export const ADMIN_ENQUIRIES_URL = "https://hexakode.in/admin/enquiries";

export interface EnquiryNotificationInput {
  source: "Year-end offer" | "Contact form";
  name: string;
  business?: string | null;
  phone?: string | null;
  email?: string | null;
  requirement: string;
  note?: string | null;
  sourceLine?: string | null;
  createdAt?: Date;
}

export interface EmailTransportLike {
  sendMail: (options: {
    from: string;
    to: string;
    replyTo?: string;
    subject: string;
    text: string;
    html: string;
  }) => Promise<unknown>;
}

export interface SmtpConfig {
  to: string;
  from: string;
  host: string;
  port: number;
  user: string;
  pass: string;
  secure: boolean;
}

export function getSmtpConfigFromEnv(
  env: Record<string, string | undefined> = process.env
): SmtpConfig | null {
  const host = env.SMTP_HOST?.trim();
  const portRaw = env.SMTP_PORT?.trim();
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_PASS?.trim();
  const from = env.ENQUIRY_NOTIFY_FROM?.trim();

  if (!host || !portRaw || !user || !pass || !from) {
    return null;
  }

  const port = Number.parseInt(portRaw, 10);
  if (!Number.isFinite(port) || port <= 0) {
    return null;
  }

  const to = env.ENQUIRY_NOTIFY_TO?.trim() || DEFAULT_NOTIFY_TO;
  const secure = env.SMTP_SECURE?.trim().toLowerCase() === "true" || port === 465;

  return { to, from, host, port, user, pass, secure };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeSubjectPart(value: string): string {
  return value.replace(/[\r\n\u0000-\u001F\u007F]+/g, " ").trim();
}

export function buildWhatsAppLink(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 0) return null;
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}`;
}

export function formatIstTimestamp(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
    hour12: true,
  }).format(date);
}

export function buildEnquiryEmailContent(input: EnquiryNotificationInput) {
  const safeName = sanitizeSubjectPart(input.name) || "Website visitor";
  const subject = `New enquiry: ${safeName} (${input.source})`.slice(0, 120);

  const rawEmail = input.email?.trim() || "";
  const realEmail =
    rawEmail && rawEmail.toLowerCase() !== PLACEHOLDER_OFFER_EMAIL ? rawEmail : null;

  const phone = input.phone?.trim() || null;
  const waLink = phone ? buildWhatsAppLink(phone) : null;
  const business = input.business?.trim() || "Not provided";
  const note = (input.note?.trim() || "None").slice(0, 2000);
  const istTime = formatIstTimestamp(input.createdAt ?? new Date());

  const phoneOnlyBannerText =
    !realEmail && phone
      ? `Reply by phone or WhatsApp: ${phone}${waLink ? ` (${waLink})` : ""}\n\n`
      : "";

  const textLines = [
    phoneOnlyBannerText.trimEnd(),
    `Source: ${input.source}`,
    `Name: ${safeName}`,
    `Business: ${business}`,
    `Phone: ${phone || "Not provided"}`,
    `Email: ${realEmail || "Not provided (phone only)"}`,
    `Requirement: ${input.requirement}`,
    `Time (IST): ${istTime}`,
    input.sourceLine ? `Campaign source: ${input.sourceLine}` : null,
    "",
    "Note:",
    note,
    "",
    `Admin enquiries: ${ADMIN_ENQUIRIES_URL}`,
  ].filter((line): line is string => line !== null);

  const phoneOnlyBannerHtml =
    !realEmail && phone
      ? `<p style="margin:0 0 16px;padding:12px 14px;background:#EAF5FC;border-radius:8px;color:#0A1B33;"><strong>Reply by phone or WhatsApp:</strong> ${escapeHtml(phone)}${
          waLink
            ? ` — <a href="${escapeHtml(waLink)}" style="color:#0A74AD;">Open WhatsApp</a>`
            : ""
        }</p>`
      : "";

  const html = `
<div style="font-family:system-ui,-apple-system,sans-serif;color:#0A1B33;line-height:1.5;max-width:600px;">
  ${phoneOnlyBannerHtml}
  <h2 style="margin:0 0 12px;font-size:18px;">New enquiry (${escapeHtml(input.source)})</h2>
  <table style="border-collapse:collapse;width:100%;font-size:14px;">
    <tr><td style="padding:4px 8px 4px 0;color:#5B6B80;">Name</td><td style="padding:4px 0;">${escapeHtml(safeName)}</td></tr>
    <tr><td style="padding:4px 8px 4px 0;color:#5B6B80;">Business</td><td style="padding:4px 0;">${escapeHtml(business)}</td></tr>
    <tr><td style="padding:4px 8px 4px 0;color:#5B6B80;">Phone</td><td style="padding:4px 0;">${escapeHtml(phone || "Not provided")}</td></tr>
    <tr><td style="padding:4px 8px 4px 0;color:#5B6B80;">Email</td><td style="padding:4px 0;">${escapeHtml(realEmail || "Not provided (phone only)")}</td></tr>
    <tr><td style="padding:4px 8px 4px 0;color:#5B6B80;">Requirement</td><td style="padding:4px 0;">${escapeHtml(input.requirement)}</td></tr>
    <tr><td style="padding:4px 8px 4px 0;color:#5B6B80;">Time (IST)</td><td style="padding:4px 0;">${escapeHtml(istTime)}</td></tr>
    ${
      input.sourceLine
        ? `<tr><td style="padding:4px 8px 4px 0;color:#5B6B80;">Campaign</td><td style="padding:4px 0;">${escapeHtml(input.sourceLine)}</td></tr>`
        : ""
    }
  </table>
  <p style="margin:16px 0 6px;font-size:13px;color:#5B6B80;">Note</p>
  <pre style="margin:0;padding:12px;background:#F6FAFD;border:1px solid #DCE8F2;border-radius:8px;white-space:pre-wrap;font-family:inherit;font-size:14px;">${escapeHtml(note)}</pre>
  <p style="margin:16px 0 0;font-size:13px;"><a href="${escapeHtml(ADMIN_ENQUIRIES_URL)}" style="color:#0A74AD;">View in Admin Enquiries</a></p>
</div>`.trim();

  return {
    subject,
    replyTo: realEmail ?? undefined,
    text: textLines.join("\n"),
    html,
  };
}

/**
 * Sends a single non-blocking enquiry notification email via SMTP (nodemailer).
 * Never throws; skips silently if SMTP env vars are not configured.
 */
export async function notifyNewEnquiry(
  input: EnquiryNotificationInput,
  options?: {
    env?: Record<string, string | undefined>;
    transport?: EmailTransportLike;
  }
): Promise<{ sent: boolean; skipped?: boolean; error?: boolean }> {
  const config = getSmtpConfigFromEnv(options?.env);
  if (!config && !options?.transport) {
    return { sent: false, skipped: true };
  }

  const from = config?.from || options?.env?.ENQUIRY_NOTIFY_FROM || DEFAULT_NOTIFY_TO;
  const to = config?.to || options?.env?.ENQUIRY_NOTIFY_TO || DEFAULT_NOTIFY_TO;
  const content = buildEnquiryEmailContent(input);

  try {
    const transporter: EmailTransportLike =
      options?.transport ??
      nodemailer.createTransport({
        host: config!.host,
        port: config!.port,
        secure: config!.secure,
        auth: {
          user: config!.user,
          pass: config!.pass,
        },
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 5000,
      });

    await transporter.sendMail({
      from,
      to,
      replyTo: content.replyTo,
      subject: content.subject,
      text: content.text,
      html: content.html,
    });

    return { sent: true };
  } catch {
    console.error("Enquiry notification failed");
    return { sent: false, error: true };
  }
}
