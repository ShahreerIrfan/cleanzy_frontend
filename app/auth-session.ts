import { NextResponse } from "next/server";

const configuredOrigin = process.env.APP_ORIGIN ?? "http://localhost:3000";
const originUrl = new URL(configuredOrigin);
export const appOrigin = originUrl.origin;

const secure = originUrl.protocol === "https:";
const allowedHttp = originUrl.protocol === "http:";
if (configuredOrigin !== appOrigin || (!secure && !allowedHttp)) {
  throw new Error("APP_ORIGIN must be a canonical HTTP or HTTPS origin.");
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
const pendingRenewals = new Map<string, Promise<Response>>();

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
  options: { body?: Record<string, unknown>; form?: FormData; access?: string; method?: "POST" | "PATCH"; revalidate?: number } = {},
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
    ...(options.revalidate !== undefined
      ? { next: { revalidate: options.revalidate } }
      : { cache: "no-store" as const }),
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
}

export async function renewDjangoSession(refresh: string) {
  let pending = pendingRenewals.get(refresh);
  if (!pending) {
    pending = djangoRequest("/api/refresh/", { body: { refresh } });
    pendingRenewals.set(refresh, pending);
  }
  try {
    return (await pending).clone();
  } finally {
    if (pendingRenewals.get(refresh) === pending) pendingRenewals.delete(refresh);
  }
}

export function authResponse(body: object, status = 200, headers?: HeadersInit) {
  const resultHeaders = new Headers(headers);
  resultHeaders.set("Cache-Control", noStore);
  return NextResponse.json(body, { status, headers: resultHeaders });
}

export function setChallenge(response: NextResponse, challengeId: string) {
  response.cookies.set(cookieNames.challenge, `1:${challengeId}`, { ...cookieOptions, maxAge: 300 });
}

export function setSession(response: NextResponse, access: string, refresh: string) {
  response.cookies.set(cookieNames.access, access, {
    ...cookieOptions,
    maxAge: 15 * 60,
  });
  response.cookies.set(cookieNames.refresh, `1:${refresh}`, {
    ...cookieOptions,
    maxAge: 365 * 24 * 60 * 60,
  });
}

export function clearCookie(response: NextResponse, name: string) {
  response.cookies.set(name, "", { ...cookieOptions, maxAge: 0 });
}

export function readPackedCookie(value: string | undefined) {
  if (!value || !/^[01]:./.test(value)) return null;
  return { value: value.slice(2) };
}
