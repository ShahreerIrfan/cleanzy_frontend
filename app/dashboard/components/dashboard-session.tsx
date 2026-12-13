import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { cookieNames, djangoRequest, isPortalRole, roles } from "../../auth-session";
import SessionButton from "../../sign-in/session-button";
import BookingPanel, { BookingSettingsPanel } from "../../booking/booking-panel";
import type { Booking, BookingHistory } from "../../booking/types";
import BookingDetail from "../bookings/booking-detail";
import { bookingPath } from "../bookings/booking-visuals";
import CleanerPanel from "../cleaners/cleaner-panel";
import type { CatalogView } from "../services/types";
import CatalogPanel from "../services/catalog-panel";
import DashboardHeader from "./dashboard-header";
import DashboardSkeleton from "./dashboard-skeleton";
import DashboardOverview, { type OverviewCounts } from "./dashboard-overview";

const unavailable = <p className="dash-session-state" role="alert">The admin portal is temporarily unavailable. Try again shortly.</p>;

export default async function DashboardSession({ section = "overview", catalogView = "all", bookingId, bookingSettings, serviceSlug }: {
  section?: "overview" | "bookings" | "services" | "cleaners"; catalogView?: CatalogView;
  bookingId?: string; bookingSettings?: boolean; serviceSlug?: string;
}) {
  const session = await cookies();
  const access = session.get(cookieNames.access)?.value;
  const canRefresh = session.has(cookieNames.refresh);
  if (!access && !canRefresh) redirect("/sign-in");

  let response: Response | undefined;
  if (access) {
    try {
      response = await djangoRequest("/api/admin/session/", { access });
    } catch {
      return unavailable;
    }
  }

  if (!response || response.status === 401) {
    if (!canRefresh) redirect("/sign-in");
    return <SessionButton action="refresh" fallback={<DashboardSkeleton bookings={section === "bookings" && !bookingId && !bookingSettings} />} />;
  }

  if (response.status === 403) redirect("/sign-in");
  if (!response.ok) return unavailable;

  const user: { role: unknown; email?: string; first_name?: string; last_name?: string } = await response.json();
  const { role } = user;
  if (!isPortalRole(role)) redirect("/sign-in");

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
  const canManageBookings = role === "SUPER_ADMIN" || role === "OPERATIONS";
  let booking: Booking | undefined;
  let bookingActivity: BookingHistory | undefined;
  if (bookingId && access) {
    if (!/^(?:bk-(?:[0-9a-f]{8}|[0-9a-f]{32})|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i.test(bookingId)) notFound();
    let bookingResponse: Response | undefined;
    try { bookingResponse = await djangoRequest(`/api/admin/bookings/${bookingId.toLowerCase()}/`, { access }); }
    catch { /* Render the availability fallback below. */ }
    if (bookingResponse?.status === 404) notFound();
    if (bookingResponse?.ok) {
      booking = await bookingResponse.json() as Booking;
      if (booking.reference && bookingId !== booking.reference) redirect(bookingPath(booking));
      try {
        const historyResponse = await djangoRequest(`/api/admin/bookings/${booking.id}/history/`, { access });
        if (historyResponse.ok) bookingActivity = await historyResponse.json() as BookingHistory;
      } catch { /* The detail view supports retrying history. */ }
    }
  }
  return <>
    <DashboardHeader email={user.email} role={roles[role]} displayName={displayName}
      bookingList={section === "bookings" && !bookingSettings} />
    <main className="dash-content">
    {section === "overview" && <DashboardOverview counts={counts} displayName={displayName} date={new Date().toISOString()} />}
    {section === "services" && access && <CatalogPanel access={access} canEdit={role === "SUPER_ADMIN"} view={catalogView} editSlug={serviceSlug} />}
    {section === "bookings" && access && (bookingId ? booking
      ? <BookingDetail initial={booking} initialHistory={bookingActivity} canManage={canManageBookings} />
      : unavailable
      : bookingSettings ? <section className="bk-detail">
        <Link className="bk-back" href="/dashboard/bookings">All bookings</Link>
        <div className="dash-intro"><h1>Booking settings</h1></div>
        <BookingSettingsPanel access={access} canEdit={role === "SUPER_ADMIN"} />
      </section> : <BookingPanel access={access} audience="admin" role={role} />)}
    {section === "cleaners" && access && <CleanerPanel access={access} canReview={role === "SUPER_ADMIN" || role === "OPERATIONS"} />}
    </main>
  </>;
}
