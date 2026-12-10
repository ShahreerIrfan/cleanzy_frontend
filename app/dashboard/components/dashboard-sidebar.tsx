import Image from "next/image";
import Link from "next/link";
import type { CatalogView } from "../services/types";
import DashboardIcon, { type IconName } from "./dashboard-icon";

const navigation: { title: string; icon: IconName; href?: string }[] = [
  { title: "Dashboard", icon: "home", href: "/dashboard" },
  { title: "Bookings", icon: "calendar", href: "/dashboard/bookings" },
  { title: "Customers", icon: "users" },
  { title: "Cleaners", icon: "user" },
  { title: "Services", icon: "services", href: "/dashboard/services" },
  { title: "Payments", icon: "payments" },
  { title: "Reports", icon: "reports" },
];

export default function DashboardSidebar({ section, catalogView, close }: { section: "overview" | "bookings" | "services"; catalogView: CatalogView; close?: () => void }) {
  return (
    <aside className="dash-sidebar">
      <Link href="/dashboard" className="dash-brand" onClick={close} aria-label="Cleenzy dashboard">
        <Image src="/cleenzy/logo.png" alt="Cleenzy" width={273} height={182} sizes="140px" />
      </Link>
      {close && <button type="button" className="dash-icon-button dash-drawer-close" aria-label="Close navigation" onClick={close}>
        <DashboardIcon name="close" />
      </button>}
      <nav aria-label="Admin navigation">
        <p>Main</p>
        <ul>{navigation.map(({ title, icon, href }) => {
          if (title === "Services") {
            const links = [
              { label: "All Services", href: "/dashboard/services", key: "all" },
              { label: "Service Categories", href: "/dashboard/services/categories", key: "categories" },
              { label: "Add-ons", href: "/dashboard/services/add-ons", key: "add-ons" },
              { label: "Packages & Pricing", href: "/dashboard/bookings#package-settings", key: "packages" },
            ];
            return (
              <li key={title}><details className="dash-service-nav" open={section === "services"}>
                <summary className="dash-nav-item" data-selected={section === "services"}>
                  <DashboardIcon name="services" />Services<DashboardIcon name="chevron-down" />
                </summary>
                <ul>{links.map(link => <li key={link.key}><Link href={link.href} onClick={close}
                  aria-current={section === "services" && catalogView === link.key ? "page" : undefined}>{link.label}</Link></li>)}</ul>
              </details></li>
            );
          }
          const active = (section === "overview" && title === "Dashboard") || (section === "bookings" && title === "Bookings") || (section === "services" && title === "Services");
          const content = <><DashboardIcon name={icon} />{title}</>;
          return <li key={title}>{href
            ? <Link href={href} className="dash-nav-item" aria-current={active ? "page" : undefined} onClick={close}>{content}</Link>
            : <span className="dash-nav-item" aria-disabled="true">{content}</span>}</li>;
        })}</ul>
        <div className="dash-nav-settings">
          <p>Settings</p>
          <span className="dash-nav-item" aria-disabled="true"><DashboardIcon name="settings" />Settings</span>
        </div>
      </nav>
    </aside>
  );
}
