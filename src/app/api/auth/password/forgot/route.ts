import { forgotPasswordSchema } from "@/domain/auth/schemas";
import {
  authEmailUrl,
  deliverAuthEmail,
  developmentLinksEnabled,
} from "@/server/auth/email";
import {
  withAuthErrors,
  authResponse,
  mutationProtectionResponse,
  parseAuthBody,
  rateLimitResponse,
} from "@/server/auth/http";
import { issuePasswordResetToken } from "@/server/auth/service";

export const POST = withAuthErrors(async (request: Request) => {
  const protectedRequest = mutationProtectionResponse(request);
  if (protectedRequest) return protectedRequest;
  const limited = rateLimitResponse(request, "forgotPassword");
  if (limited) return limited;
  const parsed = await parseAuthBody(request, forgotPasswordSchema);
  if (!parsed.success)
    return authResponse(
      {
        message:
          "If an account exists, password reset instructions will be provided.",
      },
      202,
    );
  let developmentLink: string | undefined;
  if (developmentLinksEnabled()) {
    const reset = await issuePasswordResetToken(parsed.data.email);
    if (reset)
      developmentLink = (
        await deliverAuthEmail({
          kind: "password-reset",
          recipient: reset.email,
          url: authEmailUrl("password-reset", reset.token),
        })
      ).developmentLink;
  }
  return authResponse(
    {
      message:
        "If an account exists, password reset instructions will be provided.",
      ...(developmentLink ? { developmentLink } : {}),
    },
    202,
  );
});
