"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { bookingHistory, bookingMessages, bookingPackages, refreshBookingDetails, updateBooking } from "../../booking/actions";
import { appointment, money, zones, type Booking, type BookingHistory, type BookingMessage, type Package } from "../../booking/types";
import { BookingIcon, bookingPath, bookingReference } from "./booking-visuals";

const tabs = [
  ["overview", "Overview", "home"], ["service", "Service Details", "grid"],
  ["offers", "Offers & Payout", "credit-card"], ["history", "Booking History", "clock"],
  ["notes", "Notes", "plus"],
] as const;
type Tab = typeof tabs[number][0];
type Dialog = "edit" | "assign" | "reschedule" | "cancel" | "unassign" | "release" | "note" | "profile" | "share"
  | "admin_status" | "revise_quote" | "message" | "set_tax" | "record_transaction";

const dialogTitles: Record<Dialog, string> = {
  edit: "Edit booking", assign: "Assign cleaner", reschedule: "Reschedule booking", cancel: "Cancel booking",
  unassign: "Return booking to dispatch", release: "Send quote for approval", note: "Add internal note",
  profile: "Customer profile", share: "Share booking",
  admin_status: "Confirm status change", revise_quote: "Revise service and quote", message: "Send booking message",
  set_tax: "Record tax amount", record_transaction: "Record an external transaction",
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
  const [targetStatus, setTargetStatus] = useState("");
  const [recipient, setRecipient] = useState<"customer" | "cleaner">("customer");
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedPackage, setSelectedPackage] = useState(0);
  const [messages, setMessages] = useState<BookingMessage[]>([]);
  const [messagesError, setMessagesError] = useState("");
  const activityRequest = useRef(0);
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
  const candidates = booking.manual_candidates ?? [];
  const accepted = new Set(booking.candidate_ids ?? []);
  const canAssign = editable && hasFutureSlot && ["offered", "assigned"].includes(booking.status) && candidates.length > 0;
  const canDispatch = editable && hasFutureSlot && booking.status === "offered";
  const statusActions: [Dialog, string][] = [];
  if (editable && hasFutureSlot && booking.status === "review") statusActions.push(["release", "Send quote for approval"]);
  if (canAssign) statusActions.push(["assign", booking.assigned_provider ? "Reassign cleaner" : "Assign cleaner"]);
  if (editable && booking.status === "assigned") statusActions.push(["unassign", "Return to dispatch"]);
  const finance = booking.finance;
  const activePackage = packages.find(item => item.id === selectedPackage);

  async function loadMessages() {
    try {
      const result = await bookingMessages(booking.id);
      if (result.data) { setMessages(result.data); setMessagesError(""); }
      else setMessagesError(result.error ?? "Messages could not be loaded.");
    } catch { setMessagesError("Messages could not be loaded."); }
  }

  useEffect(() => {
    if (modal || busy) return;
    const timer = setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      const version = ++activityRequest.current;
      try {
        const result = await refreshBookingDetails(booking.id);
        if (result.data && version === activityRequest.current) setBooking(result.data);
      } catch { /* Manual refresh displays connection errors. */ }
    }, 12_000);
    return () => { clearInterval(timer); activityRequest.current += 1; };
  }, [booking.id, modal, busy]);

  async function loadHistory() {
    const result = await bookingHistory(booking.id).catch(() => ({ error: "History could not be loaded." }));
    if ("data" in result && result.data) {
      setHistory(result.data);
      setHistoryError(false);
    } else setHistoryError(true);
  }
  async function refresh() {
    activityRequest.current += 1;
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
    if (next === "revise_quote") {
      setSelectedPackage(booking.variant_id ?? 0);
      void bookingPackages().then(result => {
        if (result.data) setPackages(result.data.filter(item => item.kind === booking.kind));
        else setError(result.error ?? "Service packages are unavailable.");
      }).catch(() => setError("Service packages are unavailable."));
    }
    if (next === "message") void loadMessages();
    setModal(next);
    dialog.current?.showModal();
  }
  async function mutate(action: string, fields: Record<string, unknown> = {}) {
    if (busy) return;
    setBusy(true);
    activityRequest.current += 1;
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
      if (action === "message") await loadMessages();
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
      ...(booking.status === "review" && form.get("customer_email") ? { customer_email: form.get("customer_email") } : {}),
    });
    if (modal === "note") void mutate("add_note", { note: form.get("note") });
    if (modal === "assign") {
      const provider = Number(form.get("provider"));
      void mutate("assign", { provider, manual: !accepted.has(provider), reason });
    }
    if (modal === "cancel" || modal === "unassign") void mutate(modal, { reason });
    if (modal === "release") void mutate("release", { payout: form.get("payout"), adjustment: form.get("adjustment") || "0", reason });
    if (modal === "admin_status") void mutate("admin_status", { target_status: targetStatus, reason });
    if (modal === "message") void mutate("message", { recipient, note: form.get("note") });
    if (modal === "set_tax") void mutate("set_tax", { tax: form.get("tax") });
    if (modal === "record_transaction") void mutate("record_transaction", {
      transaction_kind: form.get("transaction_kind"), amount: form.get("amount"), transaction_reference: form.get("transaction_reference"),
    });
    if (modal === "revise_quote") void mutate("revise_quote", {
      variant: selectedPackage, add_ons: form.getAll("add_ons").map(Number), reason,
      ...(form.get("payout") ? { payout: form.get("payout") } : {}),
      ...(form.get("adjustment") ? { adjustment: form.get("adjustment") } : {}),
      address: form.get("address"), zone: form.get("zone"),
      ...(booking.kind === "moving" ? {
        destination: form.get("destination"), destination_zone: form.get("destination_zone"), distance_km: form.get("distance_km"),
      } : {}),
    });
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
  function downloadInvoice() {
    if (!finance?.total || !finance.tax || !booking.subtotal) return;
    const label = `${currentRef.replace("#", "BK-")}`;
    const text = [
      "Cleenzy · Booking invoice", `Reference: ${label}`, `Customer: ${booking.customer_name ?? ""}`,
      `Service: ${booking.package_name}`, `Scheduled: ${appointment(booking.scheduled_at)}`, "",
      ...((booking.price_lines ?? []).map(line => `${line.label}: ${money(line.amount)}`)),
      `Subtotal: ${money(booking.subtotal)}`, `Tax: ${money(finance.tax)}`, `Total: ${money(finance.total)}`,
      `Recorded payments: ${money(finance.paid)}`, `Recorded refunds: ${money(finance.refunded)}`,
    ].join("\n");
    const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const url = URL.createObjectURL(new Blob([`<!doctype html><html lang="en"><meta charset="utf-8"><title>Cleenzy invoice</title><pre>${escape(text)}</pre></html>`], { type: "text/html" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `cleenzy-invoice-${label}.html`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const pricing = <Card title="Pricing & Payout" icon="credit-card">
    <dl className="bd-key-values">
      <div><dt>Subtotal (before tax)</dt><dd>{booking.subtotal === undefined ? "Unavailable" : money(booking.subtotal)}</dd></div>
      <div><dt>Tax</dt><dd>{finance?.tax ? money(finance.tax) : "Not recorded"}</dd></div>
      <div><dt>Total amount</dt><dd>{finance?.total ? money(finance.total) : "Not recorded"}</dd></div>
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
              {editable && ["offered", "assigned"].includes(booking.status) && !canAssign && <p className="bd-muted">
                {hasFutureSlot ? "No available cleaners match this service, area and time." : "Reschedule to a future appointment before assigning a cleaner."}
              </p>}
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
            {finance && <Card title="Payment and payout records" icon="credit-card" className="bd-span">
              <dl className="bd-key-values">
                <div><dt>Payments received</dt><dd>{money(finance.paid)}</dd></div>
                <div><dt>Refunds recorded</dt><dd>{money(finance.refunded)}</dd></div>
                <div><dt>Cleaner payouts recorded</dt><dd>{money(finance.paid_out)}</dd></div>
              </dl>
              <ul className="bd-offers">{finance.transactions.map(item => <li key={`${item.kind}-${item.reference}`}>
                <strong>{item.kind} · {money(item.amount)}</strong><span>{item.reference} · {appointment(item.at)}</span>
              </li>)}</ul>
              <div className="bd-toolbar">
                {!finance.transactions.length && <button className="bd-outline" type="button" disabled={busy} onClick={() => open("set_tax")}>Record Tax</button>}
                <button className="bd-outline" type="button" disabled={busy} onClick={() => open("record_transaction")}>Record Transaction</button>
              </div>
            </Card>}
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
            {(statusActions.length > 0 || Boolean(booking.status_options?.length)) && <label className="bd-status-select">
              <span className="sr-only">Change booking status</span><BookingIcon name="chevron-down" />
              <select value="" aria-label="Change booking status" disabled={busy} onChange={event => {
                const value = event.target.value;
                if (value.startsWith("status:")) { setTargetStatus(value.slice(7)); open("admin_status"); }
                else open(value as Dialog);
              }}>
                <option value="" disabled>{booking.status_label}</option>
                {statusActions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                {booking.status_options?.map(item => <option key={item.value} value={`status:${item.value}`}>
                  {item.value === "review" ? "Reopen for review" : `Mark as ${item.label.toLowerCase()}`}
                </option>)}
              </select>
            </label>}
          </div>
        </Card>
        <Card title="Quick Actions" icon="arrow-right">
          <div className="bd-quick">
            {editable && <>
              <button type="button" disabled={busy} onClick={() => open("reschedule")}><BookingIcon name="calendar-check" />Reschedule Booking</button>
              {!finance?.transactions.length && <button type="button" disabled={busy} onClick={() => open("revise_quote")}><BookingIcon name="grid" />Revise Service & Quote</button>}
            </>}
            {booking.status_options?.some(item => item.value === "cancelled") &&
              <button type="button" className="bd-danger" disabled={busy} onClick={() => { setTargetStatus("cancelled"); open("admin_status"); }}>
                <BookingIcon name="close" />Cancel Booking
              </button>}
            {canManage && <button type="button" className="bd-message" disabled={busy} onClick={() => { setRecipient("customer"); open("message"); }}>
              <BookingIcon name="user" />Message Customer
            </button>}
            {canManage && booking.assigned_provider && <button type="button" className="bd-message" disabled={busy} onClick={() => { setRecipient("cleaner"); open("message"); }}>
              <BookingIcon name="user" />Message Cleaner
            </button>}
            {booking.customer_email && <a className="bd-message" href={mailTo(booking.customer_email, currentRef)}><BookingIcon name="user" />Email Customer</a>}
            {booking.provider_email && <a className="bd-message" href={mailTo(booking.provider_email, currentRef)}><BookingIcon name="user" />Email Cleaner</a>}
            {canManage && booking.help_requested_at && <button type="button" disabled={busy} onClick={() => void mutate("resolve_help")}><BookingIcon name="check-circle" />Resolve Help Request</button>}
            <button type="button" onClick={printSummary}><BookingIcon name="arrow-right" />Print Booking Summary</button>
            {finance?.total && <button type="button" onClick={downloadInvoice}><BookingIcon name="credit-card" />Download Invoice</button>}
          </div>
          {!finance?.total && <p className="bd-muted bd-action-note">Record the tax amount under Offers &amp; Payout to enable invoice download.</p>}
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
                {booking.status === "review" && <label>Customer email<input type="email" name="customer_email" defaultValue={booking.customer_email ?? ""} /></label>}
                <p className="bd-muted">Use Revise Service &amp; Quote if the service area changes.</p>
              </>}
              {modal === "note" && <label>Internal note<textarea name="note" required maxLength={1000} rows={4} /></label>}
              {modal === "assign" && <>
                <label>Eligible cleaner<select name="provider" required defaultValue="">
                  <option value="" disabled>Select cleaner</option>{candidates.map(candidate => <option key={candidate.id} value={candidate.id}>
                    {candidate.name} · {accepted.has(candidate.id) ? "Accepted" : "Direct assignment"}
                  </option>)}
                </select></label>
                <p className="bd-muted">Direct assignment skips offer acceptance. Cleaner availability is checked again before saving.</p>
              </>}
              {modal === "admin_status" && <p>Confirm changing this booking to <strong>{booking.status_options?.find(item => item.value === targetStatus)?.label}</strong>.
                {targetStatus === "cancelled" && " Open offers and the current assignment will close. Any refund must be recorded separately."}
                {targetStatus === "offered" && " Confirm the customer approved this quote before releasing the booking to cleaners."}
              </p>}
              {modal === "message" && <>
                <label>Message to {recipient}<textarea name="note" required maxLength={1000} rows={4} /></label>
                {messagesError && <p role="alert">{messagesError}</p>}
                {messages.length > 0 && <ul className="bd-offers">{messages.map(item => <li key={item.id}>
                  <strong>{item.recipient} · {appointment(item.at)}</strong><span>{item.body}</span>
                </li>)}</ul>}
              </>}
              {modal === "set_tax" && <label>Tax amount (CAD)<input name="tax" type="number" min={0} step=".01" defaultValue={finance?.tax ?? ""} required /></label>}
              {modal === "record_transaction" && <>
                <p>Record money already handled outside Cleenzy. This does not move funds.</p>
                <label>Transaction type<select name="transaction_kind" required>
                  <option value="payment">Payment received</option><option value="refund">Refund issued</option><option value="payout">Cleaner payout sent</option>
                </select></label>
                <label>Amount (CAD)<input name="amount" type="number" min=".01" step=".01" required /></label>
                <label>External reference<input name="transaction_reference" maxLength={120} required /></label>
              </>}
              {modal === "revise_quote" && <>
                <p>Saving releases the current assignment and offers. The updated quote will require customer approval.</p>
                <label>Service package<select name="variant" required value={selectedPackage || ""} onChange={event => setSelectedPackage(Number(event.target.value))}>
                  <option value="">Select a service package</option>
                  {packages.map(item => <option key={item.id} value={item.id}>{item.service_name} · {item.name} · {money(item.price)}</option>)}
                </select></label>
                <div key={selectedPackage}>{activePackage?.add_ons.map(option => <label key={option.id} className="bd-addon">
                  <input type="checkbox" name="add_ons" value={option.id} defaultChecked={booking.add_on_ids?.includes(option.id)} />{option.name} · {money(option.price)}
                </label>)}</div>
                <label>Service area<select name="zone" defaultValue={booking.zone} required>
                  {zones.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select></label>
                <label>Service address<input name="address" defaultValue={booking.address} maxLength={240} required /></label>
                {booking.kind === "moving" && <>
                  <label>Destination<input name="destination" defaultValue={booking.destination} maxLength={240} required /></label>
                  <label>Destination area<select name="destination_zone" defaultValue={booking.destination_zone} required>
                    {zones.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                  </select></label>
                  <label>Route distance (km)<input type="number" name="distance_km" min={0} step=".01" defaultValue={booking.distance_km ?? ""} required /></label>
                </>}
                <label>Cleaner payout (CAD)<input name="payout" type="number" min={0} step=".01" defaultValue={booking.payout ?? ""} /></label>
                <label>Adjustment (CAD)<input name="adjustment" type="number" min={0} step=".01" /></label>
              </>}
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
              {["assign", "reschedule", "cancel", "unassign", "release", "admin_status", "revise_quote"].includes(modal) &&
                <label>Reason<input name="reason" maxLength={120} required={["assign", "reschedule", "admin_status", "revise_quote"].includes(modal)} /></label>}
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
