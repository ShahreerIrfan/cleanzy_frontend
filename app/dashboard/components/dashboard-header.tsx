import Image from "next/image";
import SessionButton from "../../sign-in/session-button";
import DashboardIcon from "./dashboard-icon";

export default function DashboardHeader({ email, role }: { email?: string; role: string }) {
  return (
    <header className="dash-header">
      <div>
        <h1>Admin Dashboard</h1>
        <p>Overview of bookings, customers, cleaners and revenue for CLEENZY in Toronto.</p>
      </div>
      <div className="dash-toolbar">
        <span className="dash-control dash-city"><DashboardIcon name="pin" />Toronto, ON<DashboardIcon name="chevron" /></span>
        <span className="dash-control dash-search"><DashboardIcon name="search" />Search bookings, customers, cleaners...</span>
        <span className="dash-bell" aria-label="Notifications"><DashboardIcon name="bell" /></span>
        <details className="dash-account">
          <summary>
            <Image src="/cleenzy/dashboard/admin.webp" width={50} height={50} alt="" />
            Admin <DashboardIcon name="chevron" />
          </summary>
          <div className="dash-account-menu">
            <strong>{role}</strong>
            {email && <p>{email}</p>}
            <SessionButton action="logout" />
          </div>
        </details>
      </div>
    </header>
  );
}
