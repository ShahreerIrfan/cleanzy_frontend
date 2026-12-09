import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookieNames, djangoRequest, isPortalRole, roles } from "../admin-session";
import SessionButton from "./session-button";

export default function DashboardPage() {
  return (
    <main className="admin-dashboard">
      <Suspense fallback={<p role="status">Checking your session…</p>}>
        <DashboardSession />
      </Suspense>
    </main>
  );
}

async function DashboardSession() {
  const session = await cookies();
  const access = session.get(cookieNames.access)?.value;
  const canRefresh = session.has(cookieNames.refresh);
  if (!access && !canRefresh) redirect("/");

  let response: Response | undefined;
  if (access) {
    try {
      response = await djangoRequest("/api/admin/session/", { access });
    } catch {
      return <p role="alert">The admin portal is temporarily unavailable. Try again shortly.</p>;
    }
  }

  if (!response || response.status === 401) {
    if (!canRefresh) redirect("/");
    return <SessionButton action="refresh" />;
  }

  if (response.status === 403) redirect("/");
  if (!response.ok) return <p role="alert">The admin portal is temporarily unavailable. Try again shortly.</p>;

  const user: { role: unknown; email?: string } = await response.json();
  const { role } = user;
  if (!isPortalRole(role)) redirect("/");

  return (
    <section className="dashboard-card" aria-labelledby="dashboard-title">
      <h1 id="dashboard-title">Cleenzy Admin Dashboard</h1>
      <p>{user.email} · {roles[role]}</p>
      <SessionButton action="logout" />
    </section>
  );
}
