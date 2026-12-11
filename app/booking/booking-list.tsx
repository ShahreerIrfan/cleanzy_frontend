"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { bookingHistory, refreshBookings, setAvailability, updateBooking } from "./actions";
import CustomerForm from "./customer-form";
import BookingInbox from "./booking-inbox";
import CleanerSchedule from "./cleaner-schedule";
import { appointment, money, type AvailabilitySchedule, type Booking, type BookingHistory, type Package } from "./types";

type Audience = "customer" | "cleaner" | "admin";

export function BookingCard({ item, audience, canManage, changed }: {
  item: Booking; audience: Audience; canManage: boolean; changed: () => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState<number[]>([]);
  const [details, setDetails] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<BookingHistory>();
  const [historyError, setHistoryError] = useState("");
  const checklist = item.checklist?.flatMap(section => section.items.map(task => `${section.title} · ${task}`)) ?? [];
  const active = ["en_route", "active", "in_transit"].includes(item.status);
  const cancellable = ["review", "approval", "offered", "assigned"].includes(item.status);
  const admin = audience === "admin";
  const editable = admin && canManage;
  const offers = [...(item.offers ?? [])].sort((first, second) =>
    Number(Boolean(second.eligible && second.status === "accepted")) - Number(Boolean(first.eligible && first.status === "accepted"))
    || (first.responded_at ?? "").localeCompare(second.responded_at ?? ""));
  const candidates = offers.filter(offer => item.candidate_ids?.includes(offer.provider_id) && offer.provider_id !== item.assigned_provider);

  async function loadHistory() {
    const result = await bookingHistory(item.id).catch(() => ({ error: "Booking history is unavailable." }));
    if ("data" in result && result.data) {
      setHistory(result.data);
      setHistoryError("");
    } else setHistoryError(result.error ?? "Booking history is unavailable.");
  }

  async function run(action: string, extra: Record<string, unknown> = {}) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await updateBooking(item.id, { action, ...extra });
      if (result.error) setError(result.error);
      else {
        await changed();
        if (historyOpen) await loadHistory();
      }
    } catch {
      setError("The action could not be completed.");
    } finally {
      setBusy(false);
    }
  }
  function release(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run("release", { payout: form.get("payout"), adjustment: form.get("adjustment") || "0", reason: form.get("reason") });
  }
  const next: Record<string, string> = {
    assigned: "On the way", en_route: item.kind === "moving" ? "Start pickup" : "Start cleaning",
    active: item.kind === "moving" ? "Start transit" : "Complete cleaning", in_transit: "Confirm delivery",
  };

  return (
    <article className="booking-card" id={admin ? "booking-management" : undefined}>
      <header><div><h3>{item.package_name}</h3><p>{appointment(item.scheduled_at)} · {item.zone}{item.emergency && " · Emergency"}</p></div>
        <span className="booking-badge">{item.status_label}</span></header>
      {admin && <p className="booking-reference">Booking <code>{item.id}</code></p>}
      {item.subtotal !== undefined && <div>
        <p>Subtotal before tax · <strong>{money(item.subtotal)}</strong></p>
        <button type="button" className="dash-link" aria-expanded={details} onClick={() => setDetails(!details)}>
          {details ? "Hide pricing" : "View pricing"}
        </button>
        {details && item.price_lines?.map((line, index) => <p key={index}>{line.label} · {money(line.amount)}</p>)}
      </div>}
      {item.payout !== undefined && <p>Provider payout · {item.payout === null ? "To be agreed" : money(item.payout)}</p>}
      {item.kind === "moving" && <p>{item.crew_size} movers · Truck required</p>}
      {item.provider_name && <p>Assigned provider · {item.provider_name}</p>}
      {item.address && <p>{item.customer_name} · {item.address}{item.destination && <> → {item.destination}</>}</p>}
      {admin && (item.customer_email || item.customer_phone) && <p>
        {[item.customer_email, item.customer_phone].filter(Boolean).join(" · ")}
      </p>}
      {admin && <details className="booking-activity">
        <summary>Service details</summary>
        <p>Scheduled finish · {appointment(item.ends_at)}</p>
        {checklist.length > 0 && <ul>{checklist.map((task, index) => <li key={index}>{task}</li>)}</ul>}
      </details>}
      {item.notes && <p>{item.notes}</p>}
      {item.help_requested_at && <p role="status"><strong>Help requested</strong></p>}
      {editable && item.help_requested_at && <button className="booking-secondary" type="button" disabled={busy}
        onClick={() => run("resolve_help")}>Mark help request resolved</button>}
      {admin && offers.length > 0 && <details className="booking-activity">
        <summary>{offers.length} offers sent · {offers.filter(offer => offer.status === "accepted").length} accepted</summary>
        <ul>{offers.map(offer => <li key={offer.provider_id}>
          <strong>{offer.name}</strong> · <span className="booking-offer-status">{offer.status}</span>
          {offer.provider_id === item.assigned_provider ? " · Assigned" : offer.status === "accepted" && !offer.eligible ? " · Unavailable" : ""}
          {offer.responded_at && <> · {appointment(offer.responded_at)}</>}
        </li>)}</ul>
      </details>}
      {admin && <details className="booking-activity" onToggle={event => {
        const open = event.currentTarget.open;
        setHistoryOpen(open);
        if (open) void loadHistory();
      }}>
        <summary>Booking history</summary>
        {historyError && <p role="alert" className="booking-error">{historyError}</p>}
        {!history && !historyError && <p>Loading booking history…</p>}
        {history && <>
          {history.assignments.length > 0 && <><h4>Assignments</h4><ul>{history.assignments.map(entry => <li key={entry.id}>
            {entry.name} · {appointment(entry.at)}{entry.payout && <> · {money(entry.payout)}</>}
            {entry.ended_at && <> · {entry.reason} at {appointment(entry.ended_at)}</>}
          </li>)}</ul></>}
          {history.events.length ? <ol>{history.events.map(entry => <li key={entry.id}>
            <span className="booking-offer-status">{entry.type.replaceAll("_", " ")}</span> · {entry.status} · {appointment(entry.at)}
            {entry.actor && <> · {entry.actor}</>}{entry.reason && <> · {entry.reason}</>}
          </li>)}</ol> : <p>No activity recorded.</p>}
        </>}
      </details>}

      {audience === "cleaner" && item.status === "active" && item.kind === "cleaning" && checklist.length > 0 && (
        <fieldset className="booking-checklist"><legend>Cleaning checklist</legend>
          {checklist.map((task, index) => <label key={index} className="booking-check">
            <input type="checkbox" checked={completed.includes(index)} onChange={event => {
              setCompleted(current => event.target.checked ? [...current, index] : current.filter(value => value !== index));
            }} />{task}
          </label>)}</fieldset>
      )}
      {audience === "admin" && canManage && item.status === "review" && (
        <form className="booking-inline-form" onSubmit={release}>
          <label>Payout (CAD)<input name="payout" type="number" min="0" step=".01" defaultValue={item.payout ?? ""} required /></label>
          <label>Extra charge (CAD)<input name="adjustment" type="number" min="0" step=".01" /></label>
          <label>Charge reason<input name="reason" maxLength={120} /></label>
          <button className="dashboard-action" type="submit" disabled={busy}>Send quote for approval</button>
        </form>
      )}
      <div className="booking-actions">
        {audience === "customer" && item.status === "approval" &&
          <button type="button" className="dashboard-action" disabled={busy} onClick={() => run("approve")}>Approve quote</button>}
        {(audience === "customer" || (audience === "admin" && canManage)) && cancellable &&
          <button type="button" className="booking-secondary" disabled={busy} onClick={() => {
            if (window.confirm("Cancel this booking?")) void run("cancel");
          }}>Cancel request</button>}
        {audience === "cleaner" && item.status === "offered" && <>
          {item.offer_status === "pending" &&
            <button type="button" className="dashboard-action" disabled={busy} onClick={() => run("accept")}>Accept offer</button>}
          {item.offer_status === "accepted" && <span role="status">Accepted · Awaiting admin assignment</span>}
          {["pending", "accepted"].includes(item.offer_status ?? "") &&
            <button type="button" className="booking-secondary" disabled={busy} onClick={() => run("decline")}>
              {item.offer_status === "accepted" ? "Withdraw interest" : "Decline"}
            </button>}
        </>}
        {audience === "cleaner" && item.status === "assigned" &&
          <button type="button" className="booking-secondary" disabled={busy} onClick={() => {
            if (window.confirm("Release this assignment so the admin can find another cleaner?")) void run("withdraw");
          }}>Release assignment</button>}
        {audience === "cleaner" && next[item.status] &&
          <button type="button" className="dashboard-action" disabled={busy || (item.status === "active" && item.kind === "cleaning" && completed.length !== checklist.length)}
            onClick={() => run("advance", { completed })}>{next[item.status]}</button>}
        {audience === "cleaner" && active && !item.help_requested_at &&
          <button type="button" className="booking-secondary" disabled={busy} onClick={() => run("help")}>Need Help / SOS</button>}
        {audience === "admin" && canManage && item.status === "offered" &&
          <button type="button" className="booking-secondary" disabled={busy} onClick={() => run("dispatch")}>Refresh dispatch offers</button>}
        {editable && ["offered", "assigned"].includes(item.status) && candidates.length > 0 && (
          <form className="booking-inline-form" onSubmit={event => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            void run("assign", { provider: Number(data.get("provider")), reason: data.get("reason") ?? "" });
          }}>
            <label>Accepted cleaner<select name="provider" required><option value="">Select cleaner</option>
              {candidates.map(offer => <option key={offer.provider_id} value={offer.provider_id}>{offer.name}</option>)}
            </select></label>
            {item.assigned_provider && <label>Reassignment reason<input name="reason" maxLength={120} required /></label>}
            <button type="submit" className="booking-secondary" disabled={busy}>{item.assigned_provider ? "Reassign" : "Assign"}</button>
          </form>
        )}
        {editable && item.status === "assigned" &&
          <button type="button" className="booking-secondary" disabled={busy} onClick={() => {
            if (window.confirm("Release the cleaner and return this booking to dispatch?")) void run("unassign");
          }}>Return to dispatch</button>}
      </div>
      {editable && item.status === "offered" && candidates.length === 0 && <p>No eligible cleaners have accepted yet.</p>}
      {editable && cancellable && <details className="booking-activity">
        <summary>Reschedule booking</summary>
        <form className="booking-inline-form" onSubmit={event => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const scheduled = new Date(String(form.get("scheduled_at")));
          if (!Number.isFinite(scheduled.getTime())) return;
          void run("reschedule", { scheduled_at: scheduled.toISOString(), reason: form.get("reason") });
        }}>
          <label>New time (your local time)<input name="scheduled_at" type="datetime-local" required /></label>
          <label>Reason<input name="reason" maxLength={120} required /></label>
          <button type="submit" className="booking-secondary" disabled={busy}>Reschedule</button>
        </form>
      </details>}
      {error && <p role="alert" className="booking-error">{error}</p>}
    </article>
  );
}

