"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { refreshBookings, setAvailability, updateBooking } from "./actions";
import CustomerForm from "./customer-form";
import { appointment, money, type Booking, type Package, type Provider } from "./types";

type Audience = "customer" | "cleaner" | "admin";

function BookingCard({ item, audience, canManage, providers, changed }: {
  item: Booking; audience: Audience; canManage: boolean; providers: Provider[]; changed: () => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState<number[]>([]);
  const [details, setDetails] = useState(false);
  const checklist = item.checklist?.flatMap(section => section.items.map(task => `${section.title} · ${task}`)) ?? [];
  const active = ["en_route", "active", "in_transit"].includes(item.status);
  const cancellable = ["review", "approval", "offered", "assigned"].includes(item.status);

  async function run(action: string, extra: Record<string, unknown> = {}) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await updateBooking(item.id, { action, ...extra });
      if (result.error) setError(result.error);
      else await changed();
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
    <article className="booking-card">
      <header><div><h3>{item.package_name}</h3><p>{appointment(item.scheduled_at)} · {item.zone}</p></div>
        <span className="booking-badge">{item.status_label}</span></header>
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
      {item.notes && <p>{item.notes}</p>}
      {item.help_requested_at && <p role="status"><strong>Help requested</strong></p>}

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
          <button type="button" className="booking-secondary" disabled={busy} onClick={() => run("cancel")}>Cancel request</button>}
        {audience === "cleaner" && item.status === "offered" &&
          <button type="button" className="dashboard-action" disabled={busy} onClick={() => run("accept")}>Accept job</button>}
        {audience === "cleaner" && next[item.status] &&
          <button type="button" className="dashboard-action" disabled={busy || (item.status === "active" && item.kind === "cleaning" && completed.length !== checklist.length)}
            onClick={() => run("advance", { completed })}>{next[item.status]}</button>}
        {audience === "cleaner" && active && !item.help_requested_at &&
          <button type="button" className="booking-secondary" disabled={busy} onClick={() => run("help")}>Need Help / SOS</button>}
        {audience === "admin" && canManage && item.status === "offered" &&
          <button type="button" className="booking-secondary" disabled={busy} onClick={() => run("dispatch")}>Refresh dispatch offers</button>}
        {audience === "admin" && canManage && ["offered", "assigned"].includes(item.status) && (
          <form className="booking-inline-form" onSubmit={event => {
            event.preventDefault();
            void run("assign", { provider: Number(new FormData(event.currentTarget).get("provider")) });
          }}>
            <label>Provider<select name="provider" required><option value="">Select provider</option>
              {providers.filter(provider => provider.provider_id && item.candidate_ids?.includes(provider.provider_id)).map(provider =>
                <option key={provider.id} value={provider.provider_id ?? ""}>{provider.name}</option>)}
            </select></label>
            <button type="submit" className="booking-secondary" disabled={busy}>{item.assigned_provider ? "Reassign" : "Assign"}</button>
          </form>
        )}
      </div>
      {error && <p role="alert" className="booking-error">{error}</p>}
    </article>
  );
}

export default function BookingList({ initial, audience, packages = [], providers = [], canManage = false,
  availability }: {
  initial: Booking[]; audience: Audience; packages?: Package[]; providers?: Provider[]; canManage?: boolean;
  availability?: { online: boolean; notifications: boolean };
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

  const offers = bookings.filter(item => item.status === "offered");
  return (
    <div className="booking-workflow">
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
      <section aria-label={audience === "cleaner" ? "Job inbox" : "Bookings"}>
        <div className="booking-actions">
          <h2>{audience === "cleaner" ? "Job inbox" : audience === "customer" ? "My bookings" : "Dispatch queue"}</h2>
          <button className="booking-secondary" type="button" onClick={reload}>Refresh</button>
        </div>
        {error && <p role="alert" className="booking-error">{error}</p>}
        {bookings.length === 0 && <p>No bookings to show.</p>}
        {bookings.map(item => <BookingCard key={item.id} item={item} audience={audience} canManage={canManage}
          providers={providers} changed={reload} />)}
      </section>
    </div>
  );
}
