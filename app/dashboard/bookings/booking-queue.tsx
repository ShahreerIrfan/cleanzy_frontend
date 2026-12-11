"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { refreshBookingQueue } from "../../booking/actions";
import { zones, type Booking, type BookingQueue, type Provider, type QueueTab } from "../../booking/types";
import { BookingIcon, bookingListParams, bookingPath, bookingReference } from "./booking-visuals";

const tabs: [QueueTab, string, string][] = [
  ["all", "Total Bookings", "calendar-days"], ["attention", "Needs Attention", "user"],
  ["today", "Today’s Schedule", "calendar-days"], ["in_progress", "In Progress", "check-circle"],
];
const dateFormat = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Toronto" });
const timeFormat = new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "2-digit", timeZone: "America/Toronto" });

function statusAppearance(item: Booking) {
  if (item.status === "cancelled") return { style: "neutral", icon: "status-needs-attention", label: item.status_label };
  if (item.status === "complete") return { style: "success", icon: "status-completed", label: "Completed" };
  if (item.status === "active" || item.status === "in_transit") return { style: "success", icon: "status-in-progress", label: item.status === "active" ? "In Progress" : item.status_label };
  if (item.help_requested_at || item.status === "review") return { style: "attention", icon: "status-needs-attention", label: "Needs Attention" };
  if (item.status === "assigned") return { style: "scheduled", icon: "status-scheduled", label: "Scheduled" };
  return { style: "scheduled", icon: "status-scheduled", label: item.status_label };
}

function BookingRow({ item, index, canManage }: { item: Booking; index: number; canManage: boolean }) {
  const reference = bookingReference(item.id, item.reference);
  const path = bookingPath(item);
  const status = statusAppearance(item);
  const [service, ...packageParts] = item.package_name.split(" · ");
  const customer = item.customer_name || "Customer";
  const initials = customer.trim().split(/\s+/).slice(0, 2).map(word => word.charAt(0).toUpperCase()).join("");
  const appointment = item.emergency ? "Emergency appointment" : packageParts.join(" · ") || (item.kind === "moving" ? "Moving appointment" : "Cleaning appointment");
  const area = zones.find(([key]) => key === item.zone)?.[1] ?? item.zone;
  const scheduled = new Date(item.scheduled_at);
  return <tr>
    <td><span className="bk-row-number">{index}</span></td>
    <td><Link href={path} className="bk-reference" title={item.id}>{reference}</Link></td>
    <td><div className="bk-cell-icon"><span className="bk-customer-avatar" aria-hidden="true">{initials}</span>
      <div><strong>{customer}</strong>{item.customer_email && <small title={item.customer_email}>{item.customer_email}</small>}</div>
    </div></td>
    <td><div className="bk-cell-icon bk-service"><BookingIcon name="broom" /><div><strong>{service}</strong><small>{appointment}</small></div></div></td>
    <td><div className="bk-cell-icon bk-date"><BookingIcon name="calendar" />
      <time dateTime={item.scheduled_at}><strong>{dateFormat.format(scheduled)}</strong>
        <small><BookingIcon name="clock" />{timeFormat.format(scheduled)}</small></time>
    </div></td>
    <td><div className="bk-cell-icon bk-area"><BookingIcon name="map-pin" />{area}</div></td>
    <td><div className="bk-cell-icon"><BookingIcon name="user" />{item.provider_name || "Unassigned"}</div></td>
    <td><span className="bk-status" data-tone={status.style} title={item.status_label}><BookingIcon name={status.icon} colored />{status.label}</span></td>
    <td><div className="bk-row-actions">
      <Link href={path} aria-label={`View booking ${reference}`} title="View booking"><BookingIcon name="eye" /></Link>
      {canManage && <Link href={path + "#booking-management"} aria-label={`Manage booking ${reference}`} title="Manage booking">
        <BookingIcon name="more-horizontal" />
      </Link>}
    </div></td>
  </tr>;
}
const statuses = [
  ["review", "Quote review"], ["approval", "Awaiting customer approval"], ["offered", "Dispatching"],
  ["assigned", "Assigned"], ["en_route", "On the way"], ["active", "In progress"], ["in_transit", "In transit"],
  ["complete", "Completed"], ["cancelled", "Cancelled"],
];

