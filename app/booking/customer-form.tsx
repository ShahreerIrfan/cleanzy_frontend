"use client";

import { useRef, useState, type FormEvent } from "react";
import { quoteBooking, submitBooking } from "./actions";
import { money, zones, type Package, type Quote } from "./types";

function validSchedule(scheduled: Date, emergency: boolean) {
  const requested = scheduled.getTime();
  const now = Date.now();
  return Number.isFinite(requested) && requested > now && (emergency || requested >= now + 7 * 86_400_000);
}

export default function CustomerForm({ packages, submitted }: { packages: Package[]; submitted: () => Promise<void> }) {
  const [selected, setSelected] = useState("");
  const [quote, setQuote] = useState<Quote>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const key = useRef<string | undefined>(undefined);
  const variant = packages.find(item => String(item.id) === selected);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!variant || busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const scheduled = new Date(String(data.get("scheduled_at")));
    const emergency = data.has("emergency");
    if (!validSchedule(scheduled, emergency)) {
      setMessage("Choose a future date at least seven days ahead, or request emergency review.");
      return;
    }
    const body = {
      variant: variant.id, zone: data.get("zone"), address: data.get("address"),
      scheduled_at: scheduled.toISOString(), emergency, needs_review: data.has("needs_review"),
      notes: data.get("notes"), add_ons: data.getAll("add_ons").map(Number),
      ...(variant.kind === "moving" ? {
        destination: data.get("destination"), destination_zone: data.get("destination_zone"), distance_km: data.get("distance_km"),
      } : {}),
    };
    setBusy(true);
    setMessage("");
    try {
      if (quote) {
        key.current ??= crypto.randomUUID();
        const result = await submitBooking({ ...body, request_key: key.current, expected_subtotal: quote.subtotal });
        if (result.error) setMessage(result.error);
        else {
          form.reset();
          setSelected("");
          setQuote(undefined);
          key.current = undefined;
          setMessage("Booking request submitted.");
          await submitted();
        }
      } else {
        const result = await quoteBooking(body);
        if (result.error) setMessage(result.error);
        else setQuote(result.data);
      }
    } catch {
      setMessage("The request could not be completed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!packages.length) return <p>No bookable packages are available yet.</p>;

  return (
    <form className="booking-form" onSubmit={submit} onChange={() => {
      setQuote(undefined); setMessage(""); key.current = undefined;
    }}>
      <h2>Book a service</h2>
      <fieldset disabled={busy}>
        <label>Package<select value={selected} required onChange={event => setSelected(event.target.value)}>
          <option value="">Select a package</option>
          {packages.map(item => <option key={item.id} value={item.id}>
            {item.service_name} · {item.name} · {money(item.price)}{item.kind === "moving" ? ` · ${item.crew_size} movers` : ""}
          </option>)}
        </select></label>
        {variant && <>
          <div className="booking-fields">
            <label>{variant.kind === "moving" ? "Pickup address" : "Service address"}<input name="address" maxLength={240} required /></label>
            <label>{variant.kind === "moving" ? "Pickup region" : "GTA region"}<select name="zone">{zones.map(([key, label]) =>
              <option key={key} value={key}>{label}</option>)}</select></label>
            {variant.kind === "moving" && <>
              <label>Drop-off address<input name="destination" maxLength={240} required /></label>
              <label>Drop-off region<select name="destination_zone">{zones.map(([key, label]) =>
                <option key={key} value={key}>{label}</option>)}</select></label>
              <label>Estimated route distance (km)<input type="number" name="distance_km" min={0} step=".01" max="99999.99" required /></label>
              <p>Parking must be arranged. Included distance: {variant.included_km} km, then {money(variant.extra_km_rate)} per km.</p>
            </>}
            <label>Requested date and time (your device time)<input type="datetime-local" name="scheduled_at" required /></label>
          </div>
          {variant.add_ons.length > 0 && <fieldset className="booking-addons"><legend>Add-ons</legend>
            {variant.add_ons.map(option => <label className="booking-check" key={option.id}>
              <input type="checkbox" name="add_ons" value={option.id} />{option.name} · {money(option.price)}
            </label>)}</fieldset>}
          <label className="booking-check"><input type="checkbox" name="emergency" />Emergency booking request</label>
          <label className="booking-check"><input type="checkbox" name="needs_review" />Stairs, materials, heavy dirt or extra time need a quote</label>
          <label>Access or special requirements<textarea name="notes" rows={2} maxLength={500} /></label>
          {quote && <div className="booking-quote">
            {quote.price_lines.map((item, index) => <p key={index}>{item.label} · {money(item.amount)}</p>)}
            <strong>Estimated subtotal before tax: {money(quote.subtotal)}</strong>
            <p>Additional charges may require a reviewed quote. No payment is collected here.</p>
          </div>}
          <button type="submit" className="dashboard-action">{busy ? "Working…" : quote ? "Request booking" : "Get estimate"}</button>
        </>}
      </fieldset>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
