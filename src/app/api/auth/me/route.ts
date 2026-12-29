import { cookies } from "next/headers";
import { accountAccessEnabled } from "@/server/auth/availability";
import { withAuthErrors, authResponse } from "@/server/auth/http";
import {
  getUserForSessionToken,
  SESSION_COOKIE_NAME,
} from "@/server/auth/sessions";

export const GET = withAuthErrors(async () => {
  if (!accountAccessEnabled) return authResponse({ user: null }, 401);
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) return authResponse({ user: null }, 401);
  const session = await getUserForSessionToken(token);
  if (!session) return authResponse({ user: null }, 401);
  return authResponse({
    user: {
      id: session.id,
      email: session.email,
      displayName: session.displayName,
    },
  });
});
