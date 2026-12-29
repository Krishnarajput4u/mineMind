import "server-only";
import { and, eq, gt, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auditEvents, sessions, users } from "@/server/db/schema";
import { getDatabase, type MineMindDatabase } from "@/server/db";
import type { AuthenticatedUser } from "./authorization";
import { hashOpaqueToken, createOpaqueToken } from "./tokens";
import { accountAccessEnabled } from "./availability";

export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
export const SESSION_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-minemind_session"
    : "minemind_session";
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function createSession(
  userId: string,
  database: MineMindDatabase = getDatabase(),
  now = new Date(),
) {
  const token = createOpaqueToken();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000);
  await database.transaction(async (tx) => {
    await tx
      .insert(sessions)
      .values({ userId, tokenHash: hashOpaqueToken(token), expiresAt });
    await tx.insert(auditEvents).values({
      userId,
      eventType: "login_succeeded",
      targetType: "session",
      success: true,
    });
  });
  return { token, expiresAt };
}

export async function getUserForSessionToken(
  token: string,
  database: MineMindDatabase = getDatabase(),
  now = new Date(),
): Promise<(AuthenticatedUser & { sessionId: string }) | null> {
  const [row] = await database
    .select({
      id: users.id,
      email: users.email,
      displayName: users.displayName,
      sessionId: sessions.id,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(
      and(
        eq(sessions.tokenHash, hashOpaqueToken(token)),
        isNull(sessions.revokedAt),
        gt(sessions.expiresAt, now),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function revokeSessionToken(
  token: string,
  database: MineMindDatabase = getDatabase(),
  now = new Date(),
): Promise<void> {
  await database.transaction(async (tx) => {
    const [session] = await tx
      .update(sessions)
      .set({ revokedAt: now })
      .where(
        and(
          eq(sessions.tokenHash, hashOpaqueToken(token)),
          isNull(sessions.revokedAt),
        ),
      )
      .returning({ id: sessions.id, userId: sessions.userId });
    if (session)
      await tx.insert(auditEvents).values({
        userId: session.userId,
        eventType: "logout",
        targetType: "session",
        targetId: session.id,
        success: true,
      });
  });
}

export async function revokeAllUserSessions(
  tx: Parameters<Parameters<MineMindDatabase["transaction"]>[0]>[0],
  userId: string,
  now = new Date(),
) {
  return tx
    .update(sessions)
    .set({ revokedAt: now })
    .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)))
    .returning({ id: sessions.id });
}

export async function setSessionCookie(
  token: string,
  expiresAt: Date,
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    ...cookieOptions,
    expires: expiresAt,
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    ...cookieOptions,
    expires: new Date(0),
    maxAge: 0,
  });
}

export async function requireUser(): Promise<AuthenticatedUser> {
  if (!accountAccessEnabled) redirect("/sign-in");
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) redirect("/sign-in");
  const sessionUser = await getUserForSessionToken(token);
  if (!sessionUser) redirect("/sign-in");
  return {
    id: sessionUser.id,
    email: sessionUser.email,
    displayName: sessionUser.displayName,
  };
}

export async function requireSession(): Promise<{
  user: AuthenticatedUser;
  sessionId: string;
}> {
  if (!accountAccessEnabled) redirect("/sign-in");
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) redirect("/sign-in");
  const current = await getUserForSessionToken(token);
  if (!current) redirect("/sign-in");
  const { sessionId, ...user } = current;
  return { user, sessionId };
}
