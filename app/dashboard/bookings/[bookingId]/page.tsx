import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardSession from "../../components/dashboard-session";
import DashboardSkeleton from "../../components/dashboard-skeleton";
import "../../dashboard.css";
import "../../../booking/booking.css";
import "../bookings-design.css";
import "../booking-detail.css";

export const metadata: Metadata = { title: "Booking details | Cleenzy" };

async function BookingContent({ params }: Pick<PageProps<"/dashboard/bookings/[bookingId]">, "params">) {
  const { bookingId } = await params;
  return <DashboardSession section="bookings" bookingId={bookingId} />;
}

export default function BookingPage({ params }: PageProps<"/dashboard/bookings/[bookingId]">) {
  return <Suspense fallback={<DashboardSkeleton />}>
    <BookingContent params={params} />
  </Suspense>;
}
