"use client";

import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { CatalogView } from "../services/types";
import DashboardSidebar from "./dashboard-sidebar";
import DashboardHeader from "./dashboard-header";
import DashboardOverview, { type OverviewCounts } from "./dashboard-overview";


const narrowLayout = "(max-width: 1050px)";
function subscribe(callback: () => void) {
  const query = window.matchMedia(narrowLayout);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
function isNarrow() { return window.matchMedia(narrowLayout).matches; }
function serverLayout() { return false; }

export default function DashboardLayout({ email, role, displayName, counts, section, catalogView, date, children, bookingList, bookingDetail }: {
  email?: string;
  role: string;
  displayName: string;
  counts: OverviewCounts | null;
  section: "overview" | "bookings" | "services" | "cleaners";
  catalogView: CatalogView;
  children?: ReactNode;
  date: string;
  bookingList?: boolean;
  bookingDetail?: boolean;
}) {
  const narrow = useSyncExternalStore(subscribe, isNarrow, serverLayout);
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  function toggle() {
    if (!narrow) {
      setCollapsed(value => !value);
      return;
    }
    if (dialog.current?.open) dialog.current.close();
    else {
      dialog.current?.showModal();
      setDrawer(true);
    }
  }

  function closeDrawer() {
    dialog.current?.close();
  }

  return (
    <div className={"dash-layout" + (collapsed ? " dash-layout-collapsed" : "") + (bookingList || bookingDetail ? " dash-bookings-list" : "") + (bookingDetail ? " dash-booking-detail" : "")}>
      <div id="dashboard-navigation" className="dash-desktop-sidebar" hidden={collapsed}>
        <DashboardSidebar section={section} catalogView={catalogView} />
      </div>
      {narrow && (
        <dialog id="dashboard-navigation-drawer" className="dash-drawer" ref={dialog} aria-label="Admin navigation" onClose={() => setDrawer(false)}
          onClick={event => { if (event.target === event.currentTarget) closeDrawer(); }}>
          <DashboardSidebar section={section} catalogView={catalogView} close={closeDrawer} />
        </dialog>
      )}
      <div className="dash-main">
        <DashboardHeader email={email} role={role} displayName={displayName} toggle={toggle}
          navigationId={narrow ? "dashboard-navigation-drawer" : "dashboard-navigation"} expanded={narrow ? drawer : !collapsed}
          bookingList={bookingList || bookingDetail} />
        <main className="dash-content">
          {section === "overview" ? <DashboardOverview counts={counts} displayName={displayName} date={date} /> : children}
        </main>
      </div>
    </div>
  );
}
