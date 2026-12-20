import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  checkRateLimit,
  getTrustedClientIp,
} from "../../src/lib/security/rate-limit.ts";

describe("Trusted IP & Optional Shared Rate Limiting", () => {
  it("prefers platform headers and falls back to last hop in x-forwarded-for (ignoring spoofed first hop)", () => {
    const withVercel = new Headers({
      "x-forwarded-for": "1.2.3.4, 5.6.7.8",
      "x-vercel-forwarded-for": "203.0.113.9",
    });
    assert.equal(getTrustedClientIp(withVercel), "203.0.113.9");

    const withSpoofedFirst = new Headers({
      "x-forwarded-for": "9.9.9.9, 198.51.100.42",
    });
    assert.equal(getTrustedClientIp(withSpoofedFirst), "198.51.100.42");

    const withRealIp = new Headers({
      "x-real-ip": "198.51.100.77",
      "x-forwarded-for": "9.9.9.9",
    });
    assert.equal(getTrustedClientIp(withRealIp), "198.51.100.77");
  });

  it("falls back to in-memory limiter when Upstash is not configured and enforces limit", async () => {
    const ip = `198.51.100.${Math.floor(Math.random() * 200) + 1}`;
    for (let i = 0; i < 5; i++) {
      const limited = await checkRateLimit({
        ip,
        actionKey: "forms-test",
        limit: 5,
        windowMs: 60000,
        upstashLimiter: null,
      });
      assert.equal(limited, false);
    }
    const sixth = await checkRateLimit({
      ip,
      actionKey: "forms-test",
      limit: 5,
      windowMs: 60000,
      upstashLimiter: null,
    });
    assert.equal(sixth, true);
  });

  it("fails open when Upstash limiter throws an error", async () => {
    const limited = await checkRateLimit({
      ip: "203.0.113.55",
      actionKey: "forms-fail-open",
      limit: 5,
      windowMs: 60000,
      upstashLimiter: {
        limit: async () => {
          throw new Error("Redis timeout");
        },
      },
    });
    assert.equal(limited, false);
  });
});
