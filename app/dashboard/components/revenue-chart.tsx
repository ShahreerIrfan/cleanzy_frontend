import { PanelHeading } from "./dashboard-panels";

const dates = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", timeZone: "America/Toronto" });

export default function RevenueChart({ days, date }: { days: number; date: string }) {
  const end = new Date(date);
  const ticks = Array.from({ length: 5 }, (_, index) =>
    dates.format(new Date(end.getTime() - Math.round((4 - index) * (days - 1) / 4) * 86_400_000)));

  return (
    <section id="revenue" className="dash-revenue">
      <PanelHeading title="Revenue Overview" description="Total revenue from cleaning bookings">
        <span className="dash-period">Last {days} Days</span>
      </PanelHeading>
      <figure className="dash-revenue-figure" aria-label={`Revenue, last ${days} days`}>
        <div className="dash-chart-grid" aria-hidden="true">
          {Array.from({ length: 5 }, (_, index) => <i key={index} />)}
        </div>
        <figcaption className="dash-empty-caption" aria-live="polite">Revenue data is unavailable for this period.</figcaption>
        <div className="dash-chart-dates" aria-hidden="true">{ticks.map((tick, index) => <span key={index}>{tick}</span>)}</div>
      </figure>
    </section>
  );
}
