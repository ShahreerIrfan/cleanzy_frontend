import { PanelHeading } from "./dashboard-panels";

const statuses = [
  { title: "Completed", percent: 68.3, amount: 852, color: "#14af38", offset: 0 },
  { title: "Upcoming", percent: 18.8, amount: 235, color: "#0084ff", offset: 68.3 },
  { title: "In Progress", percent: 7.3, amount: 91, color: "#84caff", offset: 87.1 },
  { title: "Cancelled", percent: 5.6, amount: 70, color: "#bfc2c8", offset: 94.4 },
];

export default function BookingsStatus() {
  return (
    <section className="dash-panel dash-status">
      <PanelHeading icon="calendar" title="Bookings Status" description="Current status of all bookings" />
      <div className="dash-status-content">
        <div className="dash-donut">
          <svg viewBox="0 0 220 220" aria-hidden="true">
            <defs>
              <linearGradient id="status-green" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop stopColor="#4bd236" /><stop offset="100%" stopColor="#00a02a" />
              </linearGradient>
            </defs>
            <g transform="rotate(-90 110 110)">
              {statuses.map(({ title, percent, offset, color }) => (
                <circle key={title} cx="110" cy="110" r="92" fill="none" strokeWidth="35" pathLength="100"
                  stroke={offset === 0 ? "url(#status-green)" : color}
                  strokeDasharray={`${percent - .55} ${100 - percent + .55}`}
                  strokeDashoffset={-offset - .27} />
              ))}
            </g>
          </svg>
          <div><strong>1,248</strong><span>Total<br />Bookings</span></div>
        </div>
        <ul className="dash-status-legend">
          {statuses.map(({ title, color, percent, amount }) => (
            <li key={title}>
              <i style={{ backgroundColor: color }} aria-hidden="true" />
              <strong>{title}</strong><span>{percent.toFixed(1)}%</span><span>({amount})</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
