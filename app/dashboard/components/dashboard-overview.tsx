import { useState } from "react";
import DashboardIcon from "./dashboard-icon";
import Metrics from "./dashboard-panels";
import RevenueChart from "./revenue-chart";
import BookingsStatus from "./bookings-status";
import RecentBookings from "./recent-bookings";
import TopCleaners from "./top-cleaners";

export type OverviewCounts = { customers: number; active_cleaners: number };

export default function DashboardOverview({ counts, displayName, date }: {
  counts: OverviewCounts | null; displayName: string; date: string;
}) {
  const [days, setDays] = useState(30);
  const hour = Number(new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto", hour: "numeric", hourCycle: "h23",
  }).format(new Date(date)));
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <>
      <header className="dash-intro">
        <div>
          <p className="dash-greeting">{greeting}, {displayName} <span aria-hidden="true">👋</span></p>
          <h1>Admin Dashboard</h1>
          <p>Overview of bookings, customers, cleaners and revenue for Cleenzy in Toronto.</p>
        </div>
        <label className="dash-control dash-range">
          <DashboardIcon name="calendar" />
          <span className="sr-only">Analytics date range</span>
          <select value={days} onChange={event => setDays(Number(event.target.value))}>
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>
          <DashboardIcon name="chevron-down" />
        </label>
      </header>
      <Metrics counts={counts} />
      <div className="dash-analytics">
        <RevenueChart days={days} date={date} />
        <BookingsStatus days={days} />
      </div>
      <div className="dash-bottom"><RecentBookings /><TopCleaners days={days} /></div>
    </>
  );
}
