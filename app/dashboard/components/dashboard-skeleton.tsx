import "./dashboard-skeleton.css";
import { DashboardMenuButton } from "./dashboard-layout";

export default function DashboardSkeleton({ bookings = false }: { bookings?: boolean }) {
  return <div className="dash-skeleton">
    <header className="dash-topbar dash-skeleton-bar">
      <DashboardMenuButton />
      <div className="dash-skeleton-toolbar" aria-hidden="true">
        <div className="dash-skeleton-block dash-skeleton-search" />
        <div className="dash-skeleton-block dash-skeleton-avatar" />
      </div>
    </header>
    <main className="dash-skeleton-content" aria-label="Loading dashboard" aria-busy="true">
      <div className={bookings ? "dash-skeleton-heading dash-skeleton-bookings" : "dash-skeleton-heading"}>
        <div className="dash-skeleton-block dash-skeleton-title" />
        <div className="dash-skeleton-block dash-skeleton-subtitle" />
      </div>
      <div className="dash-skeleton-metrics">
        {Array.from({ length: 4 }, (_, index) => <div className="dash-skeleton-card" key={index}>
          <div className="dash-skeleton-block dash-skeleton-avatar" />
          <div><div className="dash-skeleton-block dash-skeleton-label" /><div className="dash-skeleton-block dash-skeleton-value" /></div>
        </div>)}
      </div>
      {bookings && <div className="dash-skeleton-card"><div className="dash-skeleton-block dash-skeleton-search" /></div>}
      <div className="dash-skeleton-table">
        {Array.from({ length: 5 }, (_, index) => <div className="dash-skeleton-row" key={index}>
          {Array.from({ length: 4 }, (_, column) => <div className="dash-skeleton-block" key={column} />)}
        </div>)}
      </div>
    </main>
  </div>;
}
