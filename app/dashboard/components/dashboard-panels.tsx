import type { ReactNode } from "react";
import DashboardIcon, { type IconName } from "./dashboard-icon";
import type { OverviewCounts } from "./dashboard-overview";

export function PanelHeading({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <header className="dash-panel-heading">
      <div><h2>{title}</h2><p>{description}</p></div>{children}
    </header>
  );
}

export default function Metrics({ counts }: { counts: OverviewCounts | null }) {
  const metrics: { title: string; value?: number; icon: IconName; context: string }[] = [
    { title: "Total Bookings", icon: "calendar-check", value: counts?.total_bookings, context: "Cleaning and moving requests" },
    { title: "Total Customers", icon: "users", value: counts?.customers, context: "Registered customers" },
    { title: "Active Cleaners", icon: "user", value: counts?.active_cleaners, context: "Approved and online" },
    { title: "Revenue", icon: "coins", context: "Payment data unavailable" },
  ];
  return (
    <section id="key-metrics" className="dash-metrics" aria-label="Key metrics">
      {!counts && <p className="dash-metrics-error" role="alert">Live account metrics could not be loaded.</p>}
      {metrics.map(({ title, value, icon, context }) => (
        <article className="dash-metric" key={title}>
          <span className="dash-metric-icon"><DashboardIcon name={icon} /></span>
          <div><h2>{title}</h2><strong>{value?.toLocaleString("en-CA") ?? "—"}</strong><p>{context}</p></div>
        </article>
      ))}
    </section>
  );
}
