import { PanelHeading } from "./dashboard-panels";

const categories = [
  { key: "complete", title: "Completed", color: "#25be36" },
  { key: "upcoming", title: "Upcoming", color: "#078af7" },
  { key: "in_progress", title: "In Progress", color: "#75caff" },
  { key: "cancelled", title: "Cancelled", color: "#c5c8cc" },
] as const;

export type StatusCounts = Record<(typeof categories)[number]["key"], number>;

export default function BookingsStatus({ days, counts }: { days: number; counts?: StatusCounts }) {
  const total = counts ? Object.values(counts).reduce((sum, value) => sum + value, 0) : 0;
  const segments = categories.map(({ key, title, color }, index) => {
    const count = counts?.[key];
    const before = categories.slice(0, index).reduce((sum, category) => sum + (counts?.[category.key] ?? 0), 0);
    return { key, title, count, color, percent: total ? (count ?? 0) * 100 / total : 0, position: total ? before * 100 / total : 0 };
  });
  return (
    <section id="booking-status" className="dash-status">
      <PanelHeading title="Bookings Status" description={`Bookings created in the last ${days} days`} />
      <div className="dash-status-content">
        <figure className="dash-donut" aria-label={counts ? `${total} bookings in the period` : "Booking totals unavailable"}>
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="83" fill="none" stroke="#e9edf1" strokeWidth="26" />
            {segments.filter(segment => segment.percent > 0).map(segment => (
              <circle key={segment.key} cx="100" cy="100" r="83" fill="none" stroke={segment.color} strokeWidth="26"
                pathLength="100" transform="rotate(-90 100 100)"
                strokeDasharray={`${segment.percent} ${100 - segment.percent}`} strokeDashoffset={-segment.position} />
            ))}
          </svg>
          <figcaption><strong>{counts ? total : "—"}</strong><span>Total<br />Bookings</span></figcaption>
        </figure>
        <ul className="dash-status-legend">
          {segments.map(({ key, title, color, count, percent }) => (
            <li key={key}><i style={{ backgroundColor: color }} aria-hidden="true" /><strong>{title}</strong>
              <span>{counts ? `${percent.toFixed(1)}%` : "—"}</span><span>{count ?? "—"}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
