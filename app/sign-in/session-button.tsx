"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

export default function SessionButton({ action, fallback }: { action: "refresh" | "logout"; fallback?: ReactNode }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(action === "refresh");
  const request = useRef<Promise<void> | null>(null);

  async function updateSession() {
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/auth/" + action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (response.ok || response.status === 401) {
        if (action === "refresh" && response.ok) router.refresh();
        else window.location.replace("/sign-in");
        return;
      }
      const result = await response.json();
      setError(result.error ?? "Please try again.");
    } catch {
      setError("Sign-in is temporarily unavailable. Try again shortly.");
    }
    setPending(false);
  }

  useEffect(() => {
    if (action === "refresh") request.current ??= updateSession();
    // Start one refresh when the server renders an expired access token.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action]);

  if (action === "refresh" && pending) return fallback ?? <p role="status">Restoring your session…</p>;

  const controls = (
    <>
      <button className="dashboard-action" type="button" disabled={pending} onClick={updateSession}>
        {action === "refresh" ? "Retry" : pending ? "Signing out…" : "Sign out"}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
  return action === "refresh" && fallback ? <div className="dash-session-state">{controls}</div> : controls;
}
