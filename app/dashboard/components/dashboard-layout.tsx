"use client";

import { createContext, Suspense, useContext, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { CatalogView } from "../services/types";
import DashboardSidebar from "./dashboard-sidebar";
import DashboardIcon from "./dashboard-icon";

const NavigationContext = createContext<{ id: string; expanded: boolean; toggle: () => void } | null>(null);

export function DashboardMenuButton() {
  const navigation = useContext(NavigationContext);
  if (!navigation) return null;
  return <button type="button" className="dash-icon-button" aria-label="Toggle navigation" aria-controls={navigation.id}
    aria-expanded={navigation.expanded} onClick={navigation.toggle}><DashboardIcon name="menu" /></button>;
}

const narrowLayout = "(max-width: 1050px)";
function subscribe(callback: () => void) {
  const query = window.matchMedia(narrowLayout);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
function isNarrow() { return window.matchMedia(narrowLayout).matches; }
function serverLayout() { return false; }

function DashboardRoute({ onChange }: { onChange: (pathname: string) => void }) {
  const pathname = usePathname();
  useLayoutEffect(() => onChange(pathname), [onChange, pathname]);
  return null;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [pathname, setPathname] = useState("/dashboard");
  const [, , route, subpage, action] = pathname.split("/");
  const section = route === "bookings" || route === "services" || route === "cleaners" ? route : "overview";
  const catalogView: CatalogView = !action && (subpage === "categories" || subpage === "add-ons") ? subpage : "all";
  const bookingList = section === "bookings" && !subpage;
  const bookingDetail = section === "bookings" && Boolean(subpage) && subpage !== "settings";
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

  return <NavigationContext.Provider value={{
    id: narrow ? "dashboard-navigation-drawer" : "dashboard-navigation", expanded: narrow ? drawer : !collapsed, toggle,
  }}>
    <Suspense fallback={null}><DashboardRoute onChange={setPathname} /></Suspense>
    <div className={"dash-layout" + (collapsed ? " dash-layout-collapsed" : "") + (bookingList || bookingDetail ? " dash-bookings-list" : "")
      + (bookingDetail ? " dash-booking-detail" : "") + (section === "cleaners" ? " dash-cleaners" : "")}>
      <div id="dashboard-navigation" className="dash-desktop-sidebar" hidden={collapsed}>
        <DashboardSidebar section={section} catalogView={catalogView} />
      </div>
      {narrow && (
        <dialog id="dashboard-navigation-drawer" className="dash-drawer" ref={dialog} aria-label="Admin navigation" onClose={() => setDrawer(false)}
          onClick={event => { if (event.target === event.currentTarget) closeDrawer(); }}>
          <DashboardSidebar section={section} catalogView={catalogView} close={closeDrawer} />
        </dialog>
      )}
      <div className="dash-main">{children}</div>
    </div>
  </NavigationContext.Provider>;
}
