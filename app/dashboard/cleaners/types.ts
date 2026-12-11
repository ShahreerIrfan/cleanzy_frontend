export type CleanerStatus = "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "SUSPENDED";
export type CleanerApplication = {
  id: number; name: string; email: string; contact_phone: string; status: CleanerStatus;
  service_zones: string[]; years_experience: number; experience: string;
  submitted_at: string; reviewed_at: string | null; reviewed_by: string | null; review_note: string;
  profile_photo?: string; has_truck?: boolean; availability_confirmed?: boolean;
  checks?: { documents_submitted: boolean; background: string | null };
};
export type CleanerMetric = "pending" | "under_review" | "approved_week" | "rejected";
export type CleanerFilters = { status: CleanerStatus | ""; area: string; search: string; experience: string; metric: "" | "approved_week" };
export type ApplicationPage = {
  results: CleanerApplication[]; count: number; next: string | null; previous: string | null;
  metrics: Record<CleanerMetric, number>;
};
export const cleanerPageSize = 5;

export const applicationStatuses: [CleanerStatus, string][] = [
  ["PENDING", "Pending"], ["UNDER_REVIEW", "Under Review"], ["APPROVED", "Approved"], ["REJECTED", "Rejected"], ["SUSPENDED", "Suspended"],
];
