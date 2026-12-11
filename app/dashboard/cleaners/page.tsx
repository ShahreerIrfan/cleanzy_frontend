import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardSession from "../components/dashboard-session";
import "../dashboard.css";
import "./cleaners.css";

export const metadata: Metadata = { title: "Cleaner applications | Cleenzy" };

export default function CleanersPage() {
  return <Suspense fallback={<p className="dash-session-state" role="status">Checking your session…</p>}>
    <DashboardSession section="cleaners" />
  </Suspense>;
}
