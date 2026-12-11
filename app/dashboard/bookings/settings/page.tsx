import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardSession from "../../components/dashboard-session";
import DashboardSkeleton from "../../components/dashboard-skeleton";
import "../../dashboard.css";
import "../../../booking/booking.css";
import "../bookings-design.css";

export const metadata: Metadata = { title: "Booking settings | Cleenzy" };

export default function BookingSettingsPage() {
  return <Suspense fallback={<DashboardSkeleton />}>
    <DashboardSession section="bookings" bookingSettings />
  </Suspense>;
}
