import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import {
  auditEvents,
  emailVerificationTokens,
  passwordResetTokens,
  userPreferences,
  users,
} from "@/server/db/schema";
import { getDatabase, type MineMindDatabase } from "@/server/db";
import { hashPassword, verifyPassword } from "./password";
import { createOpaqueToken, hashOpaqueToken } from "./tokens";
import { createSession, revokeAllUserSessions } from "./sessions";
import type { SignUpInput } from "@/domain/auth/schemas";

export const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60_000;
export const PASSWORD_RESET_TTL_MS = 60 * 60_000;

export type LoginResult =
  | { status: "invalid" }
  | { status: "unverified" }
  | {
      status: "authenticated";
      user: { id: string; email: string; displayName: string | null };
      token: string;
      expiresAt: Date;
    };

let dummyPasswordHash: Promise<string> | undefined;

export async function registerAccount(
  input: SignUpInput,
  database: MineMindDatabase = getDatabase(),
  now = new Date(),
) {
  const passwordHash = await hashPassword(input.password);
  const rawToken = createOpaqueToken();
  const expiresAt = new Date(now.getTime() + EMAIL_VERIFICATION_TTL_MS);
  return database.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({
        email: input.email,
        displayName: input.displayName,
        passwordHash,
      })
      .returning({ id: users.id, email: users.email });
    await tx.insert(userPreferences).values({ userId: user.id });
    await tx.insert(emailVerificationTokens).values({
      userId: user.id,
      tokenHash: hashOpaqueToken(rawToken),
      expiresAt,
    });
    await tx.insert(auditEvents).values({
      userId: user.id,
      eventType: "registration_completed",
      targetType: "user",
      targetId: user.id,
      success: true,
    });
    return { userId: user.id, email: user.email, token: rawToken, expiresAt };
  });
}

