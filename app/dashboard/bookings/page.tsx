import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardSession from "../components/dashboard-session";
import DashboardSkeleton from "../components/dashboard-skeleton";
import "../dashboard.css";
import "../../booking/booking.css";
import "./bookings-design.css";

export const metadata: Metadata = { title: "Bookings | Cleenzy" };

export default function BookingsPage() {
  return (
    <Suspense fallback={<DashboardSkeleton bookings />}>
      <DashboardSession section="bookings" />
    </Suspense>
  );
}
