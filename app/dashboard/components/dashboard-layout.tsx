import DashboardSidebar from "./dashboard-sidebar";
import DashboardHeader from "./dashboard-header";
import { Metrics } from "./dashboard-panels";
import RevenueChart from "./revenue-chart";
import BookingsStatus from "./bookings-status";
import RecentBookings from "./recent-bookings";
import TopCleaners from "./top-cleaners";
import ServiceBreakdown from "./service-breakdown";

export default function DashboardLayout({ email, role }: { email?: string; role: string }) {
  return (
    <div className="dash-layout">
      <DashboardSidebar />
      <main className="dash-content">
        <DashboardHeader email={email} role={role} />
        <Metrics />
        <div className="dash-chart-row"><RevenueChart /><BookingsStatus /></div>
        <div className="dash-detail-row"><RecentBookings /><TopCleaners /><ServiceBreakdown /></div>
      </main>
    </div>
  );
}
