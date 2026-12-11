import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookieNames, djangoRequest, isPortalRole, roles } from "../../auth-session";
import SessionButton from "../../sign-in/session-button";
import BookingPanel from "../../booking/booking-panel";
import CleanerPanel from "../cleaners/cleaner-panel";
import type { CatalogView } from "../services/types";
import CatalogPanel from "../services/catalog-panel";
import DashboardLayout from "./dashboard-layout";
import type { OverviewCounts } from "./dashboard-overview";

const unavailable = <p className="dash-session-state" role="alert">The admin portal is temporarily unavailable. Try again shortly.</p>;

export default async function DashboardSession({ section = "overview", catalogView = "all" }: { section?: "overview" | "bookings" | "services" | "cleaners"; catalogView?: CatalogView }) {
  const session = await cookies();
  const access = session.get(cookieNames.access)?.value;
  const canRefresh = session.has(cookieNames.refresh);
  if (!access && !canRefresh) redirect("/");

  let response: Response | undefined;
  if (access) {
    try {
      response = await djangoRequest("/api/admin/session/", { access });
    } catch {
      return unavailable;
    }
  }

  if (!response || response.status === 401) {
    if (!canRefresh) redirect("/");
    return <main className="dash-session-state"><SessionButton action="refresh" /></main>;
  }

  if (response.status === 403) redirect("/");
  if (!response.ok) return unavailable;

  const user: { role: unknown; email?: string; first_name?: string; last_name?: string } = await response.json();
  const { role } = user;
  if (!isPortalRole(role)) redirect("/");

  let counts: OverviewCounts | null = null;
  if (section === "overview") {
    try {
      const overview = await djangoRequest("/api/admin/dashboard/overview/", { access });
      if (overview.ok) {
        const result: Partial<OverviewCounts> = await overview.json();
        if (typeof result.customers === "number" && typeof result.active_cleaners === "number") {
          counts = { ...result, customers: result.customers, active_cleaners: result.active_cleaners };
        }
      }
    } catch {
      // Keep the authenticated dashboard available when metrics cannot load.
    }
  }

  const displayName = [user.first_name, user.last_name].filter(Boolean).join(" ") || "Admin";
  return <DashboardLayout email={user.email} role={roles[role]} displayName={displayName}
    counts={counts} section={section} catalogView={catalogView} date={new Date().toISOString()}>
    {section === "services" && access && <CatalogPanel access={access} canEdit={role === "SUPER_ADMIN"} view={catalogView} />}
    {section === "bookings" && access && <BookingPanel access={access} audience="admin" role={role} />}
    {section === "cleaners" && access && <CleanerPanel access={access} canReview={role === "SUPER_ADMIN" || role === "OPERATIONS"} />}
  </DashboardLayout>;
}
