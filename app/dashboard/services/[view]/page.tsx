import { Suspense } from "react";
import { notFound } from "next/navigation";
import DashboardSession from "../../components/dashboard-session";
import DashboardSkeleton from "../../components/dashboard-skeleton";
import "../../dashboard.css";
import "../services.css";

export default function ServiceSubpage({ params }: PageProps<"/dashboard/services/[view]">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <CatalogRoute params={params} />
    </Suspense>
  );
}

async function CatalogRoute({ params }: Pick<PageProps<"/dashboard/services/[view]">, "params">) {
  const { view } = await params;
  if (view !== "categories" && view !== "add-ons") notFound();
  return <DashboardSession section="services" catalogView={view} />;
}
