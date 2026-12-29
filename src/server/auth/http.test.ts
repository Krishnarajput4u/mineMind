import { describe, expect, it } from "vitest";
import { mutationProtectionResponse, withAuthErrors } from "./http";

describe("cookie-authenticated mutation protection", () => {
  it("returns a generic response when an account operation fails", async () => {
    const handler = withAuthErrors(async () => {
      throw new Error("Internal detail");
    });
    const response = await handler(new Request("https://example.test"));
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: "The account request could not be completed.",
    });
  });
  it("requires same-origin JSON requests", () => {
    const sameOrigin = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        Origin: "http://localhost:3000",
        "Content-Type": "application/json",
      },
      body: "{}",
    });
    const crossOrigin = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        Origin: "https://attacker.example",
        "Content-Type": "application/json",
      },
      body: "{}",
    });
    const formEncoded = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        Origin: "http://localhost:3000",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "field=value",
    });
    expect(mutationProtectionResponse(sameOrigin)).toBeNull();
    expect(mutationProtectionResponse(crossOrigin)?.status).toBe(403);
    expect(mutationProtectionResponse(formEncoded)?.status).toBe(415);
  });
});
