export const zones = [
  ["toronto", "Toronto"], ["peel", "Peel"], ["york", "York"], ["durham", "Durham"], ["halton", "Halton"],
] as const;
export type Line = { label: string; amount: string };
export type Quote = { subtotal: string; price_lines: Line[]; duration_minutes: number };
export type Booking = {
  id: string; reference?: string; package_name: string; scheduled_at: string; ends_at: string; kind: "cleaning" | "moving";
  status: string; status_label: string; zone: string; crew_size: number; emergency: boolean;
  payout?: string | null; subtotal?: string; price_lines?: Line[]; address?: string; destination?: string;
  notes?: string; customer_name?: string; checklist?: { title: string; items: string[] }[];
  customer_email?: string | null; customer_phone?: string | null;
  created_at?: string; provider_email?: string | null; provider_phone?: string | null; provider_photo?: string | null;
  candidate_ids?: number[]; provider_name?: string | null; assigned_provider?: number | null; help_requested_at?: string | null;
  offer_status?: string; service_id?: number;
  offers?: { provider_id: number; name: string; status: string; eligible: boolean; responded_at: string | null }[];
  manual_candidates?: { id: number; name: string }[];
  status_options?: { value: string; label: string }[];
  finance?: BookingFinance;
  variant_id?: number; add_on_ids?: number[]; destination_zone?: string; distance_km?: string | null;
};
export type BookingFinance = {
  tax: string | null; total: string | null; paid: string; refunded: string; paid_out: string;
  transactions: { kind: string; amount: string; reference: string; at: string }[];
};
export type BookingMessage = { id: number; booking: string; body: string; at: string; read_at: string | null; sender: string; recipient: string; can_reply: boolean };
export type QueueTab = "attention" | "all" | "today" | "in_progress";
export type BookingQueue = { items: Booking[]; page: number; pages: number; total: number; counts: Record<QueueTab, number> };
export type BookingHistory = {
  events: { id: number; type: string; status: string; actor: string | null; reason: string; at: string }[];
  assignments: { id: number; name: string; payout: string | null; at: string; ended_at: string | null; reason: string }[];
};
export type AvailabilitySchedule = { configured: boolean; windows: { starts_at: string; ends_at: string }[] };
export type Package = {
  id: number; name: string; kind: "cleaning" | "moving"; service_name: string; price: string; crew_size: number;
  included_km: string; extra_km_rate: string; add_ons: { id: number; name: string; price: string }[];
};
export type Variant = Omit<Package, "add_ons"> & {
  service: number; payout: string | null; duration_minutes: number; is_active: boolean;
};
export type Provider = {
  id: number; provider_id: number | null; name: string; status: string;
  zones: string[]; cleaning: boolean; truck: boolean; crew_size: number; services: number[];
};
export const money = (value: string) => new Intl.NumberFormat("en-CA", {
  style: "currency", currency: "CAD", currencyDisplay: "code",
}).format(Number(value));
export const appointment = (value: string) => new Intl.DateTimeFormat("en-CA", {
  dateStyle: "medium", timeStyle: "short", timeZone: "America/Toronto",
}).format(new Date(value));
