import { verifyEmailSchema } from "@/domain/auth/schemas";
import {
  withAuthErrors,
  authResponse,
  mutationProtectionResponse,
  parseAuthBody,
  rateLimitResponse,
} from "@/server/auth/http";
import { verifyEmailToken } from "@/server/auth/service";

export const POST = withAuthErrors(async (request: Request) => {
  const protectedRequest = mutationProtectionResponse(request);
  if (protectedRequest) return protectedRequest;
  const limited = rateLimitResponse(request, "verifyEmail");
  if (limited) return limited;
  const parsed = await parseAuthBody(request, verifyEmailSchema);
  if (!parsed.success)
    return authResponse(
      { error: "This verification link is invalid or expired." },
      400,
    );
  const verified = await verifyEmailToken(parsed.data.token);
  return verified
    ? authResponse({ message: "Email verified. You can now sign in." })
    : authResponse(
        {
          error: "This verification link is invalid, expired, or already used.",
        },
        400,
      );
});
