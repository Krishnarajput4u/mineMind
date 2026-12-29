import "server-only";
import type { z } from "zod";
import { consumeAuthRateLimit, type authRatePolicies } from "./rate-limit";

const NO_STORE = { "Cache-Control": "no-store" };
const MAX_AUTH_BODY_BYTES = 16 * 1024;

export function withAuthErrors(
  handler: (request: Request) => Promise<Response>,
) {
  return async (request: Request): Promise<Response> => {
    try {
      return await handler(request);
    } catch {
      return authResponse(
        { error: "The account request could not be completed." },
        500,
      );
    }
  };
}

export function authResponse(
  body: unknown,
  status = 200,
  headers: HeadersInit = {},
): Response {
  return Response.json(body, { status, headers: { ...NO_STORE, ...headers } });
}

export function requestHasValidOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const configured = process.env.APP_ORIGIN;
  if (configured) {
    try {
      const url = new URL(configured);
      if (process.env.NODE_ENV === "production" && url.protocol !== "https:")
        return false;
      return url.origin === origin;
    } catch {
      return false;
    }
  }
  return (
    process.env.NODE_ENV !== "production" &&
    new URL(request.url).origin === origin
  );
}

export function mutationProtectionResponse(request: Request): Response | null {
  if (!requestHasValidOrigin(request))
    return authResponse({ error: "Request origin is not allowed." }, 403);
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  )
    return authResponse({ error: "A JSON request is required." }, 415);
  return null;
}

export async function parseAuthBody<T>(request: Request, schema: z.ZodType<T>) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_AUTH_BODY_BYTES) return { success: false as const };
  try {
    const text = await request.text();
    if (Buffer.byteLength(text, "utf8") > MAX_AUTH_BODY_BYTES)
      return { success: false as const };
    return schema.safeParse(JSON.parse(text));
  } catch {
    return { success: false as const };
  }
}

export function rateLimitResponse(
  request: Request,
  operation: keyof typeof authRatePolicies,
): Response | null {
  const result = consumeAuthRateLimit(request, operation);
  if (result.allowed) return null;
  if (result.unavailable)
    return authResponse(
      {
        error:
          "Authentication is unavailable until a distributed rate-limit service is configured.",
      },
      503,
      { "Retry-After": String(result.retryAfter) },
    );
  return authResponse({ error: "Too many attempts. Try again later." }, 429, {
    "Retry-After": String(result.retryAfter),
  });
}

export function clientError(message: string, status = 400): Response {
  return authResponse({ error: message }, status);
}
