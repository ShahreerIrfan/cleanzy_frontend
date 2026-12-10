export const zones = [
  ["toronto", "Toronto"], ["peel", "Peel"], ["york", "York"], ["durham", "Durham"], ["halton", "Halton"],
] as const;
export type Line = { label: string; amount: string };
export type Quote = { subtotal: string; price_lines: Line[]; duration_minutes: number };
export type Booking = {
  id: string; package_name: string; scheduled_at: string; kind: "cleaning" | "moving";
  status: string; status_label: string; zone: string; crew_size: number; emergency: boolean;
  payout?: string | null; subtotal?: string; price_lines?: Line[]; address?: string; destination?: string;
  notes?: string; customer_name?: string; checklist?: { title: string; items: string[] }[];
  candidate_ids?: number[]; provider_name?: string | null; assigned_provider?: number | null; help_requested_at?: string;
};
export type Package = {
  id: number; name: string; kind: "cleaning" | "moving"; service_name: string; price: string; crew_size: number;
  included_km: string; extra_km_rate: string; add_ons: { id: number; name: string; price: string }[];
};
export type Variant = Omit<Package, "add_ons"> & {
  service: number; payout: string | null; duration_minutes: number; is_active: boolean;
};
export type Provider = {
  id: number; provider_id: number | null; name: string; status: string;
  zones: string[]; cleaning: boolean; truck: boolean; crew_size: number;
};
export const money = (value: string) => new Intl.NumberFormat("en-CA", {
  style: "currency", currency: "CAD", currencyDisplay: "code",
}).format(Number(value));
export const appointment = (value: string) => new Intl.DateTimeFormat("en-CA", {
  dateStyle: "medium", timeStyle: "short", timeZone: "America/Toronto",
}).format(new Date(value));
