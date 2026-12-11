import type { CSSProperties } from "react";

export const bookingListParams = { queue: "all", page_size: "4", compact: "true" } as const;
export const bookingReference = (id: string, reference?: string) => "#" + (reference?.replace(/^bk-/, "") ?? id.slice(0, 8)).toUpperCase();
export const bookingPath = (item: { id: string; reference?: string }) => `/dashboard/bookings/${item.reference ?? item.id}`;

export function BookingIcon({ name, colored = false }: { name: string; colored?: boolean }) {
  const source = `/asset/bookings/icons/${name}.svg`;
  return <span aria-hidden="true" className={`booking-design-icon${colored ? " is-colored" : ""}`}
    style={{ "--booking-icon": `url("${source}")` } as CSSProperties} />;
}
