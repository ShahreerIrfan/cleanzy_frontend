import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardSession from "./components/dashboard-session";
import DashboardSkeleton from "./components/dashboard-skeleton";
import "./dashboard.css";

export const metadata: Metadata = { title: "Admin Dashboard | Cleenzy" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardSession />
    </Suspense>
  );
}
