// src/lib/rateLimit.ts
//
// Small, shared rate-limit helper built on the existing KV store (no new
// dependency). Used to bound how often authenticated routes
// (AI generation, push subscription, reminder scheduling) can be
// hit, limiting repeated OpenAI cost or
// unbounded KV storage growth.
//
// Fail-open by design: if KV isn't configured, or the check itself errors,
// the request is allowed through. A rate limiter should never become the
// reason a core flow breaks.
//
// Callers choose user, device or IP keys. Authentication and device
// ownership checks remain separate from rate limiting.

import { getOptionalKvClient } from "@/lib/kv";

type RateLimitInput = {
  key: string;
  limit: number;
  windowSeconds: number;
};

export async function checkRateLimit({
  key,
  limit,
  windowSeconds,
}: RateLimitInput): Promise<boolean> {
  const kv = getOptionalKvClient();

  if (!kv) {
    return true;
  }

  try {
    const count = await kv.incr(key);

    if (count === 1) {
      await kv.expire(key, windowSeconds);
    }

    return count <= limit;
  } catch {
    return true;
  }
}

// Vercel populates x-forwarded-for reliably for deployed functions. Falls
// back to a shared "unknown" bucket (not an open bypass) if it's absent,
// e.g. in some local/dev contexts.
export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim() || "unknown";
  }

  return "unknown";
}
