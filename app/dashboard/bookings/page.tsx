import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardSession from "../components/dashboard-session";
import "../dashboard.css";
import "../../booking/booking.css";
import "./bookings-design.css";

export const metadata: Metadata = { title: "Bookings | Cleenzy" };

export default function BookingsPage() {
  return (
    <Suspense fallback={<p className="dash-session-state" role="status">Checking your session…</p>}>
      <DashboardSession section="bookings" />
    </Suspense>
  );
}
