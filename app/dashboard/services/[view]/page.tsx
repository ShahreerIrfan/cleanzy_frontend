import { Suspense } from "react";
import { notFound } from "next/navigation";
import DashboardSession from "../../components/dashboard-session";
import "../../dashboard.css";
import "../services.css";

export default function ServiceSubpage({ params }: PageProps<"/dashboard/services/[view]">) {
  return (
    <Suspense fallback={<p className="dash-session-state" role="status">Loading catalog…</p>}>
      <CatalogRoute params={params} />
    </Suspense>
  );
}

async function CatalogRoute({ params }: Pick<PageProps<"/dashboard/services/[view]">, "params">) {
  const { view } = await params;
  if (view !== "categories" && view !== "add-ons") notFound();
  return <DashboardSession section="services" catalogView={view} />;
}
