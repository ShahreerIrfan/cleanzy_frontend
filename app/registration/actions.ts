"use server";

import { headers } from "next/headers";
import { appOrigin, djangoRequest } from "../auth-session";

export async function submitRegistration(kind: "customer" | "cleaner", body: Record<string, unknown>) {
  if ((await headers()).get("origin") !== appOrigin) return { error: "Request origin is not allowed." };
  if (kind !== "customer" && kind !== "cleaner") return { error: "Invalid registration type." };
  if (Buffer.byteLength(JSON.stringify(body)) > 10_239) return { error: "The form is too large." };
  try {
    const response = await djangoRequest(kind === "customer" ? "/api/register/" : "/api/register/cleaner/", { body });
    if (response.status === 201) return { created: true };
    if (response.status === 202) {
      const data = await response.json();
      if (typeof data.challenge_id === "string") return { challenge: data.challenge_id };
    }
    if (response.status === 409) return { error: "An account already uses this email or phone. Sign in or use different details." };
    if (response.status === 401) return { error: "The code is incorrect or expired. Try again or request a new code." };
    if (response.status === 429) return { error: "Too many attempts. Wait before trying again." };
    if (response.status === 400) {
      const data = await response.json().catch(() => null);
      const firstError = data && typeof data === "object"
        ? Object.values(data).flat().find((v): v is string => typeof v === "string")
        : undefined;
      return { error: firstError ?? "Please check your details (valid phone number, unused email) and try again." };
    }
  } catch {
    // The registration UI keeps the entered values available for retry.
  }
  return { error: "Registration is temporarily unavailable. Try again shortly." };
}
