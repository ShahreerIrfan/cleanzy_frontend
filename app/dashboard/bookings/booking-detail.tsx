"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { bookingHistory, refreshBookingDetails, updateBooking } from "../../booking/actions";
import { appointment, money, zones, type Booking, type BookingHistory } from "../../booking/types";
import { BookingIcon, bookingPath, bookingReference } from "./booking-visuals";

const tabs = [
  ["overview", "Overview", "home"], ["service", "Service Details", "grid"],
  ["offers", "Offers & Payout", "credit-card"], ["history", "Booking History", "clock"],
  ["notes", "Notes", "plus"],
] as const;
type Tab = typeof tabs[number][0];
type Dialog = "edit" | "assign" | "reschedule" | "cancel" | "unassign" | "release" | "note" | "profile" | "share";

const dialogTitles: Record<Dialog, string> = {
  edit: "Edit booking", assign: "Assign cleaner", reschedule: "Reschedule booking", cancel: "Cancel booking",
  unassign: "Return booking to dispatch", release: "Send quote for approval", note: "Add internal note",
  profile: "Customer profile", share: "Share booking",
};
const eventLabels: Record<string, string> = {
  created: "Created", assigned: "Assigned", reassigned: "Reassigned", advance: "Status updated",
  cancel: "Cancelled", accept: "Offer accepted", decline: "Offer declined", reschedule: "Rescheduled",
  dispatch: "Offers refreshed", release: "Quote sent", approve: "Quote approved", edited: "Booking edited",
  help: "Help requested", resolve_help: "Help resolved", unassign: "Returned to dispatch", withdraw: "Cleaner released",
};
function badgeTone(label: string) {
  if (["Completed", "Assigned"].includes(label)) return "success";
  if (["In progress", "On the way", "In transit"].includes(label)) return "active";
  if (label === "Quote review") return "attention";
  if (["Awaiting customer approval", "Dispatching"].includes(label)) return "scheduled";
  return "neutral";
}
function mailTo(email: string, reference: string) {
  return `mailto:${encodeURIComponent(email).replace("%40", "@")}?subject=${encodeURIComponent("Cleenzy booking " + reference)}`;
}

function Card({ title, icon, children, className = "", action }: {
  title: string; icon: string; children: ReactNode; className?: string; action?: ReactNode;
}) {
  return <section className={`bd-card ${className}`}>
    <header className="bd-card-header"><h2><BookingIcon name={icon} />{title}</h2>{action}</header>
    {children}
  </section>;
}

function Person({ name, email, phone, photo }: {
  name: string; email?: string | null; phone?: string | null; photo?: string | null;
}) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join("");
  return <div className="bd-person">
    {photo && /^https?:\/\//i.test(photo) && !photoFailed
      ? <Image className="bd-person-avatar" src={photo} alt="" width={52} height={52} unoptimized
        referrerPolicy="no-referrer" onError={() => setPhotoFailed(true)} />
      : <span className="bd-person-avatar" aria-hidden="true">{initials}</span>}
    <div><strong>{name}</strong>{email && <span>{email}</span>}{phone && <span>{phone}</span>}</div>
  </div>;
}

function Timeline({ entries, compact = false }: { entries: BookingHistory["events"]; compact?: boolean }) {
  if (!entries.length) return <p className="bd-muted">No booking activity recorded.</p>;
  return <ol className="bd-timeline">
    {(compact ? entries.slice(0, 5) : entries).map(entry => {
      const label = entry.type === "advance" ? entry.status : eventLabels[entry.type] ?? entry.status;
      return <li key={entry.id} data-tone={badgeTone(label)}>
        <div><span className="bd-pill" data-tone={badgeTone(label)}>{label}</span><time dateTime={entry.at}>{appointment(entry.at)}</time></div>
        {entry.reason && <p>{entry.reason}</p>}
        {entry.actor && <p className="bd-muted">{entry.actor}</p>}
      </li>;
    })}
  </ol>;
}

