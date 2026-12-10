import { NextResponse } from "next/server";

const configuredOrigin = process.env.APP_ORIGIN ?? "http://localhost:3000";
const originUrl = new URL(configuredOrigin);
export const appOrigin = originUrl.origin;

const secure = originUrl.protocol === "https:";
const loopback = originUrl.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(originUrl.hostname);
if (configuredOrigin !== appOrigin || (!secure && !loopback)) {
  throw new Error("APP_ORIGIN must be a canonical HTTPS origin or a loopback development origin.");
}

const prefix = secure ? "__Host-" : "";
export const cookieNames = {
  access: prefix + "cleenzy-admin-access",
  refresh: prefix + "cleenzy-admin-refresh",
  challenge: prefix + "cleenzy-admin-challenge",
};

const cookieOptions = { httpOnly: true, sameSite: "strict", secure, path: "/" } as const;
const apiBase = process.env.DJANGO_API_URL ?? "http://127.0.0.1:8000";
const noStore = "no-store, no-cache, must-revalidate";

export const roles = {
  SUPER_ADMIN: "Super Admin",
  OPERATIONS: "Operations",
  SUPPORT: "Support",
} as const;

export function isPortalRole(role: unknown): role is keyof typeof roles {
  return typeof role === "string" && Object.hasOwn(roles, role);
}

export function workspaceForRole(role: unknown) {
  if (isPortalRole(role)) return "/dashboard";
  if (role === "CUSTOMER") return "/workspace/customer";
  if (role === "CLEANER") return "/workspace/cleaner";
  return null;
}

export async function djangoRequest(
  path: string,
  options: { body?: Record<string, unknown>; form?: FormData; access?: string; method?: "POST" | "PATCH" } = {},
) {
  const headers = new Headers({ Accept: "application/json" });
  if (options.body) {
    headers.set("Content-Type", "application/json");
    headers.set("Origin", appOrigin);
  }
  if (options.form) headers.set("Origin", appOrigin);
  if (options.access) headers.set("Authorization", "Bearer " + options.access);

  return fetch(new URL(path, apiBase), {
    method: options.method ?? ((options.body || options.form) ? "POST" : "GET"),
    headers,
    body: options.form ?? (options.body ? JSON.stringify(options.body) : undefined),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
}

export function authResponse(body: object, status = 200, headers?: HeadersInit) {
  const resultHeaders = new Headers(headers);
  resultHeaders.set("Cache-Control", noStore);
  return NextResponse.json(body, { status, headers: resultHeaders });
}

export function setChallenge(response: NextResponse, challengeId: string, remember: boolean) {
  response.cookies.set(cookieNames.challenge, pack(challengeId, remember), { ...cookieOptions, maxAge: 300 });
}

export function setSession(response: NextResponse, access: string, refresh: string, remember: boolean) {
  response.cookies.set(cookieNames.access, access, {
    ...cookieOptions,
    maxAge: remember ? 15 * 60 : undefined,
  });
  response.cookies.set(cookieNames.refresh, pack(refresh, remember), {
    ...cookieOptions,
    maxAge: remember ? 7 * 24 * 60 * 60 : undefined,
  });
}

export function clearCookie(response: NextResponse, name: string) {
  response.cookies.set(name, "", { ...cookieOptions, maxAge: 0 });
}

function pack(value: string, remember: boolean) {
  return (remember ? "1:" : "0:") + value;
}

export function readPackedCookie(value: string | undefined) {
  if (!value || !/^[01]:./.test(value)) return null;
  return { value: value.slice(2), remember: value.startsWith("1:") };
}
