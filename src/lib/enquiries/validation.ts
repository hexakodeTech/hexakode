import { z } from "zod";

const ALLOWED_UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

function sanitizeUtmParams(input: unknown): Partial<Record<(typeof ALLOWED_UTM_KEYS)[number], string>> {
  if (!input || typeof input !== "object") return {};
  const record = input as Record<string, unknown>;
  const out: Partial<Record<(typeof ALLOWED_UTM_KEYS)[number], string>> = {};
  for (const key of ALLOWED_UTM_KEYS) {
    const raw = record[key];
    if (typeof raw !== "string") continue;
    const cleaned = raw.replace(/[^a-zA-Z0-9\-_.+ ]/g, "").trim().slice(0, 64);
    if (cleaned.length > 0) out[key] = cleaned;
  }
  return out;
}

/**
 * Normalizes and strips control characters from plain-text enquiry fields.
 */
export function sanitizeText(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
}

export function sanitizeOptionalText(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const cleaned = sanitizeText(value);
  return cleaned.length > 0 ? cleaned : null;
}

export const enquirySchema = z.object({
  name: z.string().transform(sanitizeText).pipe(z.string().min(2, { message: "Name must be at least 2 characters" })),
  email: z.string().trim().email({ message: "Please enter a valid work email" }),
  phone: z.string().optional().nullable().transform(sanitizeOptionalText),
  company: z.string().optional().nullable().transform(sanitizeOptionalText),
  service: z.string().transform(sanitizeText).pipe(z.string().min(1, { message: "Please select a project type" })),
  budget: z.string().transform(sanitizeText).pipe(z.string().min(1, { message: "Please select a budget range" })),
  couponCode: z.string().optional().nullable().transform(sanitizeOptionalText),
  message: z.string().transform(sanitizeText).pipe(z.string().min(10, { message: "Project details must be at least 10 characters" })),
  botField: z.string().optional().nullable(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const yearEndOfferSchema = z
  .object({
    name: z
      .string()
      .transform(sanitizeText)
      .pipe(
        z
          .string()
          .min(1, { message: "Enter your name so we know who to reply to." })
          .max(120, { message: "Name must be 120 characters or fewer." })
      ),
    business: z
      .string()
      .optional()
      .nullable()
      .transform(sanitizeOptionalText)
      .pipe(z.string().max(120, { message: "Business name must be 120 characters or fewer." }).nullable()),
    phone: z
      .string()
      .optional()
      .nullable()
      .transform(sanitizeOptionalText)
      .pipe(z.string().max(40, { message: "Phone number must be 40 characters or fewer." }).nullable()),
    email: z
      .string()
      .optional()
      .nullable()
      .transform(sanitizeOptionalText)
      .pipe(z.string().max(160, { message: "Email must be 160 characters or fewer." }).nullable()),
    service: z.enum(["Website", "Mobile app", "Both", "Not sure yet"]),
    note: z
      .string()
      .optional()
      .nullable()
      .transform(sanitizeOptionalText)
      .pipe(z.string().max(2000, { message: "Notes must be 2000 characters or fewer." }).nullable()),
    utm: z
      .unknown()
      .optional()
      .nullable()
      .transform((val) => sanitizeUtmParams(val)),
    botField: z.string().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    const digits = (data.phone ?? "").replace(/\D/g, "");
    const email = (data.email ?? "").trim();

    if (digits.length > 0 && digits.length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message: "Enter a phone number with at least 10 digits.",
      });
    }

    if (email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["email"],
        message: "Enter an email like name@company.com.",
      });
    }

    if (digits.length === 0 && email.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message: "Add a phone number or an email so we can reply.",
      });
    }
  });

export type YearEndOfferInput = z.input<typeof yearEndOfferSchema>;

export function validateEnquiryInput(raw: unknown) {
  return enquirySchema.safeParse(raw);
}

export function validateYearEndOfferInput(raw: unknown) {
  return yearEndOfferSchema.safeParse(raw);
}
