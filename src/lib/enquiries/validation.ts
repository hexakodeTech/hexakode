import { z } from "zod";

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

export function validateEnquiryInput(raw: unknown) {
  return enquirySchema.safeParse(raw);
}