export async function authenticateAccount(
  email: string,
  password: string,
  database: MineMindDatabase = getDatabase(),
): Promise<LoginResult> {
  const [user] = await database
    .select({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
      emailVerifiedAt: users.emailVerifiedAt,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  dummyPasswordHash ??= hashPassword(createOpaqueToken());
  const matches = await verifyPassword(
    password,
    user?.passwordHash ?? (await dummyPasswordHash),
  );
  if (!user || !matches) {
    await database.insert(auditEvents).values({
      userId: user?.id ?? null,
      eventType: "login_failed",
      targetType: "user",
      success: false,
    });
    return { status: "invalid" };
  }
  if (!user.emailVerifiedAt) {
    await database.insert(auditEvents).values({
      userId: user.id,
      eventType: "login_unverified",
      targetType: "user",
      success: false,
    });
    return { status: "unverified" };
  }
  const session = await createSession(user.id, database);
  return {
    status: "authenticated",
    user: { id: user.id, email: user.email, displayName: user.displayName },
    ...session,
  };
}

export async function issueVerificationToken(
  userId: string,
  database: MineMindDatabase = getDatabase(),
  now = new Date(),
) {
  const token = createOpaqueToken();
  const expiresAt = new Date(now.getTime() + EMAIL_VERIFICATION_TTL_MS);
  await database.transaction(async (tx) => {
    await tx
      .update(emailVerificationTokens)
      .set({ usedAt: now })
      .where(
        and(
          eq(emailVerificationTokens.userId, userId),
          isNull(emailVerificationTokens.usedAt),
        ),
      );
    await tx
      .insert(emailVerificationTokens)
      .values({ userId, tokenHash: hashOpaqueToken(token), expiresAt });
    await tx.insert(auditEvents).values({
      userId,
      eventType: "verification_requested",
      targetType: "user",
      success: true,
    });
  });
  return { token, expiresAt };
}

export async function verifyEmailToken(
  token: string,
  database: MineMindDatabase = getDatabase(),
  now = new Date(),
): Promise<boolean> {
  return database.transaction(async (tx) => {
    const [verification] = await tx
      .select()
      .from(emailVerificationTokens)
      .where(
        and(
          eq(emailVerificationTokens.tokenHash, hashOpaqueToken(token)),
          isNull(emailVerificationTokens.usedAt),
        ),
      )
      .limit(1)
      .for("update");
    if (!verification || verification.expiresAt <= now) return false;
    const [user] = await tx
      .update(users)
      .set({ emailVerifiedAt: now, updatedAt: now })
      .where(
        and(eq(users.id, verification.userId), isNull(users.emailVerifiedAt)),
      )
      .returning({ id: users.id });
    await tx
      .update(emailVerificationTokens)
      .set({ usedAt: now })
      .where(eq(emailVerificationTokens.id, verification.id));
    if (!user) return false;
    await tx.insert(auditEvents).values({
      userId: user.id,
      eventType: "verification_completed",
      targetType: "user",
      targetId: user.id,
      success: true,
    });
    return true;
  });
}

export async function issuePasswordResetToken(
  email: string,
  database: MineMindDatabase = getDatabase(),
  now = new Date(),
) {
  const [user] = await database
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (!user) return null;
  const token = createOpaqueToken();
  const expiresAt = new Date(now.getTime() + PASSWORD_RESET_TTL_MS);
  await database.transaction(async (tx) => {
    await tx
      .update(passwordResetTokens)
      .set({ usedAt: now })
      .where(
        and(
          eq(passwordResetTokens.userId, user.id),
          isNull(passwordResetTokens.usedAt),
        ),
      );
    await tx.insert(passwordResetTokens).values({
      userId: user.id,
      tokenHash: hashOpaqueToken(token),
      expiresAt,
    });
    await tx.insert(auditEvents).values({
      userId: user.id,
      eventType: "password_reset_requested",
      targetType: "user",
      success: true,
    });
  });
  return { userId: user.id, email, token, expiresAt };
}

export async function completePasswordReset(
  token: string,
  password: string,
  database: MineMindDatabase = getDatabase(),
  now = new Date(),
): Promise<boolean> {
  const tokenHash = hashOpaqueToken(token);
  const [candidate] = await database
    .select({
      userId: passwordResetTokens.userId,
      expiresAt: passwordResetTokens.expiresAt,
    })
    .from(passwordResetTokens)
    .where(
      and(
        eq(passwordResetTokens.tokenHash, tokenHash),
        isNull(passwordResetTokens.usedAt),
      ),
    )
    .limit(1);
  if (!candidate || candidate.expiresAt <= now) return false;
  const passwordHash = await hashPassword(password);
  return database.transaction(async (tx) => {
    const [reset] = await tx
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
        ),
      )
      .limit(1)
      .for("update");
    if (!reset || reset.expiresAt <= now) return false;
    const [user] = await tx
      .update(users)
      .set({ passwordHash, updatedAt: now })
      .where(eq(users.id, reset.userId))
      .returning({ id: users.id });
    if (!user) return false;
    await tx
      .update(passwordResetTokens)
      .set({ usedAt: now })
      .where(eq(passwordResetTokens.userId, user.id));
    const revoked = await revokeAllUserSessions(tx, user.id, now);
    await tx.insert(auditEvents).values({
      userId: user.id,
      eventType: "password_changed",
      targetType: "user",
      targetId: user.id,
      success: true,
    });
    if (revoked.length)
      await tx.insert(auditEvents).values({
        userId: user.id,
        eventType: "sessions_revoked",
        targetType: "session",
        success: true,
      });
    return true;
  });
}

export async function unverifiedUserByEmail(
  email: string,
  database: MineMindDatabase = getDatabase(),
) {
  const [user] = await database
    .select({
      id: users.id,
      email: users.email,
      emailVerifiedAt: users.emailVerifiedAt,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  return user && !user.emailVerifiedAt ? user : null;
}
