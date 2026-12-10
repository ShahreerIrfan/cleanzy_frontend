import { djangoRequest } from "../auth-session";
import BookingList from "./booking-list";
import DispatchSettings from "./dispatch-settings";
import type { Booking, Package, Provider, Variant } from "./types";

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
  const bookings = load<Booking[]>("/api/bookings/", access);
  if (audience === "admin") {
    const [initial, providers, variants, services] = await Promise.all([
      bookings, load<Provider[]>("/api/admin/providers/", access),
      load<Variant[]>("/api/admin/variants/", access),
      load<{ id: number; name: string; is_active: boolean }[]>("/api/admin/services/", access),
    ]);
    if (!initial || !providers || !variants || !services) return unavailable;
    return <>
      <DispatchSettings variants={variants} providers={providers} services={services} canEdit={role === "SUPER_ADMIN"} />
      <BookingList initial={initial} providers={providers} audience="admin"
        canManage={role === "SUPER_ADMIN" || role === "OPERATIONS"} />
    </>;
  }
  if (audience === "customer") {
    const [initial, packages] = await Promise.all([bookings, load<Package[]>("/api/booking-catalog/", access)]);
    if (!initial || !packages) return unavailable;
    return <BookingList initial={initial} packages={packages} audience={audience} />;
  }
  const [initial, availability] = await Promise.all([
    bookings, load<{ online: boolean; notifications: boolean }>("/api/provider/availability/", access),
  ]);
  if (!initial || !availability) return unavailable;
  return <BookingList initial={initial} availability={availability} audience={audience} />;
}
