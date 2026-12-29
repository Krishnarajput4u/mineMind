import { signUpSchema } from "@/domain/auth/schemas";
import {
  assertAuthEmailAvailable,
  authEmailUrl,
  deliverAuthEmail,
} from "@/server/auth/email";
import {
  withAuthErrors,
  authResponse,
  mutationProtectionResponse,
  parseAuthBody,
  rateLimitResponse,
} from "@/server/auth/http";
import { registerAccount } from "@/server/auth/service";

function isDuplicateEmail(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (("code" in error && error.code === "23505") ||
      ("cause" in error &&
        typeof error.cause === "object" &&
        error.cause !== null &&
        "code" in error.cause &&
        error.cause.code === "23505"))
  );
}

export const POST = withAuthErrors(async (request: Request) => {
  const protectedRequest = mutationProtectionResponse(request);
  if (protectedRequest) return protectedRequest;
  const limited = rateLimitResponse(request, "register");
  if (limited) return limited;
  const parsed = await parseAuthBody(request, signUpSchema);
  if (!parsed.success)
    return authResponse(
      {
        error:
          "Enter a display name, valid email, and password of at least 12 characters.",
      },
      400,
    );
  try {
    assertAuthEmailAvailable();
    const account = await registerAccount(parsed.data);
    const delivery = await deliverAuthEmail({
      kind: "verify",
      recipient: account.email,
      url: authEmailUrl("verify", account.token),
    });
    return authResponse(
      {
        message: "Account created. Verify your email before signing in.",
        ...(delivery.developmentLink
          ? { developmentLink: delivery.developmentLink }
          : {}),
      },
      201,
    );
  } catch (error) {
    if (isDuplicateEmail(error))
      return authResponse(
        {
          message:
            "If the account can be created, verification instructions will be provided.",
        },
        202,
      );
    if (
      error instanceof Error &&
      error.name === "EmailDeliveryUnavailableError"
    )
      return authResponse(
        {
          error:
            "Account registration is unavailable because email delivery is not configured.",
        },
        503,
      );
    throw error;
  }
});
