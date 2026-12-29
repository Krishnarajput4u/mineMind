import { cookies } from "next/headers";
import { accountAccessEnabled } from "@/server/auth/availability";
import {
  withAuthErrors,
  authResponse,
  mutationProtectionResponse,
} from "@/server/auth/http";
import {
  clearSessionCookie,
  revokeSessionToken,
  SESSION_COOKIE_NAME,
} from "@/server/auth/sessions";

export const POST = withAuthErrors(async (request: Request) => {
  const protectedRequest = mutationProtectionResponse(request);
  if (protectedRequest) return protectedRequest;
  if (!accountAccessEnabled)
    return authResponse(
      { error: "Accounts are unavailable in this showcase." },
      503,
    );
  try {
    const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
    if (token) await revokeSessionToken(token);
  } finally {
    await clearSessionCookie();
  }
  return authResponse({ message: "Signed out." });
});
