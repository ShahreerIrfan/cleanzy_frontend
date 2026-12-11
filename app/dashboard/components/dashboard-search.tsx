"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import DashboardIcon from "./dashboard-icon";

const destinations = [
  { title: "Admin Dashboard", href: "/dashboard" },
  { title: "Bookings", href: "/dashboard/bookings" },
  { title: "Services & Pricing", href: "/dashboard/services" },
  { title: "Customers & Cleaners Metrics", href: "/dashboard#key-metrics" },
  { title: "Revenue Overview", href: "/dashboard#revenue" },
  { title: "Bookings Status", href: "/dashboard#booking-status" },
  { title: "Top Cleaners", href: "/dashboard#top-cleaners" },
];

export default function DashboardSearch({ placeholder = "Search dashboard..." }: { placeholder?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const matches = destinations.filter(item => item.title.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  return (
    <div className="dash-search" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} onKeyDown={event => {
      if (event.key === "Escape") {
        input.current?.focus();
        setOpen(false);
      }
    }}>
      <div className="dash-control">
        <DashboardIcon name="search" />
        <input ref={input} type="search" aria-label="Search dashboard sections" placeholder={placeholder}
          value={query} onChange={event => { setQuery(event.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} />
        <kbd aria-hidden="true">⌘ K</kbd>
      </div>
      {open && (
        <div className="dash-popover dash-search-results">
          {matches.length ? <ul>{matches.map(({ title, href }) => (
            <li key={href}><Link href={href} onClick={() => { setOpen(false); setQuery(""); }}>{title}</Link></li>
          ))}</ul> : <p role="status">No matching dashboard sections.</p>}
        </div>
      )}
    </div>
  );
}
