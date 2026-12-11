import { djangoRequest } from "../../auth-session";
import CleanerQueue from "./cleaner-queue";
import { cleanerPageSize, type ApplicationPage } from "./types";

export default async function CleanerPanel({ access, canReview }: { access: string; canReview: boolean }) {
  let initial: ApplicationPage | undefined;
  try {
    const response = await djangoRequest(`/api/admin/cleaner-applications/?page_size=${cleanerPageSize}`, { access });
    if (response.ok) initial = await response.json() as ApplicationPage;
  } catch {
    // Show an availability message without exposing upstream details.
  }
  return initial ? <CleanerQueue initial={initial} canReview={canReview} />
    : <p role="alert">Cleaner applications are temporarily unavailable. Reload to try again.</p>;
}
