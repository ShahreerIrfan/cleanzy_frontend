export type CleanerStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
export type CleanerApplication = {
  id: number; name: string; email: string; contact_phone: string; status: CleanerStatus;
  service_zones: string[]; years_experience: number; experience: string;
  submitted_at: string; reviewed_at: string | null; reviewed_by: string | null; review_note: string;
};
export type ApplicationPage = { results: CleanerApplication[]; count: number; next: string | null; previous: string | null };

export const applicationStatuses: [CleanerStatus, string][] = [
  ["PENDING", "Pending"], ["APPROVED", "Approved"], ["REJECTED", "Rejected"], ["SUSPENDED", "Suspended"],
];
