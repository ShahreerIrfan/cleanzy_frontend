"use client";

import Link from "next/link";
import { useState } from "react";
import { refreshBookingDetails } from "../../booking/actions";
import { BookingCard } from "../../booking/booking-list";
import type { Booking } from "../../booking/types";
import { BookingIcon, bookingReference } from "./booking-visuals";

export default function BookingDetail({ initial, canManage }: { initial: Booking; canManage: boolean }) {
  const [item, setItem] = useState(initial);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const result = await refreshBookingDetails(item.id);
      if (result.data) {
        setItem(result.data);
        setError("");
      } else setError(result.error);
    } catch {
      setError("The booking could not be refreshed.");
    } finally {
      setLoading(false);
    }
  }

  return <section className="bk-detail">
    <Link className="bk-back" href="/dashboard/bookings"><BookingIcon name="chevron-left" />All bookings</Link>
    <header className="bk-panel-heading">
      <h1>Booking {bookingReference(item.id)}</h1>
      <button className="bk-refresh" type="button" disabled={loading} onClick={() => void refresh()}>
        <BookingIcon name="refresh" />Refresh
      </button>
    </header>
    {error && <p role="alert" className="booking-error">{error}</p>}
    <BookingCard item={item} audience="admin" canManage={canManage} changed={refresh} />
  </section>;
}
