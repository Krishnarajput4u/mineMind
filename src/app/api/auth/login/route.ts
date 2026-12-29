import { signInSchema } from "@/domain/auth/schemas";
import {
  withAuthErrors,
  authResponse,
  mutationProtectionResponse,
  parseAuthBody,
  rateLimitResponse,
} from "@/server/auth/http";
import { authenticateAccount } from "@/server/auth/service";
import { setSessionCookie } from "@/server/auth/sessions";

export const POST = withAuthErrors(async (request: Request) => {
  const protectedRequest = mutationProtectionResponse(request);
  if (protectedRequest) return protectedRequest;
  const limited = rateLimitResponse(request, "login");
  if (limited) return limited;
  const parsed = await parseAuthBody(request, signInSchema);
  if (!parsed.success)
    return authResponse({ error: "Enter a valid email and password." }, 400);
  const result = await authenticateAccount(
    parsed.data.email,
    parsed.data.password,
  );
  if (result.status === "invalid")
    return authResponse({ error: "Email or password is incorrect." }, 401);
  if (result.status === "unverified")
    return authResponse(
      {
        error: "Verify your email before signing in.",
        code: "email_unverified",
      },
      403,
    );
  await setSessionCookie(result.token, result.expiresAt);
  return authResponse({ user: result.user });
});
