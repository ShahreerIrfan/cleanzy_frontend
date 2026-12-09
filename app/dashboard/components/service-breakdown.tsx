import DashboardIcon from "./dashboard-icon";
import { PanelHeading } from "./dashboard-panels";

const services = [
  { title: "Home Cleaning", percent: "42.8", count: 534, color: "#00992c" },
  { title: "Condo Cleaning", percent: "21.9", count: 273, color: "#007bfa" },
  { title: "Deep Cleaning", percent: "14.6", count: 182, color: "#79c9fa" },
  { title: "Move-Out Cleaning", percent: "12.0", count: 150, color: "#a3e57e" },
  { title: "Office Cleaning", percent: "8.7", count: 109, color: "#96d5fa" },
];

export default function ServiceBreakdown() {
  return (
    <section className="dash-panel dash-services">
      <PanelHeading icon="layers" title="Service Breakdown" description="Bookings by service type (last 30 days)" />
      <ul>{services.map(({ title, percent, count, color }) => (
        <li key={title}>
          <div><strong>{title}</strong><span>{percent}% &nbsp; ({count})</span></div>
          <div className="dash-service-track" aria-hidden="true"><i style={{ width: percent + "%", backgroundColor: color }} /></div>
        </li>
      ))}</ul>
      <div className="dash-service-total">
        <DashboardIcon name="sparkle" />
        <span><b>Total Revenue</b> (Last 30 Days)</span><strong>CAD $56,320</strong>
      </div>
    </section>
  );
}
