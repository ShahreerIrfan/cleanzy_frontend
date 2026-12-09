import Image from "next/image";
import DashboardIcon, { type IconName } from "./dashboard-icon";

const navigation: { title: string; icon: IconName }[] = [
  { title: "Dashboard", icon: "home" },
  { title: "Bookings", icon: "calendar" },
  { title: "Customers", icon: "users" },
  { title: "Cleaners", icon: "cleaner" },
  { title: "Services", icon: "sparkle" },
  { title: "Payments", icon: "payment" },
  { title: "Reports", icon: "reports" },
  { title: "Settings", icon: "settings" },
];

export default function DashboardSidebar() {
  return (
    <aside className="dash-sidebar">
      <Image className="dash-sidebar-brand" src="/cleenzy/dashboard/sidebar-brand.webp" width={236} height={163}
        alt="Cleenzy Cleaning Services" preload />
      <nav aria-label="Admin sections">
        <ul>
          {navigation.map(({ title, icon }) => (
            <li key={title}>
              <span className="dash-nav-item" aria-current={title === "Dashboard" ? "page" : undefined}>
                <DashboardIcon name={icon} />{title}
              </span>
            </li>
          ))}
        </ul>
      </nav>
      <div className="dash-sidebar-location"><DashboardIcon name="pin" />Toronto, ON, Canada</div>
    </aside>
  );
}
