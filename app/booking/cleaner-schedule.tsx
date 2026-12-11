"use client";

import { useState, type FormEvent } from "react";
import { saveAvailabilityWindows } from "./actions";
import { appointment, type AvailabilitySchedule } from "./types";

export default function CleanerSchedule({ initial }: { initial: AvailabilitySchedule }) {
  const [windows, setWindows] = useState(initial.windows);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(next: AvailabilitySchedule["windows"]) {
    setBusy(true);
    setError("");
    try {
      const result = await saveAvailabilityWindows(next);
      if (result.data) setWindows(result.data.windows);
      else setError(result.error);
      return Boolean(result.data);
    } catch {
      setError("Your schedule could not be saved.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const start = new Date(String(data.get("start")));
    const end = new Date(String(data.get("end")));
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) {
      setError("Choose a valid start and end time.");
      return;
    }
    if (await save([...windows, { starts_at: start.toISOString(), ends_at: end.toISOString() }])) form.reset();
  }

  return <details className="booking-config">
    <summary>Scheduled availability</summary>
    <p>{windows.length ? "Offers must fit within one of your saved windows." : "No windows set. Dispatch uses your general coverage."}</p>
    <ul>{windows.map((item, index) => <li key={item.starts_at}>
      {appointment(item.starts_at)} – {appointment(item.ends_at)}{" "}
      <button type="button" className="dash-link" disabled={busy} onClick={() => void save(windows.filter((_, current) => current !== index))}>Remove</button>
    </li>)}</ul>
    <form onSubmit={add} className="booking-inline-form">
      <label>Start (your local time)<input type="datetime-local" name="start" required /></label>
      <label>End (your local time)<input type="datetime-local" name="end" required /></label>
      <button type="submit" className="booking-secondary" disabled={busy}>Add availability</button>
    </form>
    {error && <p role="alert" className="booking-error">{error}</p>}
  </details>;
}
