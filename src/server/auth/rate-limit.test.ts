import { describe, expect, it } from "vitest";
import { authRatePolicies, consumeAuthRateLimit } from "./rate-limit";

describe("authentication rate limiter", () => {
  it("limits repeated operations and resets after the window", () => {
    const request = new Request("http://localhost/api/auth/login", {
      headers: { "x-forwarded-for": "synthetic-test-client-1" },
    });
    const start = Date.now() + Math.random() * 1_000_000;
    for (let attempt = 0; attempt < authRatePolicies.login.limit; attempt += 1)
      expect(
        consumeAuthRateLimit(request, "login", start + attempt).allowed,
      ).toBe(true);
    expect(consumeAuthRateLimit(request, "login", start + 20).allowed).toBe(
      false,
    );
    expect(
      consumeAuthRateLimit(
        request,
        "login",
        start + authRatePolicies.login.windowMs + 1,
      ).allowed,
    ).toBe(true);
  });

  it("fails closed in production without a distributed store", () => {
    expect(
      consumeAuthRateLimit(
        new Request("https://example.test"),
        "login",
        Date.now(),
        true,
      ),
    ).toMatchObject({ allowed: false, unavailable: true });
  });
});
