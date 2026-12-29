import { describe, expect, it } from "vitest";
import {
  assertResourceOwner,
  ResourceNotFoundError,
  type AuthenticatedUser,
} from "./authorization";

const userA: AuthenticatedUser = {
  id: "00000000-0000-4000-8000-00000000000a",
  email: "a@example.test",
  displayName: "Synthetic A",
};
const userB: AuthenticatedUser = {
  id: "00000000-0000-4000-8000-00000000000b",
  email: "b@example.test",
  displayName: "Synthetic B",
};

describe("resource ownership", () => {
  it("allows the session owner and denies a different session user even if a client changes the requested ID", () => {
    expect(() => assertResourceOwner(userA, userA.id)).not.toThrow();
    expect(() => assertResourceOwner(userA, userB.id)).toThrow(
      ResourceNotFoundError,
    );
  });
});
