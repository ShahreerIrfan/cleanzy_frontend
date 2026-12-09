import type { NextRequest } from "next/server";
import {
  appOrigin,
  authResponse,
  clearCookie,
  cookieNames,
  djangoRequest,
  workspaceForRole,
  readPackedCookie,
  setChallenge,
  setSession,
} from "@/app/auth-session";

const actions = new Set(["login", "verify", "refresh", "logout"]);
const maxBodySize = 10_239;

function invalidRequest() {
  return authResponse({ error: "Invalid request." }, 400);
}

function validOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  try {
    return Boolean(origin || referer)
      && (origin === null || origin === appOrigin)
      && (referer === null || new URL(referer).origin === appOrigin);
  } catch {
    return false;
  }
}

async function readBody(request: NextRequest) {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null && Number(declaredLength) > maxBodySize) {
    return authResponse({ error: "Request body is too large." }, 413);
  }

  const reader = request.body?.getReader();
  if (!reader) return invalidRequest();
  let size = 0;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let raw = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBodySize) {
        await reader.cancel();
        return authResponse({ error: "Request body is too large." }, 413);
      }
      raw += decoder.decode(value, { stream: true });
    }
    const body: unknown = JSON.parse(raw + decoder.decode());
    if (!body || typeof body !== "object" || Array.isArray(body)) return invalidRequest();
    return body as Record<string, unknown>;
  } catch {
    return invalidRequest();
  }
}

function upstreamError(response: Response, action: string) {
  if (response.status === 429) {
    const wait = response.headers.get("Retry-After");
    return authResponse(
      { error: "Too many attempts. Try again later." },
      429,
      wait ? { "Retry-After": wait } : undefined,
    );
  }
  if ([400, 401, 403].includes(response.status)) {
    const message = {
      login: "Invalid sign-in credentials.",
      verify: "Invalid or expired verification code.",
      refresh: "Your session has expired. Please sign in again.",
      logout: "Your session has expired. Please sign in again.",
    }[action];
    return authResponse({ error: message }, 401);
  }
  return authResponse({ error: "Authentication is temporarily unavailable." }, 503);
}

export async function GET(_request: NextRequest, context: RouteContext<"/api/auth/[action]">) {
  const { action } = await context.params;
  return actions.has(action)
    ? authResponse({ error: "Method not allowed." }, 405, { Allow: "POST, OPTIONS" })
    : authResponse({ error: "Resource not found." }, 404);
}

export const HEAD = GET;
export const PUT = GET;
export const PATCH = GET;
export const DELETE = GET;

export async function OPTIONS(_request: NextRequest, context: RouteContext<"/api/auth/[action]">) {
  const { action } = await context.params;
  if (!actions.has(action)) return authResponse({ error: "Resource not found." }, 404);
  return new Response(null, { status: 204, headers: { Allow: "POST, OPTIONS", "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest, context: RouteContext<"/api/auth/[action]">) {
  const { action } = await context.params;
  if (!actions.has(action)) return authResponse({ error: "Resource not found." }, 404);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return authResponse({ error: "Content-Type must be application/json." }, 415);
  }
  if (!validOrigin(request)) return authResponse({ error: "Access denied." }, 403);

  const body = await readBody(request);
  if (body instanceof Response) return body;

  let payload: Record<string, unknown>;
  let remember = false;
  if (action === "login") {
    const { email, phone_number: phone, password, remember: rememberDevice } = body;
    const hasEmail = typeof email === "string" && email.length <= 254;
    const hasPhone = typeof phone === "string" && /^\+?1?[2-9][0-9]{9}$/.test(phone);
    const hasPassword = typeof password === "string" && password.length > 0 && password.length <= 128;
    const sms = hasPhone && !Object.hasOwn(body, "password");
    if (hasEmail === hasPhone || typeof rememberDevice !== "boolean"
      || (!hasPassword && !sms) || Object.keys(body).length !== (sms ? 2 : 3)
      || Object.keys(body).some(key => !["email", "phone_number", "password", "remember"].includes(key))) {
      return invalidRequest();
    }
    payload = hasEmail ? { email, password } : sms ? { phone_number: phone } : { phone_number: phone, password };
    remember = rememberDevice;
  } else if (action === "verify") {
    if (Object.keys(body).length !== 1 || typeof body.code !== "string" || !/^[0-9]{6}$/.test(body.code)) {
      return invalidRequest();
    }
    const challenge = readPackedCookie(request.cookies.get(cookieNames.challenge)?.value);
    if (!challenge) return authResponse({ error: "Verification expired. Please sign in again." }, 401);
    payload = { challenge_id: challenge.value, code: body.code };
    remember = challenge.remember;
  } else {
    if (Object.keys(body).length !== 0) return invalidRequest();
    const refresh = readPackedCookie(request.cookies.get(cookieNames.refresh)?.value);
    if (!refresh && action === "refresh") {
      return authResponse({ error: "Your session has expired. Please sign in again." }, 401);
    }
    payload = refresh ? { refresh: refresh.value } : {};
    remember = refresh?.remember ?? false;
  }

  try {
    if (action === "logout") {
      if (payload.refresh) {
        const upstream = await djangoRequest("/api/logout/", { body: payload });
        if (!upstream.ok && upstream.status !== 401) return upstreamError(upstream, action);
      }
      const response = authResponse({ signedOut: true });
      for (const name of Object.values(cookieNames)) clearCookie(response, name);
      return response;
    }

    const upstream = await djangoRequest("/api/" + action + "/", { body: payload });
    if (!upstream.ok) {
      if (action === "login" && upstream.status === 403) {
        const result = await upstream.json();
        if (result.error === "Cleaner account approval is required.") {
          return authResponse({ error: result.error }, 403);
        }
      }
      return upstreamError(upstream, action);
    }
    const result = await upstream.json();

    if (action === "login" && upstream.status === 202) {
      if (!["totp", "sms_otp"].includes(result.method) || typeof result.challenge_id !== "string") {
        return authResponse({ error: "Sign-in could not be completed." }, 503);
      }
      const response = authResponse({ method: result.method }, 202);
      setChallenge(response, result.challenge_id, remember);
      return response;
    }

    const destination = workspaceForRole(result.user?.role);
    if (!destination || typeof result.access !== "string" || typeof result.refresh !== "string") {
      return authResponse({ error: "Access denied." }, 403);
    }
    const response = authResponse({ destination });
    setSession(response, result.access, result.refresh, remember);
    clearCookie(response, cookieNames.challenge);
    return response;
  } catch {
    return authResponse({ error: "Authentication is temporarily unavailable." }, 503);
  }
}
