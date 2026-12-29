import "server-only";
export type AuthEmail = {
  kind: "verify" | "password-reset";
  recipient: string;
  url: string;
};
export type AuthEmailResult = { developmentLink?: string };
export interface AuthEmailProvider {
  send(message: AuthEmail): Promise<void>;
}

export class EmailDeliveryUnavailableError extends Error {
  constructor() {
    super("Transactional email delivery is not configured.");
    this.name = "EmailDeliveryUnavailableError";
  }
}

export function developmentLinksEnabled(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.DEV_AUTH_LINKS === "true"
  );
}

export function assertAuthEmailAvailable(provider?: AuthEmailProvider): void {
  if (!provider && !developmentLinksEnabled())
    throw new EmailDeliveryUnavailableError();
}

export async function deliverAuthEmail(
  message: AuthEmail,
  provider?: AuthEmailProvider,
): Promise<AuthEmailResult> {
  if (developmentLinksEnabled()) return { developmentLink: message.url };
  if (!provider) throw new EmailDeliveryUnavailableError();
  await provider.send(message);
  return {};
}

export function authEmailUrl(kind: AuthEmail["kind"], token: string): string {
  const appOrigin =
    process.env.APP_ORIGIN ??
    (process.env.NODE_ENV === "development"
      ? "http://localhost:3000"
      : undefined);
  if (
    !appOrigin ||
    (process.env.NODE_ENV === "production" &&
      new URL(appOrigin).protocol !== "https:")
  )
    throw new Error("A secure application origin is required.");
  const path = kind === "verify" ? "/verify-email" : "/reset-password";
  const url = new URL(path, appOrigin);
  url.searchParams.set("token", token);
  return url.toString();
}
