import { resetPasswordSchema } from "@/domain/auth/schemas";
import {
  withAuthErrors,
  authResponse,
  mutationProtectionResponse,
  parseAuthBody,
  rateLimitResponse,
} from "@/server/auth/http";
import { completePasswordReset } from "@/server/auth/service";

export const POST = withAuthErrors(async (request: Request) => {
  const protectedRequest = mutationProtectionResponse(request);
  if (protectedRequest) return protectedRequest;
  const limited = rateLimitResponse(request, "resetPassword");
  if (limited) return limited;
  const parsed = await parseAuthBody(request, resetPasswordSchema);
  if (!parsed.success)
    return authResponse(
      {
        error:
          "Choose a new password of at least 12 characters and use a valid reset link.",
      },
      400,
    );
  const reset = await completePasswordReset(
    parsed.data.token,
    parsed.data.password,
  );
  return reset
    ? authResponse({
        message: "Password changed. Sign in with your new password.",
      })
    : authResponse(
        {
          error:
            "This password-reset link is invalid, expired, or already used.",
        },
        400,
      );
});
