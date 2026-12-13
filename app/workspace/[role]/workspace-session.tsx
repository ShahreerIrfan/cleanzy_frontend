import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookieNames, djangoRequest, workspaceForRole } from "../../auth-session";
import BookingPanel from "../../booking/booking-panel";
import "../../booking/booking.css";
import SessionButton from "../../sign-in/session-button";

export default async function WorkspaceSession({ workspace }: { workspace: "customer" | "cleaner" }) {
  const session = await cookies();
  const access = session.get(cookieNames.access)?.value;
  const canRefresh = session.has(cookieNames.refresh);
  if (!access && !canRefresh) redirect("/sign-in");

  let response: Response | undefined;
  if (access) {
    try {
      response = await djangoRequest("/api/me/", { access });
    } catch {
      return <p role="alert">Your workspace is temporarily unavailable.</p>;
    }
  }
  if (!response || response.status === 401) {
    if (!canRefresh) redirect("/sign-in");
    return <SessionButton action="refresh" />;
  }
  if (!response.ok) return <p role="alert">Your workspace is temporarily unavailable.</p>;

  const user: { role: unknown; email?: string; phone_number?: string } = await response.json();
  const destination = workspaceForRole(user.role);
  if (!destination) redirect("/sign-in");
  if (destination !== "/workspace/" + workspace) redirect(destination);

  return (
    <section className="workspace-card">
      <h1>{workspace === "customer" ? "Customer Dashboard" : "Cleaner Dashboard"}</h1>
      <p>{user.email || user.phone_number}</p>
      <SessionButton action="logout" />
      {access && <BookingPanel access={access} audience={workspace} />}
    </section>
  );
}
