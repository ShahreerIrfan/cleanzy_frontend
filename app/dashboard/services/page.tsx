import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardSession from "../components/dashboard-session";
import DashboardSkeleton from "../components/dashboard-skeleton";
import "../dashboard.css";
import "./services.css";

export const metadata: Metadata = { title: "Services & Pricing | Cleenzy" };

export default function ServicesPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardSession section="services" />
    </Suspense>
  );
}
