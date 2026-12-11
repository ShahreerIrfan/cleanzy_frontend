import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardSession from "../../../components/dashboard-session";
import DashboardSkeleton from "../../../components/dashboard-skeleton";
import "../../services.css";

export const metadata: Metadata = { title: "Edit service | Cleenzy" };

async function EditService({ params }: Pick<PageProps<"/dashboard/services/[view]/edit">, "params">) {
  const { view: slug } = await params;
  return <DashboardSession section="services" serviceSlug={slug} />;
}

export default function EditServicePage({ params }: PageProps<"/dashboard/services/[view]/edit">) {
  return <Suspense fallback={<DashboardSkeleton />}><EditService params={params} /></Suspense>;
}
