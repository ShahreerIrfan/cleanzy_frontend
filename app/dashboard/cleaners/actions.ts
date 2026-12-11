"use server";

import { cookies, headers } from "next/headers";
import { appOrigin, cookieNames, djangoRequest } from "../../auth-session";
import { applicationStatuses, type ApplicationPage, type CleanerApplication, type CleanerStatus } from "./types";

export async function loadCleanerApplications(status: CleanerStatus | "", page: number) {
  if ((status !== "" && !applicationStatuses.some(([value]) => value === status)) || !Number.isSafeInteger(page) || page < 1) {
    return { error: "Invalid application filter." };
  }
  const access = (await cookies()).get(cookieNames.access)?.value;
  if (!access) return { error: "Your session expired. Reload the dashboard." };
  try {
    const query = new URLSearchParams({ status, page: String(page) });
    const response = await djangoRequest(`/api/admin/cleaner-applications/?${query}`, { access });
    if (response.ok) return { data: await response.json() as ApplicationPage };
  } catch {
    // Show a retryable error in the applications queue.
  }
  return { error: "Cleaner applications could not be loaded." };
}

export async function reviewCleaner(
  id: number, decision: string, note: string, backgroundVerified: boolean,
) {
  if ((await headers()).get("origin") !== appOrigin) return { error: "Request origin is not allowed." };
  if (!Number.isSafeInteger(id) || id < 1 || !["approve", "reject", "suspend"].includes(decision)
    || typeof note !== "string" || note.length > 500 || typeof backgroundVerified !== "boolean") {
    return { error: "Invalid review." };
  }
  const access = (await cookies()).get(cookieNames.access)?.value;
  if (!access) return { error: "Your session expired. Reload the dashboard." };
  try {
    const response = await djangoRequest(`/api/admin/cleaner-applications/${id}/review/`, {
      access, body: { decision, note, background_verified: backgroundVerified },
    });
    if (response.ok) return { data: await response.json() as CleanerApplication };
    if (response.status === 409) return { error: "This application has changed. Refresh the queue and try again." };
    if (response.status === 403) return { error: "Your role does not have permission to review applications." };
    if (response.status === 400) return { error: "Confirm the background check for approval, or enter a note for rejection or suspension." };
  } catch {
    // The review form remains open so the administrator can retry.
  }
  return { error: "This review could not be saved." };
}
