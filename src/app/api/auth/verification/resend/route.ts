import { resendVerificationSchema } from "@/domain/auth/schemas";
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
import {
  issueVerificationToken,
  unverifiedUserByEmail,
} from "@/server/auth/service";

export const POST = withAuthErrors(async (request: Request) => {
  const protectedRequest = mutationProtectionResponse(request);
  if (protectedRequest) return protectedRequest;
  const limited = rateLimitResponse(request, "resendVerification");
  if (limited) return limited;
  const parsed = await parseAuthBody(request, resendVerificationSchema);
  if (!parsed.success)
    return authResponse(
      { message: "If verification can be sent, a link will be provided." },
      202,
    );
  let developmentLink: string | undefined;
  if (developmentLinksEnabled()) {
    const user = await unverifiedUserByEmail(parsed.data.email);
    if (user) {
      const token = await issueVerificationToken(user.id);
      developmentLink = (
        await deliverAuthEmail({
          kind: "verify",
          recipient: user.email,
          url: authEmailUrl("verify", token.token),
        })
      ).developmentLink;
    }
  }
  return authResponse(
    {
      message: "If verification can be sent, a link will be provided.",
      ...(developmentLink ? { developmentLink } : {}),
    },
    202,
  );
});
