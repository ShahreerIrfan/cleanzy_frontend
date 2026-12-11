"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { refreshBookingQueue } from "../../booking/actions";
import { BookingCard } from "../../booking/booking-list";
import { zones, type BookingQueue, type Provider, type QueueTab } from "../../booking/types";

const tabs: [QueueTab, string][] = [
  ["attention", "Needs Attention"], ["all", "All Bookings"], ["today", "Today’s Schedule"],
];
const statuses = [
  ["review", "Quote review"], ["approval", "Awaiting customer approval"], ["offered", "Dispatching"],
  ["assigned", "Assigned"], ["en_route", "On the way"], ["active", "In progress"], ["in_transit", "In transit"],
  ["complete", "Completed"], ["cancelled", "Cancelled"],
];

export default function AdminBookingQueue({ initial, providers, services, canManage }: {
  initial: BookingQueue; providers: Provider[]; services: { id: number; name: string }[]; canManage: boolean;
}) {
  const [results, setResults] = useState(initial);
  const [tab, setTab] = useState<QueueTab>("attention");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const query = useRef<Record<string, string>>({ queue: "attention" });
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
      } else setError(result.error);
    } catch {
      if (current === sequence.current) setError("The booking queue could not be refreshed.");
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
    const filters: Record<string, string> = { queue: tab };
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

  return <section className="booking-workflow booking-admin" aria-label="Booking operations">
    <header className="booking-queue-heading">
      <div><h1>Bookings</h1><p>Review requests, assign cleaners and track scheduled jobs.</p></div>
      <button type="button" className="booking-secondary" disabled={loading} onClick={() => void refresh(true)}>Refresh</button>
    </header>
    <div className="booking-queue-tabs" aria-label="Booking views">
      {tabs.map(([key, label]) => <button type="button" key={key} aria-pressed={tab === key} onClick={() => selectTab(key)}>
        <span>{label}</span><strong>{results.counts[key]}</strong>
      </button>)}
    </div>
    <form className="booking-form booking-filters" onSubmit={applyFilters}>
      <label>Search<input name="search" type="search" placeholder="Booking ID, customer or package" maxLength={120} /></label>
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
      <button type="submit" className="dashboard-action" disabled={loading}>Apply filters</button>
    </form>
    <div aria-busy={loading}>
      {error && <p role="alert" className="booking-error">{error}</p>}
      <p role="status">{loading ? "Loading bookings…" : `${results.total} ${results.total === 1 ? "booking" : "bookings"}`}</p>
      {results.items.length === 0 && !loading && <p className="booking-card">No bookings match this view.</p>}
      {!loading && results.items.map(item => <BookingCard key={item.id} item={item} audience="admin"
        canManage={canManage} changed={refresh} />)}
    </div>
    {results.pages > 1 && <nav className="booking-pagination" aria-label="Booking pagination">
      <button type="button" className="booking-secondary" disabled={loading || results.page === 1}
        onClick={() => goToPage(results.page - 1)}>Previous</button>
      <span>Page {results.page} of {results.pages}</span>
      <button type="button" className="booking-secondary" disabled={loading || results.page >= results.pages}
        onClick={() => goToPage(results.page + 1)}>Next</button>
    </nav>}
  </section>;
}
