import Link from "next/link";
import DashboardIcon from "./dashboard-icon";
import { PanelHeading } from "./dashboard-panels";
import { appointment, money, type Booking } from "../../booking/types";

const columns = ["Booking #", "Customer", "Service", "Date & Time", "Provider", "Subtotal", "Status"];
export type RecentBooking = Pick<Booking, "id" | "package_name" | "scheduled_at" | "status_label"> & {
  subtotal: string; customer_name: string; provider_name: string;
};

export default function RecentBookings({ bookings }: { bookings?: RecentBooking[] }) {
  return (
    <section className="dash-recent">
      <PanelHeading title="Recent Bookings" description="Latest cleaning and moving bookings">
        <Link className="dash-link" href="/dashboard/bookings">View All Bookings<DashboardIcon name="arrow-right" /></Link>
      </PanelHeading>
      <div className="dash-table-scroll" tabIndex={0} role="region" aria-label="Bookings table">
        <table aria-label="Recent bookings">
          <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{bookings?.length ? bookings.map(item => (
            <tr key={item.id}>
              <th scope="row">{item.id.slice(0, 8).toUpperCase()}</th><td>{item.customer_name}</td>
              <td>{item.package_name}</td><td>{appointment(item.scheduled_at)}</td><td>{item.provider_name}</td>
              <td>{money(item.subtotal)}</td><td>{item.status_label}</td>
            </tr>
          )) : <tr><td colSpan={columns.length}>{bookings ? "No bookings yet." : "Booking data unavailable."}</td></tr>}</tbody>
        </table>
      </div>
    </section>
  );
}
