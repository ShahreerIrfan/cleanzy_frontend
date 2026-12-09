import type { ReactNode } from "react";
import DashboardIcon, { type IconName } from "./dashboard-icon";

export function PanelHeading({ icon, title, description, children }: {
  icon: IconName;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="dash-panel-heading">
      <DashboardIcon name={icon} />
      <div><h2>{title}</h2><p>{description}</p></div>
      {children}
    </header>
  );
}

const metrics: { title: string; value: string; change: string; icon: IconName; color: "blue" | "green" }[] = [
  { title: "Total Bookings", value: "1,248", change: "12.8%", icon: "booking", color: "blue" },
  { title: "Total Customers", value: "892", change: "9.4%", icon: "users", color: "green" },
  { title: "Active Cleaners", value: "46", change: "6.9%", icon: "cleaner", color: "blue" },
  { title: "Revenue", value: "CAD $56,320", change: "18.7%", icon: "coins", color: "green" },
];

export function Metrics() {
  return (
    <section className="dash-metrics" aria-label="Key metrics">
      {metrics.map(({ title, value, change, icon, color }) => (
        <article className={"dash-metric dash-metric-" + color} key={title}>
          <div className="dash-metric-icon"><DashboardIcon name={icon} /></div>
          <div>
            <h2>{title}</h2>
            <strong>{value}</strong>
            <p><span>↑ +{change}</span> vs. last 30 days</p>
          </div>
        </article>
      ))}
    </section>
  );
}
