import SessionButton from "../../sign-in/session-button";
import DashboardIcon from "./dashboard-icon";
import { DashboardMenuButton } from "./dashboard-layout";
import DashboardSearch from "./dashboard-search";

export default function DashboardHeader({ email, role, displayName, bookingList }: {
  email?: string;
  role: string;
  displayName: string;
  bookingList?: boolean;
}) {
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join("").toUpperCase();
  return (
    <header className="dash-topbar">
      <DashboardMenuButton />
      <div className="dash-toolbar">
        <details className="dash-dropdown dash-location">
          <summary className="dash-control"><DashboardIcon name="map-pin" />Toronto, ON<DashboardIcon name="chevron-down" /></summary>
          <div className="dash-popover" role="status">Toronto, ON · Current location</div>
        </details>
        <DashboardSearch placeholder={bookingList ? "Search anything…" : undefined} />
        <a href="/" target="_blank" rel="noopener noreferrer" className="dash-control" title="View Website">
          View Website
        </a>
        <details className="dash-dropdown dash-notifications">
          <summary className="dash-icon-button" aria-label="Notifications"><DashboardIcon name="bell" /></summary>
          <div className="dash-popover" role="status">No notifications available.</div>
        </details>
        <details className="dash-dropdown dash-account">
          <summary aria-label="Account menu">
            <span className="dash-avatar" aria-hidden="true">{initials}</span>
            <span className="dash-account-name">{displayName}</span><DashboardIcon name="chevron-down" />
          </summary>
          <div className="dash-popover dash-account-menu">
            <strong>{role}</strong>
            {email && <p>{email}</p>}
            <SessionButton action="logout" />
          </div>
        </details>
      </div>
    </header>
  );
}
