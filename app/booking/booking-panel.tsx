import { djangoRequest } from "../auth-session";
import AdminBookingQueue from "../dashboard/bookings/booking-queue";
import { bookingListParams } from "../dashboard/bookings/booking-visuals";
import BookingList from "./booking-list";
import DispatchSettings from "./dispatch-settings";
import type { AvailabilitySchedule, Booking, BookingQueue, Package, Provider, Variant } from "./types";

const unavailable = <p className="booking-error" role="alert">Booking information is unavailable. Reload to try again.</p>;

async function load<T>(path: string, access: string): Promise<T | null> {
  try {
    const response = await djangoRequest(path, { access });
    return response.ok ? await response.json() as T : null;
  } catch {
    return null;
  }
}

export default async function BookingPanel({ access, audience, role }: {
  access: string; audience: "customer" | "cleaner" | "admin"; role?: string;
}) {
  if (audience === "admin") {
    const [initial, providers, services] = await Promise.all([
      load<BookingQueue>(`/api/admin/bookings/?${new URLSearchParams(bookingListParams)}`, access),
      load<Provider[]>("/api/admin/providers/", access),
      load<{ id: number; name: string; is_active: boolean }[]>("/api/admin/services/", access),
    ]);
    if (!initial || !providers || !services) return unavailable;
    return <AdminBookingQueue initial={initial} providers={providers} services={services}
      canManage={role === "SUPER_ADMIN" || role === "OPERATIONS"} />;
  }
  const bookings = load<Booking[]>("/api/bookings/", access);
  if (audience === "customer") {
    const [initial, packages] = await Promise.all([bookings, load<Package[]>("/api/booking-catalog/", access)]);
    if (!initial || !packages) return unavailable;
    return <BookingList initial={initial} packages={packages} audience={audience} />;
  }
  const [initial, availability, schedule] = await Promise.all([
    bookings, load<{ online: boolean; notifications: boolean }>("/api/provider/availability/", access),
    load<AvailabilitySchedule>("/api/provider/availability/windows/", access),
  ]);
  if (!initial || !availability) return unavailable;
  return <BookingList initial={initial} availability={availability} schedule={schedule ?? undefined} audience={audience} />;
}

export async function BookingSettingsPanel({ access, canEdit }: { access: string; canEdit: boolean }) {
  const [providers, variants, services] = await Promise.all([
    load<Provider[]>("/api/admin/providers/", access),
    load<Variant[]>("/api/admin/variants/", access),
    load<{ id: number; name: string; is_active: boolean }[]>("/api/admin/services/", access),
  ]);
  if (!providers || !variants || !services) return unavailable;
  return <DispatchSettings variants={variants} providers={providers} services={services} canEdit={canEdit} />;
}
