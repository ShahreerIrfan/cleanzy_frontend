import Image from "next/image";
import DashboardIcon from "./dashboard-icon";
import { PanelHeading } from "./dashboard-panels";

const bookings = [
  { id: "CZ-12847", initials: "SJ", customer: "Sarah Johnson", service: "Home Cleaning", date: "Jan 2, 2025 · 10:00 AM", cleaner: "Maria P.", image: "maria", total: "149.00", status: "Completed", tone: "green" },
  { id: "CZ-12846", initials: "MK", customer: "Michael Khan", service: "Move-Out Cleaning", date: "Jan 2, 2025 · 2:00 PM", cleaner: "David R.", image: "david", total: "349.00", status: "In Progress", tone: "blue" },
  { id: "CZ-12845", initials: "EL", customer: "Emily Lee", service: "Deep Cleaning", date: "Jan 3, 2025 · 9:00 AM", cleaner: "Aisha K.", image: "aisha", total: "279.00", status: "Upcoming", tone: "pale" },
  { id: "CZ-12844", initials: "DT", customer: "Daniel Tran", service: "Condo Cleaning", date: "Jan 3, 2025 · 11:30 AM", cleaner: "James L.", image: "james", total: "159.00", status: "Upcoming", tone: "pale" },
  { id: "CZ-12843", initials: "RP", customer: "Rachel Park", service: "Home Cleaning", date: "Jan 2, 2025 · 8:30 AM", cleaner: "Sophie M.", image: "sophie", total: "149.00", status: "Completed", tone: "green" },
];

export default function RecentBookings() {
  return (
    <section className="dash-panel dash-recent">
      <PanelHeading icon="calendar" title="Recent Bookings" description="Latest cleaning bookings in Toronto">
        <span className="dash-panel-link">View All Bookings <DashboardIcon name="arrow" /></span>
      </PanelHeading>
      <div className="dash-table-scroll">
        <table aria-label="Recent bookings">
          <thead><tr>{["Booking #", "Customer", "Service", "Date & Time", "Cleaner", "Amount", "Status"].map(title => (
            <th key={title} scope="col">{title}</th>
          ))}</tr></thead>
          <tbody>{bookings.map((booking) => (
            <tr key={booking.id}>
              <th scope="row">{booking.id}</th>
              <td><span className="dash-table-person"><b>{booking.initials}</b>{booking.customer}</span></td>
              <td>{booking.service}</td>
              <td>{booking.date}</td>
              <td><span className="dash-table-person"><Image src={`/cleenzy/dashboard/${booking.image}.webp`}
                width={25} height={25} alt="" />{booking.cleaner}</span></td>
              <td>CAD ${booking.total}</td>
              <td><span className={`dash-booking-status dash-booking-${booking.tone}`}>{booking.status}</span></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}
