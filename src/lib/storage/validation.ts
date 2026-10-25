export const ALLOWED_STORAGE_BUCKETS = Object.freeze([
  "blog-assets",
  "portfolio-assets",
] as const);

export type AllowedStorageBucket = (typeof ALLOWED_STORAGE_BUCKETS)[number];

export const ALLOWED_PATH_PATTERN =
  /^(blog\/[a-zA-Z0-9_\-]+\/[a-zA-Z0-9_\-.]+|portfolio\/[a-zA-Z0-9_\-]+\/(?:(?:cover|gallery)\/)?[a-zA-Z0-9_\-.]+)\.(jpg|jpeg|png|webp|gif|svg)$/i;

export const BUCKET_PATH_PATTERNS: Record<AllowedStorageBucket, RegExp[]> = {
  "blog-assets": [
    /^blog\/[a-zA-Z0-9_\-]+\/[a-zA-Z0-9_\-.]+\.(jpg|jpeg|png|webp|gif|svg)$/i,
  ],
  "portfolio-assets": [
    /^portfolio\/[a-zA-Z0-9_\-]+\/(?:(?:cover|gallery)\/)?[a-zA-Z0-9_\-.]+\.(jpg|jpeg|png|webp|gif|svg)$/i,
    /^blog\/[a-zA-Z0-9_\-]+\/[a-zA-Z0-9_\-.]+\.(jpg|jpeg|png|webp|gif|svg)$/i,
  ],
};

export interface ValidationResult {
  valid: boolean;
  error?: string;
  path?: string;
  bucket?: string;
}

export function validateDeletePayload(data: unknown): ValidationResult {
  if (!data || typeof data !== "object") {
    return { valid: false, error: "Invalid request payload: must be a JSON object" };
  }

  const { path, bucket } = data as Record<string, unknown>;

  if (typeof bucket !== "string" || !bucket.trim()) {
    return { valid: false, error: "Bucket parameter is required and must be a string" };
  }

  if (!(ALLOWED_STORAGE_BUCKETS as readonly string[]).includes(bucket)) {
    return { valid: false, error: "Disallowed storage bucket" };
  }

  if (typeof path !== "string" || !path.trim()) {
    return { valid: false, error: "Path parameter is required and must be a string" };
  }

  // Security checks: null bytes, directory traversal sequences, backslashes, leading slash
  if (
    path.includes("\0") ||
    path.includes("..") ||
    path.includes("\\") ||
    path.startsWith("/") ||
    path.includes("//")
  ) {
    return { valid: false, error: "Invalid path: directory traversal or malformed characters detected" };
  }

  // Validate path against bucket-specific allowed patterns
  const allowedPatterns = BUCKET_PATH_PATTERNS[bucket as AllowedStorageBucket];
  const isMatch = allowedPatterns?.some((pattern) => pattern.test(path));

  if (!isMatch) {
    return {
      valid: false,
      error: "Path outside permitted media content scope or unsupported file format",
    };
  }

  return { valid: true, path, bucket };
}
