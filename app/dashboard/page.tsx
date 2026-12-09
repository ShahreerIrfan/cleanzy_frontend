import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardSession from "./components/dashboard-session";
import "./dashboard.css";

export const metadata: Metadata = { title: "Admin Dashboard | Cleenzy" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="dash-session-state" role="status">Checking your session…</p>}>
      <DashboardSession />
    </Suspense>
  );
}