export default function AdminBookingQueue({ initial, providers, services, canManage }: {
  initial: BookingQueue; providers: Provider[]; services: { id: number; name: string }[]; canManage: boolean;
}) {
  const [results, setResults] = useState(initial);
  const [tab, setTab] = useState<QueueTab>(bookingListParams.queue);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const query = useRef<Record<string, string>>({ ...bookingListParams });
  const sequence = useRef(0);

  const refresh = useCallback(async (showLoading = false) => {
    const current = ++sequence.current;
    if (showLoading) setLoading(true);
    try {
      const result = await refreshBookingQueue(query.current);
      if (current !== sequence.current) return;
      if (result.data) {
        setResults(result.data);
        setError("");
      } else if (showLoading) setError(result.error);
    } catch {
      if (showLoading && current === sequence.current) setError("The booking queue could not be refreshed.");
    } finally {
      if (current === sequence.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 15_000);
    return () => { clearInterval(timer); sequence.current += 1; };
  }, [refresh]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const filters: Record<string, string> = { ...bookingListParams, queue: tab };
    for (const [name, value] of new FormData(event.currentTarget)) {
      if (typeof value === "string" && value.trim()) filters[name] = value.trim();
    }
    query.current = filters;
    void refresh(true);
  }

  function selectTab(queue: QueueTab) {
    setTab(queue);
    query.current = { ...query.current, queue };
    delete query.current.page;
    if (queue === "today") delete query.current.date;
    void refresh(true);
  }

  function goToPage(page: number) {
    query.current = { ...query.current, page: String(page) };
    void refresh(true);
  }

  const pageSize = Number(bookingListParams.page_size);
  const first = results.total ? (results.page - 1) * pageSize + 1 : 0;
  const pageStart = Math.min(Math.max(1, results.page - 1), Math.max(1, results.pages - 2));
  const pages = Array.from({ length: Math.min(3, results.pages) }, (_, index) => pageStart + index);
  return <section className="bk-screen" aria-label="Booking operations">
    <header className="bk-hero">
      <div className="bk-hero-label"><BookingIcon name="calendar-check" />Booking Management</div>
      <h1>Bookings</h1><p>Manage and track all cleaning bookings in one place.</p>
    </header>
    <div className="bk-body">
    <div className="bk-metrics" role="group" aria-label="Booking views">
      {tabs.map(([key, label, icon]) => <button className="bk-metric" type="button" key={key} data-view={key}
        aria-pressed={tab === key} onClick={() => selectTab(key)}>
        <span className="bk-metric-icon"><BookingIcon name={icon} /></span>
        <span className="bk-metric-copy"><span>{label}</span><strong>{results.counts[key]}</strong></span>
      </button>)}
    </div>
    <form className="bk-filters" onSubmit={applyFilters}>
      <label className="bk-search"><BookingIcon name="search" /><input aria-label="Search bookings" name="search" type="search"
        placeholder="Search by booking ID, customer or address…" maxLength={120} /></label>
      <label>Status<select name="status"><option value="">All statuses</option>
        {statuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select></label>
      <label>Service<select name="service"><option value="">All services</option>
        {services.map(service => <option value={service.id} key={service.id}>{service.name}</option>)}
      </select></label>
      <label>Area<select name="zone"><option value="">All areas</option>
        {zones.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select></label>
      <label>Cleaner<select name="provider"><option value="">All cleaners</option>
        {providers.filter(provider => provider.provider_id !== null).map(provider =>
          <option value={provider.provider_id ?? ""} key={provider.id}>{provider.name}</option>)}
      </select></label>
      {tab !== "today" && <label>Service date<input name="date" type="date" max="9999-12-30" /></label>}
      <button type="submit" className="bk-apply" disabled={loading}><BookingIcon name="filter" />Apply Filters</button>
    </form>
    <section className="bk-panel" aria-labelledby="booking-table-title" aria-busy={loading}>
      <header className="bk-panel-heading">
        <h2 id="booking-table-title">Bookings <span>({results.items.length})</span></h2>
        <button type="button" className="bk-refresh" disabled={loading} onClick={() => void refresh(true)}>
          <BookingIcon name="refresh" />Refresh
        </button>
      </header>
      {error && <p role="alert" className="bk-message booking-error">{error}</p>}
      <div className="bk-table-scroll" role="region" aria-label="Booking list" tabIndex={0}>
        <table className="bk-table">
          <thead><tr>{["#", "Booking ID", "Customer", "Service", "Date & Time", "Area", "Cleaner", "Status", "Actions"].map(label =>
            <th scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>{results.items.map((item, index) => <BookingRow key={item.id} item={item} index={first + index} canManage={canManage} />)}</tbody>
        </table>
      </div>
      {results.items.length === 0 && !loading && <p className="bk-message">No bookings match this view.</p>}
      <footer className="bk-panel-footer">
        <p role="status">{loading ? "Loading bookings…" : results.total
          ? `Showing ${first}–${first + results.items.length - 1} of ${results.total} bookings` : "Showing 0 bookings"}</p>
        {results.pages > 1 && <nav className="bk-pagination" aria-label="Booking pagination">
          <button type="button" aria-label="Previous page" disabled={loading || results.page === 1}
            onClick={() => goToPage(results.page - 1)}><BookingIcon name="chevron-left" /></button>
          {pages.map(page => <button type="button" key={page} aria-label={`Page ${page}`}
            aria-current={results.page === page ? "page" : undefined} disabled={loading || results.page === page}
            onClick={() => goToPage(page)}>{page}</button>)}
          <button type="button" aria-label="Next page" disabled={loading || results.page >= results.pages}
            onClick={() => goToPage(results.page + 1)}><BookingIcon name="chevron-right" /></button>
        </nav>}
      </footer>
    </section>
    </div>
  </section>;
}
