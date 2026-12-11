"use client";

import { useEffect, useState } from "react";
import { bookingInbox, replyToBookingMessage } from "./actions";
import { appointment, type BookingMessage } from "./types";

export default function BookingInbox() {
  const [items, setItems] = useState<BookingMessage[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState<number>();
  const [notice, setNotice] = useState("");

  async function refresh(read = false) {
    try {
      const result = await bookingInbox(read);
      if (result.data) { setItems(result.data); setError(""); }
      else setError(result.error ?? "Booking notifications could not be loaded.");
    } catch { setError("Booking notifications could not be loaded."); }
  }
  useEffect(() => {
    const first = setTimeout(() => void refresh(), 0);
    const timer = setInterval(() => { if (document.visibilityState === "visible") void refresh(); }, 15_000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, []);

  return <details className="booking-config" onToggle={event => { if (event.currentTarget.open) void refresh(); }}>
    <summary>Booking inbox · {items.filter(item => !item.read_at).length} unread</summary>
    {error && <p role="alert" className="booking-error">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    <button type="button" className="booking-secondary" disabled={busy || !items.some(item => !item.read_at)} onClick={async () => {
      setBusy(true);
      await refresh(true);
      setBusy(false);
    }}>Mark all read</button>
    {items.length ? <ul>{items.map(item => <li className="booking-card" key={item.id}>
      <strong>{item.sender} · {item.booking.toUpperCase()}</strong>
      <p>{item.body}</p><small>{appointment(item.at)}{!item.read_at && " · Unread"}</small>
      {item.can_reply && reply !== item.id && <button className="booking-secondary" type="button" onClick={() => {
        setReply(item.id);
        setNotice("");
      }}>Reply</button>}
      {reply === item.id && <form className="booking-inline-form" onSubmit={async event => {
        event.preventDefault();
        const body = String(new FormData(event.currentTarget).get("reply") ?? "");
        setBusy(true);
        setError("");
        try {
          const result = await replyToBookingMessage(item.id, body);
          if (result.data) { setItems(result.data); setReply(undefined); setNotice("Reply sent."); }
          else setError(result.error ?? "Reply could not be sent.");
        } catch { setError("Reply could not be sent."); }
        finally { setBusy(false); }
      }}>
        <label>Your reply<textarea name="reply" maxLength={1000} rows={3} disabled={busy} required /></label>
        <button className="booking-secondary" type="submit" disabled={busy}>Send reply</button>
        <button className="booking-secondary" type="button" onClick={() => setReply(undefined)} disabled={busy}>Cancel</button>
      </form>}
    </li>)}</ul> : <p>No booking messages.</p>}
  </details>;
}
