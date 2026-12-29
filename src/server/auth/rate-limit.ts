import "server-only";
import { createHash } from "node:crypto";

type Entry = { count: number; expiresAt: number };
type RateLimitState = typeof globalThis & {
  mineMindAuthLimits?: Map<string, Entry>;
};
export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfter: number; unavailable?: boolean };

export const authRatePolicies = {
  register: { limit: 5, windowMs: 60 * 60_000 },
  login: { limit: 10, windowMs: 15 * 60_000 },
  forgotPassword: { limit: 3, windowMs: 60 * 60_000 },
  resetPassword: { limit: 5, windowMs: 15 * 60_000 },
  verifyEmail: { limit: 5, windowMs: 60 * 60_000 },
  resendVerification: { limit: 3, windowMs: 60 * 60_000 },
} as const;

export function consumeAuthRateLimit(
  request: Request,
  operation: keyof typeof authRatePolicies,
  now = Date.now(),
  production = process.env.NODE_ENV === "production",
): RateLimitResult {
  if (production) return { allowed: false, retryAfter: 60, unavailable: true };
  const policy = authRatePolicies[operation];
  const forwarded =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = createHash("sha256")
    .update(`${operation}:${forwarded}`)
    .digest("hex");
  const globalRateLimit = globalThis as RateLimitState;
  const limits = (globalRateLimit.mineMindAuthLimits ??= new Map());
  for (const [entryKey, entry] of limits)
    if (entry.expiresAt <= now) limits.delete(entryKey);
  const entry = limits.get(key);
  if (!entry || entry.expiresAt <= now) {
    limits.set(key, { count: 1, expiresAt: now + policy.windowMs });
    return { allowed: true };
  }
  if (entry.count >= policy.limit)
    return {
      allowed: false,
      retryAfter: Math.max(1, Math.ceil((entry.expiresAt - now) / 1000)),
    };
  entry.count += 1;
  return { allowed: true };
}
