import { randomBytes as testRandomBytes } from "node:crypto";
import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as schema from "@/server/db/schema";
import { assertResourceOwner } from "./authorization";
import {
  authenticateAccount,
  completePasswordReset,
  EMAIL_VERIFICATION_TTL_MS,
  issuePasswordResetToken,
  PASSWORD_RESET_TTL_MS,
  registerAccount,
  verifyEmailToken,
} from "./service";
import {
  createSession,
  getUserForSessionToken,
  revokeSessionToken,
  SESSION_TTL_SECONDS,
} from "./sessions";
import { hashOpaqueToken } from "./tokens";

const connectionString = process.env.TEST_DATABASE_URL;
const pool = connectionString ? new Pool({ connectionString, max: 2 }) : null;
const database = pool ? drizzle(pool, { schema }) : null;
const integration = describe.skipIf(!database);

integration("authentication service with PostgreSQL", () => {
  const userIds: string[] = [];
  let emailA = "";
  let emailB = "";
  let accountA: Awaited<ReturnType<typeof registerAccount>>;
  let accountB: Awaited<ReturnType<typeof registerAccount>>;

  beforeAll(async () => {
    await migrate(database!, { migrationsFolder: "./drizzle" });
    emailA = `synthetic-a-${randomUUID()}@example.test`;
    emailB = `synthetic-b-${randomUUID()}@example.test`;
    accountA = await registerAccount(
      {
        displayName: "Synthetic User A",
        email: emailA,
        password: generatedTestPassword1,
      },
      database!,
    );
    accountB = await registerAccount(
      {
        displayName: "Synthetic User B",
        email: emailB,
        password: generatedTestPassword2,
      },
      database!,
    );
    userIds.push(accountA.userId, accountB.userId);
  }, 120_000);

  afterAll(async () => {
    if (database && pool && userIds.length) {
      await database
        .delete(schema.auditEvents)
        .where(inArray(schema.auditEvents.userId, userIds));
      await database
        .delete(schema.users)
        .where(inArray(schema.users.id, userIds));
    }
    await pool?.end();
  });

  it("normalizes no credentials into session storage, verifies email once, then supports login/logout", async () => {
    expect(
      (await authenticateAccount(emailA, generatedTestPassword1, database!))
        .status,
    ).toBe("unverified");
    const verificationHash = hashOpaqueToken(accountA.token);
    const [storedVerification] = await database!
      .select({ tokenHash: schema.emailVerificationTokens.tokenHash })
      .from(schema.emailVerificationTokens)
      .where(eq(schema.emailVerificationTokens.userId, accountA.userId));
    expect(storedVerification.tokenHash).toBe(verificationHash);
    expect(storedVerification.tokenHash).not.toBe(accountA.token);
    expect(
      await verifyEmailToken(
        accountA.token,
        database!,
        new Date(accountA.expiresAt.getTime() + 1),
      ),
    ).toBe(false);
    expect(await verifyEmailToken(accountA.token, database!)).toBe(true);
    expect(await verifyEmailToken(accountA.token, database!)).toBe(false);
    expect(
      (await authenticateAccount(emailA, generatedTestPassword3, database!))
        .status,
    ).toBe("invalid");
    const login = await authenticateAccount(
      emailA,
      generatedTestPassword1,
      database!,
    );
    expect(login.status).toBe("authenticated");
    if (login.status !== "authenticated") return;
    expect((await getUserForSessionToken(login.token, database!))?.id).toBe(
      accountA.userId,
    );
    const [storedSession] = await database!
      .select({ tokenHash: schema.sessions.tokenHash })
      .from(schema.sessions)
      .where(eq(schema.sessions.userId, accountA.userId));
    expect(storedSession.tokenHash).toBe(hashOpaqueToken(login.token));
    expect(storedSession.tokenHash).not.toBe(login.token);
    await revokeSessionToken(login.token, database!);
    expect(await getUserForSessionToken(login.token, database!)).toBeNull();
  }, 120_000);

  it("rejects expired sessions, expired reset links, and reused reset links", async () => {
    const now = new Date();
    const expiredSession = await createSession(
      accountA.userId,
      database!,
      new Date(now.getTime() - SESSION_TTL_SECONDS * 1000 - 1000),
    );
    expect(
      await getUserForSessionToken(expiredSession.token, database!, now),
    ).toBeNull();
    const expiredReset = await issuePasswordResetToken(
      emailA,
      database!,
      new Date(now.getTime() - PASSWORD_RESET_TTL_MS - 1000),
    );
    expect(expiredReset).not.toBeNull();
    expect(
      await completePasswordReset(
        expiredReset!.token,
        generatedTestPassword4,
        database!,
        now,
      ),
    ).toBe(false);
    const reset = await issuePasswordResetToken(emailA, database!, now);
    expect(reset).not.toBeNull();
    const freshSession = await createSession(accountA.userId, database!, now);
    expect(
      await completePasswordReset(
        reset!.token,
        generatedTestPassword5,
        database!,
        now,
      ),
    ).toBe(true);
    expect(
      await completePasswordReset(
        reset!.token,
        generatedTestPassword6,
        database!,
        now,
      ),
    ).toBe(false);
    expect(
      await getUserForSessionToken(
        freshSession.token,
        database!,
        new Date(now.getTime() + 1),
      ),
    ).toBeNull();
    expect(
      (await authenticateAccount(emailA, generatedTestPassword1, database!))
        .status,
    ).toBe("invalid");
    expect(
      (await authenticateAccount(emailA, generatedTestPassword5, database!))
        .status,
    ).toBe("authenticated");
  }, 120_000);

  it("does not let a client-changed User B identifier grant User A ownership", () => {
    const actorA = {
      id: accountA.userId,
      email: emailA,
      displayName: "Synthetic User A",
    };
    expect(() => assertResourceOwner(actorA, accountA.userId)).not.toThrow();
    expect(() => assertResourceOwner(actorA, accountB.userId)).toThrow(
      /not found/i,
    );
  });

  it("enforces unique email registration at the database boundary", async () => {
    await expect(
      registerAccount(
        {
          displayName: "Duplicate",
          email: emailA,
          password: generatedTestPassword7,
        },
        database!,
      ),
    ).rejects.toMatchObject({ cause: { code: "23505" } });
  }, 120_000);

  it("expires verification links after one day", () => {
    expect(EMAIL_VERIFICATION_TTL_MS).toBe(24 * 60 * 60_000);
  });
});

const generatedTestPassword1 = testRandomBytes(24).toString("base64url");
const generatedTestPassword2 = testRandomBytes(24).toString("base64url");
const generatedTestPassword3 = testRandomBytes(24).toString("base64url");
const generatedTestPassword4 = testRandomBytes(24).toString("base64url");
const generatedTestPassword5 = testRandomBytes(24).toString("base64url");
const generatedTestPassword6 = testRandomBytes(24).toString("base64url");
const generatedTestPassword7 = testRandomBytes(24).toString("base64url");
