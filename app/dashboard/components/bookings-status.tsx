import { PanelHeading } from "./dashboard-panels";

const categories = [
  { title: "Completed", color: "#25be36" },
  { title: "Upcoming", color: "#078af7" },
  { title: "In Progress", color: "#75caff" },
  { title: "Cancelled", color: "#c5c8cc" },
];

export default function BookingsStatus({ days }: { days: number }) {
  return (
    <section id="booking-status" className="dash-status">
      <PanelHeading title="Bookings Status" description={`Booking statuses over the last ${days} days`} />
      <div className="dash-status-content">
        <figure className="dash-donut" aria-label="Booking totals unavailable">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="83" fill="none" stroke="#e9edf1" strokeWidth="26" />
          </svg>
          <figcaption><strong>—</strong><span>Total<br />Bookings</span></figcaption>
        </figure>
        <ul className="dash-status-legend">
          {categories.map(({ title, color }) => (
            <li key={title}><i style={{ backgroundColor: color }} aria-hidden="true" /><strong>{title}</strong>
              <span aria-label="Percentage unavailable">—</span><span aria-label="Count unavailable">—</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
