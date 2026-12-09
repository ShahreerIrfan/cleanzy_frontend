import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookieNames, djangoRequest, isPortalRole, roles } from "../../auth-session";
import SessionButton from "../../sign-in/session-button";
import DashboardLayout from "./dashboard-layout";

const unavailable = <p className="dash-session-state" role="alert">The admin portal is temporarily unavailable. Try again shortly.</p>;

export default async function DashboardSession() {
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

  const user: { role: unknown; email?: string } = await response.json();
  const { role } = user;
  if (!isPortalRole(role)) redirect("/");

  return <DashboardLayout email={user.email} role={roles[role]} />;
}
