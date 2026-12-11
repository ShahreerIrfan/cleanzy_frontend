"use server";

import { headers } from "next/headers";
import { appOrigin } from "../../auth-session";
import { authenticatedAction } from "../../authenticated-action";
import { applicationStatuses, cleanerPageSize, type ApplicationPage, type CleanerApplication, type CleanerFilters } from "./types";

export async function loadCleanerApplications(filters: CleanerFilters, page: number) {
  if ((filters.status !== "" && !applicationStatuses.some(([value]) => value === filters.status)) || !Number.isSafeInteger(page) || page < 1) {
    return { error: "Invalid application filter." };
  }
  const query = new URLSearchParams({ ...filters, page: String(page), page_size: String(cleanerPageSize) });
  const error = "Cleaner applications could not be loaded.";
  return authenticatedAction(`/api/admin/cleaner-applications/?${query}`, {}, error, async response =>
    response.ok ? { data: await response.json() as ApplicationPage } : { error });
}

export async function exportCleanerApplications(filters: CleanerFilters) {
  const query = new URLSearchParams({ ...filters, export: "csv" });
  const error = "Cleaner applications could not be exported.";
  return authenticatedAction(`/api/admin/cleaner-applications/?${query}`, {}, error, async response =>
    response.ok ? { csv: await response.text() } : { error });
}

export async function reviewCleaner(
  id: number, decision: string, note: string, backgroundVerified: boolean,
) {
  if ((await headers()).get("origin") !== appOrigin) return { error: "Request origin is not allowed." };
  if (!Number.isSafeInteger(id) || id < 1 || !["start", "approve", "reject", "suspend"].includes(decision)
    || typeof note !== "string" || note.length > 500 || typeof backgroundVerified !== "boolean") {
    return { error: "Invalid review." };
  }
  const error = "This review could not be saved.";
  return authenticatedAction(`/api/admin/cleaner-applications/${id}/review/`, {
    body: { decision, note, background_verified: backgroundVerified },
  }, error, async response => {
    if (response.ok) return { data: await response.json() as CleanerApplication };
    if (response.status === 409) return { error: "This application has changed. Refresh the queue and try again." };
    if (response.status === 403) return { error: "Your role does not have permission to review applications." };
    if (response.status === 400) return { error: "Confirm the background check for approval, or enter a note for rejection or suspension." };
    return { error };
  });
}
