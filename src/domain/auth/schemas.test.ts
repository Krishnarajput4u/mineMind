import { randomBytes as testRandomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { signUpSchema } from "./schemas";

describe("signUpSchema", () => {
  it("normalizes email and accepts the minimum password length", () => {
    expect(
      signUpSchema.parse({
        displayName: "Demo Person",
        email: "  DEMO@EXAMPLE.TEST ",
        password: generatedTestPassword1,
      }).email,
    ).toBe("demo@example.test");
  });

  it("rejects short passwords and empty names", () => {
    expect(
      signUpSchema.safeParse({
        displayName: "Demo",
        email: "demo@example.test",
        password: generatedTestPassword1.slice(0, 5),
      }).success,
    ).toBe(false);
    expect(
      signUpSchema.safeParse({
        displayName: "  ",
        email: "demo@example.test",
        password: generatedTestPassword1,
      }).success,
    ).toBe(false);
  });
});

const generatedTestPassword1 = testRandomBytes(24).toString("base64url");
