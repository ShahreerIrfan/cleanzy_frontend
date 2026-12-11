import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardSession from "../components/dashboard-session";
import DashboardSkeleton from "../components/dashboard-skeleton";
import "../dashboard.css";
import "./cleaners.css";

export const metadata: Metadata = { title: "Cleaner applications | Cleenzy" };

export default function CleanersPage() {
  return <Suspense fallback={<DashboardSkeleton />}>
    <DashboardSession section="cleaners" />
  </Suspense>;
}
