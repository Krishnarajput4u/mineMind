import { randomBytes as testRandomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
  it("uses a salted scrypt hash and verifies only the matching password", async () => {
    const first = await hashPassword(generatedTestPassword1);
    const second = await hashPassword(generatedTestPassword1);
    expect(first).not.toBe(second);
    expect(first.startsWith("scrypt$131072$8$1$")).toBe(true);
    await expect(verifyPassword(generatedTestPassword1, first)).resolves.toBe(
      true,
    );
    await expect(verifyPassword(generatedTestPassword2, first)).resolves.toBe(
      false,
    );
    await expect(
      verifyPassword(generatedTestPassword1, "broken$hash"),
    ).resolves.toBe(false);
  });
});

const generatedTestPassword1 = testRandomBytes(24).toString("base64url");
const generatedTestPassword2 = testRandomBytes(24).toString("base64url");
