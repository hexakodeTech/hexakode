import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

export interface UpstashLimiterLike {
  limit: (identifier: string) => Promise<{ success: boolean }>;
}

const rateLimitMap = new Map<string, RateLimitEntry>();
const upstashLimiters = new Map<string, Ratelimit>();

function cleanExpiredRateLimits(): void {
  if (rateLimitMap.size > 1000) {
    const now = Date.now();
    for (const [key, entry] of rateLimitMap.entries()) {
      if (now > entry.resetTime) {
        rateLimitMap.delete(key);
      }
    }
  }
}

function isValidIpToken(value: string): boolean {
  return value.length > 0 && value.length <= 64 && /^[a-fA-F0-9.:]+$/.test(value);
}

/**
 * Extracts the trusted client IP from platform headers first, then falls back to the
 * last hop in x-forwarded-for (added by the proxy) rather than the spoofable first hop.
 */
export function getTrustedClientIp(
  headers: Pick<Headers, "get">,
  requestIp?: string | null
): string {
  const vercelForwarded = headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelForwarded && isValidIpToken(vercelForwarded)) {
    return vercelForwarded;
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp && isValidIpToken(realIp)) {
    return realIp;
  }

  const cfIp = headers.get("cf-connecting-ip")?.trim();
  if (cfIp && isValidIpToken(cfIp)) {
    return cfIp;
  }

  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const hops = forwardedFor
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part.length > 0);
    const lastHop = hops[hops.length - 1];
    if (lastHop && isValidIpToken(lastHop)) {
      return lastHop;
    }
  }

  if (requestIp && isValidIpToken(requestIp.trim())) {
    return requestIp.trim();
  }

  return "127.0.0.1";
}

function getOrCreateUpstashLimiter(limit: number, windowSeconds: number): Ratelimit | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  const cacheKey = `${limit}:${windowSeconds}`;
  let limiter = upstashLimiters.get(cacheKey);
  if (!limiter) {
    const redis = new Redis({ url, token });
    limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
      prefix: "hexakode:rl",
    });
    upstashLimiters.set(cacheKey, limiter);
  }
  return limiter;
}

export function isMemoryRateLimited(
  ip: string,
  actionKey: string,
  limit: number,
  windowMs: number
): boolean {
  cleanExpiredRateLimits();
  const now = Date.now();
  const mapKey = `${ip}:${actionKey}`;
  const entry = rateLimitMap.get(mapKey);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(mapKey, {
      count: 1,
      resetTime: now + windowMs,
    });
    return false;
  }

  entry.count++;
  return entry.count > limit;
}

/**
 * Checks rate limit using Upstash Redis when configured (failing open on errors),
 * or falls back to the in-memory limiter when Upstash env vars are absent.
 */
export async function checkRateLimit({
  ip,
  actionKey,
  limit,
  windowMs,
  upstashLimiter,
}: {
  ip: string;
  actionKey: string;
  limit: number;
  windowMs: number;
  upstashLimiter?: UpstashLimiterLike | null;
}): Promise<boolean> {
  const windowSeconds = Math.max(1, Math.round(windowMs / 1000));
  const limiter =
    upstashLimiter !== undefined
      ? upstashLimiter
      : getOrCreateUpstashLimiter(limit, windowSeconds);

  if (limiter) {
    try {
      const result = await limiter.limit(`${ip}:${actionKey}`);
      return !result.success;
    } catch {
      console.error("Rate limiter error, failing open");
      return false;
    }
  }

  return isMemoryRateLimited(ip, actionKey, limit, windowMs);
}
