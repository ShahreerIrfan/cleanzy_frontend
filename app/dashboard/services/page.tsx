import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardSession from "../components/dashboard-session";
import "../dashboard.css";
import "./services.css";

export const metadata: Metadata = { title: "Services & Pricing | Cleenzy" };

export default function ServicesPage() {
  return (
    <Suspense fallback={<p className="dash-session-state" role="status">Checking your session…</p>}>
      <DashboardSession section="services" />
    </Suspense>
  );
}
