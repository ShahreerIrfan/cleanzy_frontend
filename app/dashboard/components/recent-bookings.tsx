import Link from "next/link";
import DashboardIcon from "./dashboard-icon";
import { PanelHeading } from "./dashboard-panels";

const columns = ["Booking #", "Customer", "Service", "Date & Time", "Cleaner", "Amount", "Status"];

export default function RecentBookings({ all = false }: { all?: boolean }) {
  return (
    <section className="dash-recent">
      {!all && (
        <PanelHeading title="Recent Bookings" description="Latest cleaning bookings in Toronto">
          <Link className="dash-link" href="/dashboard/bookings">View All Bookings<DashboardIcon name="arrow-right" /></Link>
        </PanelHeading>
      )}
      <div className="dash-table-scroll" tabIndex={0} role="region" aria-label="Bookings table">
        <table aria-label={all ? "All bookings" : "Recent bookings"}>
          <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody><tr><td colSpan={columns.length}>Booking records are not available yet.</td></tr></tbody>
        </table>
      </div>
    </section>
  );
}