export default function BookingDetail({ initial, initialHistory, canManage }: {
  initial: Booking; initialHistory?: BookingHistory; canManage: boolean;
}) {
  const [booking, setBooking] = useState(initial);
  const [history, setHistory] = useState(initialHistory);
  const [historyError, setHistoryError] = useState(!initialHistory);
  const [tab, setTab] = useState<Tab>("overview");
  const [modal, setModal] = useState<Dialog>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [initialTime] = useState(() => Date.now());
  const [shareLink, setShareLink] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const currentRef = bookingReference(booking.id, booking.reference);
  const statusIcon = booking.status === "cancelled" ? "close" : booking.status === "complete" ? "check-circle" : "clock";
  const [service, ...appointmentParts] = booking.package_name.split(" · ");
  const appointmentType = appointmentParts.join(" · ") || (booking.kind === "moving" ? "Moving appointment" : "Cleaning appointment");
  const area = zones.find(([id]) => id === booking.zone)?.[1] ?? booking.zone;
  const recentEvents = history?.events.filter(event => event.type !== "note") ?? [];
  const notes = history?.events.filter(event => event.type === "note") ?? [];
  const lastActivity = history?.events[0]?.at;
  const editable = canManage && ["review", "approval", "offered", "assigned"].includes(booking.status);
  const hasFutureSlot = Date.parse(booking.scheduled_at) > initialTime;
  const offers = booking.offers ?? [];
  const candidates = offers.filter(offer => booking.candidate_ids?.includes(offer.provider_id) && offer.provider_id !== booking.assigned_provider);
  const canAssign = editable && hasFutureSlot && ["offered", "assigned"].includes(booking.status) && candidates.length > 0;
  const canDispatch = editable && hasFutureSlot && booking.status === "offered";
  const statusActions: [Dialog, string][] = [];
  if (editable && hasFutureSlot && booking.status === "review") statusActions.push(["release", "Send quote for approval"]);
  if (canAssign) statusActions.push(["assign", booking.assigned_provider ? "Reassign cleaner" : "Assign cleaner"]);
  if (editable && booking.status === "assigned") statusActions.push(["unassign", "Return to dispatch"]);
  if (editable) statusActions.push(["cancel", "Cancel booking"]);

  async function loadHistory() {
    const result = await bookingHistory(booking.id).catch(() => ({ error: "History could not be loaded." }));
    if ("data" in result && result.data) {
      setHistory(result.data);
      setHistoryError(false);
    } else setHistoryError(true);
  }
  async function refresh() {
    setBusy(true);
    setError("");
    try {
      const result = await refreshBookingDetails(booking.id);
      if (result.data) setBooking(result.data);
      else setError(result.error);
      await loadHistory();
    } catch {
      setError("The booking could not be refreshed.");
    } finally {
      setBusy(false);
    }
  }
  function open(next: Dialog) {
    setError("");
    setNotice("");
    if (next === "share") setShareLink(new URL(bookingPath(booking), window.location.origin).href);
    setModal(next);
    dialog.current?.showModal();
  }
  async function mutate(action: string, fields: Record<string, unknown> = {}) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await updateBooking(booking.id, { action, ...fields });
      if (!result.data) {
        setError(result.error ?? "The booking could not be updated.");
        return;
      }
      setBooking(result.data);
      dialog.current?.close();
      setNotice(action === "add_note" ? "Note saved." : "Booking updated.");
      await loadHistory();
    } catch {
      setError("The booking could not be updated.");
    } finally {
      setBusy(false);
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const reason = form.get("reason") ?? "";
    if (modal === "edit") void mutate("edit_details", {
      address: form.get("address"), notes: form.get("notes"),
      ...(booking.kind === "moving" ? { destination: form.get("destination") } : {}),
    });
    if (modal === "note") void mutate("add_note", { note: form.get("note") });
    if (modal === "assign") void mutate("assign", { provider: Number(form.get("provider")), reason });
    if (modal === "cancel" || modal === "unassign") void mutate(modal, { reason });
    if (modal === "release") void mutate("release", { payout: form.get("payout"), adjustment: form.get("adjustment") || "0", reason });
    if (modal === "reschedule") {
      const proposed = new Date(String(form.get("scheduled_at")));
      if (!Number.isFinite(proposed.getTime()) || proposed.getTime() <= Date.now()) {
        setError("Choose an appointment in the future.");
        return;
      }
      void mutate("reschedule", { scheduled_at: proposed.toISOString(), reason });
    }
  }
  function tabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = tabs.length - 1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? last
      : event.key === "ArrowLeft" ? (index + last) % tabs.length
        : event.key === "ArrowRight" ? (index + 1) % tabs.length : undefined;
    if (next === undefined) return;
    event.preventDefault();
    setTab(tabs[next][0]);
    document.getElementById(`bd-tab-${tabs[next][0]}`)?.focus();
  }
  function printSummary() {
    flushSync(() => setTab("overview"));
    window.print();
  }

  const pricing = <Card title="Pricing & Payout" icon="credit-card">
    <dl className="bd-key-values">
      <div><dt>Subtotal (before tax)</dt><dd>{booking.subtotal === undefined ? "Unavailable" : money(booking.subtotal)}</dd></div>
      <div><dt>Tax</dt><dd>Not recorded</dd></div>
      <div><dt>Total amount</dt><dd>Not recorded</dd></div>
      <div className="bd-emphasis"><dt>Provider payout</dt><dd>{booking.payout ? money(booking.payout) : "To be agreed"}</dd></div>
    </dl>
  </Card>;
  const notesCard = <Card title="Notes" icon="more-horizontal" className="bd-span" action={canManage &&
    <button className="bd-outline" type="button" onClick={() => open("note")} disabled={busy}><BookingIcon name="plus" />Add Note</button>}>
    {booking.notes && <p className="bd-note-text">{booking.notes}</p>}
    {notes.map(note => <article className="bd-note" key={note.id}>
      <p>{note.reason}</p><small>{[note.actor, appointment(note.at)].filter(Boolean).join(" · ")}</small>
    </article>)}
    {!booking.notes && !notes.length && <p className="bd-muted">No notes yet.</p>}
  </Card>;
  const timelineError = historyError && <p role="alert" className="bd-muted">Booking history is unavailable. <button className="bd-text" type="button" onClick={() => void refresh()}>Retry</button></p>;

  return <section className="bd-page">
    <Link className="bd-back" href="/dashboard/bookings"><BookingIcon name="chevron-left" />All Bookings</Link>
    <header className="bd-heading">
      <div><div className="bd-title"><h1>Booking {currentRef}</h1>
        <span className="bd-pill bd-title-status" data-tone={badgeTone(booking.status_label)}><BookingIcon name={statusIcon} />{booking.status_label}</span>
      </div>
      <ul className="bd-metadata">
        <li><BookingIcon name="calendar" /><time dateTime={booking.scheduled_at}>{appointment(booking.scheduled_at)}</time></li>
        <li><BookingIcon name="map-pin" />{area}, ON</li>
        <li><BookingIcon name="grid" />{service} · {appointmentType}</li>
      </ul></div>
      <div className="bd-toolbar">
        <button className="bd-button" type="button" onClick={printSummary}>Print</button>
        <button className="bd-button" type="button" onClick={() => open("share")}>Share</button>
        {editable && <button className="bd-primary" type="button" disabled={busy} onClick={() => open("edit")}>Edit Booking</button>}
        <details className="bd-more"><summary className="bd-button" aria-label="More booking actions"><BookingIcon name="more-horizontal" /></summary>
          <div className="bd-menu">
            <button type="button" disabled={busy} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); void refresh(); }}>Refresh booking</button>
            {canManage && <button type="button" disabled={busy} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); open("note"); }}>Add internal note</button>}
          </div>
        </details>
      </div>
    </header>
    {notice && <p className="bd-feedback" role="status">{notice}</p>}
    {error && !modal && <p className="bd-feedback bd-error" role="alert">{error}</p>}
    <div className="bd-layout">
      <div className="bd-content">
        <div className="bd-tabs" role="tablist" aria-label="Booking details">
          {tabs.map(([value, label, icon], index) => <button id={`bd-tab-${value}`} role="tab" key={value} type="button"
            aria-selected={tab === value} aria-controls="bd-panel" tabIndex={tab === value ? 0 : -1}
            onClick={() => setTab(value)} onKeyDown={event => tabKey(event, index)}><BookingIcon name={icon} />{label}</button>)}
        </div>
        <div className={tab === "overview" ? "bd-cards bd-overview" : "bd-cards"} role="tabpanel" id="bd-panel" aria-labelledby={`bd-tab-${tab}`} tabIndex={0}>
          {tab === "overview" && <>
            <Card title="Service" icon="broom" className="bd-service"><strong>{service}</strong><p>{appointmentType}</p></Card>
            <Card title="Customer Information" icon="user" action={booking.customer_name &&
              <button className="bd-outline" type="button" onClick={() => open("profile")}>View Profile</button>}>
              {booking.customer_name ? <Person name={booking.customer_name} email={booking.customer_email} phone={booking.customer_phone} />
                : <p className="bd-muted">Customer contact is restricted.</p>}
            </Card>
            <Card title="Assigned Cleaner" icon="user" action={canAssign &&
              <button className="bd-outline" type="button" disabled={busy} onClick={() => open("assign")}>
                {booking.assigned_provider ? "Change Cleaner" : "Assign Cleaner"}
              </button>}>
              {booking.provider_name ? <Person key={booking.assigned_provider} name={booking.provider_name}
                email={booking.provider_email} phone={booking.provider_phone} photo={booking.provider_photo} />
                : <p className="bd-muted">No cleaner assigned.</p>}
            </Card>
            <Card title="Service Location" icon="map-pin" action={booking.address &&
              <a className="bd-outline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(booking.address + ", " + area + ", ON")}`}
                target="_blank" rel="noreferrer">View Map</a>}>
              {booking.address ? <p><BookingIcon name="map-pin" /> {booking.address}{booking.destination && <> → {booking.destination}</>}</p>
                : <p className="bd-muted">Service address is restricted.</p>}
            </Card>
            {pricing}
            <Card title="Additional Information" icon="grid"><dl className="bd-key-values">
              <div><dt>Booking ID</dt><dd>{currentRef}</dd></div>
              <div><dt>Created at</dt><dd>{booking.created_at ? appointment(booking.created_at) : "Unavailable"}</dd></div>
              <div><dt>Latest activity</dt><dd>{lastActivity ? appointment(lastActivity) : "Unavailable"}</dd></div>
              <div><dt>Service type</dt><dd>{booking.emergency ? "Emergency" : booking.kind === "moving" ? "Moving" : "Cleaning"}</dd></div>
            </dl></Card>
            {notesCard}
          </>}
          {tab === "service" && <>
            <Card title={service} icon="broom" className="bd-span"><dl className="bd-key-values">
              <div><dt>Appointment</dt><dd>{appointmentType}</dd></div>
              <div><dt>Starts</dt><dd>{appointment(booking.scheduled_at)}</dd></div>
              <div><dt>Ends</dt><dd>{appointment(booking.ends_at)}</dd></div>
              <div><dt>Crew size</dt><dd>{booking.crew_size}</dd></div>
            </dl></Card>
            <Card title="Service Checklist" icon="check-circle" className="bd-span">
              {booking.checklist?.length ? booking.checklist.map((group, index) => <div className="bd-checklist" key={index}>
                <h3>{group.title}</h3><ul>{group.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</ul>
              </div>) : <p className="bd-muted">No service checklist recorded.</p>}
            </Card>
          </>}
          {tab === "offers" && <>
            {pricing}
            <Card title="Price Breakdown" icon="credit-card"><dl className="bd-key-values">
              {(booking.price_lines ?? []).map((line, index) => <div key={index}><dt>{line.label}</dt><dd>{money(line.amount)}</dd></div>)}
            </dl>{!booking.price_lines?.length && <p className="bd-muted">No pricing lines recorded.</p>}</Card>
            <Card title="Cleaner Offers" icon="users" className="bd-span" action={canDispatch &&
              <button className="bd-outline" type="button" disabled={busy} onClick={() => void mutate("dispatch")}>Refresh offers</button>}>
              {offers.length ? <ul className="bd-offers">{offers.map(offer => <li key={offer.provider_id}>
                <strong>{offer.name}</strong><span>{offer.provider_id === booking.assigned_provider ? "Assigned" : offer.status}
                  {offer.responded_at && <> · {appointment(offer.responded_at)}</>}</span>
              </li>)}</ul> : <p className="bd-muted">No cleaner offers recorded.</p>}
              {canAssign && <button className="bd-outline" type="button" disabled={busy} onClick={() => open("assign")}>Choose cleaner</button>}
            </Card>
          </>}
          {tab === "history" && <>
            <Card title="Booking History" icon="clock" className="bd-span">{timelineError || <Timeline entries={recentEvents} />}</Card>
            <Card title="Assignment History" icon="user" className="bd-span">
              {history?.assignments.length ? <ul className="bd-offers">{history.assignments.map(item => <li key={item.id}>
                <strong>{item.name}</strong><span>{appointment(item.at)}{item.payout && <> · {money(item.payout)}</>}
                  {item.ended_at && <> · {item.reason || "Ended"} {appointment(item.ended_at)}</>}</span>
              </li>)}</ul> : <p className="bd-muted">No assignment history recorded.</p>}
            </Card>
          </>}
          {tab === "notes" && notesCard}
        </div>
      </div>
      <aside className="bd-sidebar" id="booking-management" aria-label="Booking management">
        <Card title="Booking Status" icon="grid">
          <div className="bd-current-status" data-tone={badgeTone(booking.status_label)}>
            <BookingIcon name={statusIcon} />{booking.status_label}
            {statusActions.length > 0 && <label className="bd-status-select">
              <span className="sr-only">Change booking status</span><BookingIcon name="chevron-down" />
              <select value="" aria-label="Change booking status" disabled={busy} onChange={event => open(event.target.value as Dialog)}>
                <option value="" disabled>{booking.status_label}</option>
                {statusActions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>}
          </div>
        </Card>
        <Card title="Quick Actions" icon="arrow-right">
          <div className="bd-quick">
            {editable && <>
              <button type="button" disabled={busy} onClick={() => open("reschedule")}><BookingIcon name="calendar-check" />Reschedule Booking</button>
              <button type="button" className="bd-danger" disabled={busy} onClick={() => open("cancel")}><BookingIcon name="close" />Cancel Booking</button>
            </>}
            {booking.customer_email && <a className="bd-message" href={mailTo(booking.customer_email, currentRef)}><BookingIcon name="user" />Email Customer</a>}
            {booking.provider_email && <a className="bd-message" href={mailTo(booking.provider_email, currentRef)}><BookingIcon name="user" />Email Cleaner</a>}
            {canManage && booking.help_requested_at && <button type="button" disabled={busy} onClick={() => void mutate("resolve_help")}><BookingIcon name="check-circle" />Resolve Help Request</button>}
            <button type="button" onClick={printSummary}><BookingIcon name="arrow-right" />Print Booking Summary</button>
          </div>
          <p className="bd-muted bd-action-note">{!editable && <>Booking changes are unavailable at this status or access level. </>}No invoice has been recorded.</p>
        </Card>
        <Card title="Booking History" icon="clock">{timelineError || <Timeline entries={recentEvents} compact />}</Card>
      </aside>
    </div>
    <dialog ref={dialog} className="bd-dialog" aria-labelledby="bd-dialog-title" onClose={() => { setModal(undefined); setError(""); }}
      onCancel={event => { if (busy) event.preventDefault(); }}>
      {modal && <><h2 id="bd-dialog-title">{dialogTitles[modal]}</h2>
        {modal === "profile" ? <Person name={booking.customer_name ?? "Customer"} email={booking.customer_email} phone={booking.customer_phone} />
          : modal === "share" ? <label className="bd-share">Booking link<input value={shareLink} readOnly onFocus={event => event.currentTarget.select()} /></label>
          : <form id="bd-mutation" className="bd-form" onSubmit={submit}>
            <fieldset disabled={busy}>
              {modal === "edit" && <>
                <label>Service address<input name="address" defaultValue={booking.address} maxLength={240} required /></label>
                {booking.kind === "moving" && <label>Destination<input name="destination" defaultValue={booking.destination} maxLength={240} required /></label>}
                <label>Booking instructions<textarea name="notes" defaultValue={booking.notes} maxLength={500} rows={4} /></label>
                <p className="bd-muted">Address changes must stay within the booking’s current service area.</p>
              </>}
              {modal === "note" && <label>Internal note<textarea name="note" required maxLength={1000} rows={4} /></label>}
              {modal === "assign" && <label>Accepted cleaner<select name="provider" required defaultValue="">
                <option value="" disabled>Select cleaner</option>{candidates.map(offer => <option key={offer.provider_id} value={offer.provider_id}>{offer.name}</option>)}
              </select></label>}
              {modal === "reschedule" && <>
                <label>New appointment (your local time)<input name="scheduled_at" type="datetime-local" required /></label>
                {booking.assigned_provider && <p className="bd-muted">Rescheduling releases the current cleaner and sends new offers.</p>}
              </>}
              {modal === "cancel" && <p>This closes open offers and releases the assigned cleaner.</p>}
              {modal === "unassign" && <p>This releases the current cleaner and returns the booking to dispatch.</p>}
              {modal === "release" && <>
                <label>Cleaner payout (CAD)<input name="payout" type="number" min="0" step=".01" defaultValue={booking.payout ?? ""} required /></label>
                <label>Extra charge (CAD)<input name="adjustment" type="number" min="0" step=".01" /></label>
              </>}
              {["assign", "reschedule", "cancel", "unassign", "release"].includes(modal) &&
                <label>Reason<input name="reason" maxLength={120} required={modal === "reschedule" || (modal === "assign" && Boolean(booking.assigned_provider))} /></label>}
            </fieldset>
          </form>}
        {error && <p className="bd-error" role="alert">{error}</p>}
        <div className="bd-dialog-actions">
          <button className="bd-button" type="button" disabled={busy} onClick={() => dialog.current?.close()}>{["profile", "share"].includes(modal) ? "Close" : "Back"}</button>
          {modal === "share" ? <button className="bd-primary" type="button" onClick={async () => {
            try { await navigator.clipboard.writeText(shareLink); dialog.current?.close(); setNotice("Booking link copied."); }
            catch { setError("Select the booking link and copy it manually."); }
          }}>Copy Link</button> : modal !== "profile" && <button className={modal === "cancel" ? "bd-danger bd-button" : "bd-primary"}
            form="bd-mutation" type="submit" disabled={busy}>{busy ? "Saving…" : modal === "cancel" ? "Confirm Cancellation" : "Confirm"}</button>}
        </div>
      </>}
    </dialog>
  </section>;
}
