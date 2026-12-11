import "./dashboard-skeleton.css";

export default function DashboardSkeleton({ bookings = false }: { bookings?: boolean }) {
  return <div className="dash-skeleton" role="status" aria-label="Loading dashboard" aria-busy="true">
    <div className="dash-skeleton-layout" aria-hidden="true">
      <aside className="dash-skeleton-sidebar">
        <div className="dash-skeleton-block dash-skeleton-logo" />
        {Array.from({ length: 7 }, (_, index) => <div className="dash-skeleton-block dash-skeleton-nav-item" key={index} />)}
      </aside>
      <div className="dash-skeleton-main">
        <header className="dash-skeleton-bar">
          <div className="dash-skeleton-block dash-skeleton-square" />
          <div className="dash-skeleton-block dash-skeleton-search" />
          <div className="dash-skeleton-block dash-skeleton-avatar" />
        </header>
        <div className="dash-skeleton-content">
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
        </div>
      </div>
    </div>
  </div>;
}