export default function BookingList({ initial, audience, packages = [], availability, schedule }: {
  initial: Booking[]; audience: Audience; packages?: Package[];
  availability?: { online: boolean; notifications: boolean }; schedule?: AvailabilitySchedule;
}) {
  const [bookings, setBookings] = useState(initial);
  const [online, setOnline] = useState(availability?.online ?? false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    try {
      const result = await refreshBookings();
      if (result.data) {
        setBookings(result.data);
        setError("");
      } else setError(result.error);
    } catch {
      setError("Bookings could not be refreshed.");
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => { if (document.visibilityState === "visible") void reload(); }, 15_000);
    return () => clearInterval(timer);
  }, [reload]);

  const offers = bookings.filter(item => item.status === "offered" && item.offer_status === "pending");
  return (
    <div className="booking-workflow">
      <BookingInbox />
      {audience === "customer" && <CustomerForm packages={packages} submitted={reload} />}
      {audience === "cleaner" && availability && <div className="booking-actions">
        <button className="booking-secondary" type="button" aria-pressed={online} disabled={saving} onClick={async () => {
          setSaving(true);
          try {
            const result = await setAvailability(!online);
            if (result.data) { setOnline(result.data.online); await reload(); }
            else setError(result.error);
          } catch { setError("Availability could not be updated."); }
          finally { setSaving(false); }
        }}>Emergency availability · {online ? "Online" : "Offline"}</button>
        {availability.notifications && <span role="status">{offers.length} job {offers.length === 1 ? "offer" : "offers"}</span>}
      </div>}
      {audience === "cleaner" && schedule?.configured && <CleanerSchedule initial={schedule} />}
      <section aria-label={audience === "cleaner" ? "Job inbox" : "Bookings"}>
        <div className="booking-actions">
          <h2>{audience === "cleaner" ? "Job inbox" : audience === "customer" ? "My bookings" : "Dispatch queue"}</h2>
          <button className="booking-secondary" type="button" onClick={reload}>Refresh</button>
        </div>
        {error && <p role="alert" className="booking-error">{error}</p>}
        {bookings.length === 0 && <p>No bookings to show.</p>}
        {bookings.map(item => <BookingCard key={item.id} item={item} audience={audience} canManage={false} changed={reload} />)}
      </section>
    </div>
  );
}
