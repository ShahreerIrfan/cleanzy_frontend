import DashboardLayout from "./components/dashboard-layout";
import "./dashboard.css";

export default function Layout({ children }: LayoutProps<"/dashboard">) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
