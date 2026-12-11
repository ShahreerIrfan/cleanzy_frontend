"use client";

import { useState, type FormEvent } from "react";
import { appointment, zones } from "../../booking/types";
import { loadCleanerApplications, reviewCleaner } from "./actions";
import { applicationStatuses, type ApplicationPage, type CleanerApplication, type CleanerStatus } from "./types";

export default function CleanerQueue({ initial, canReview }: { initial: ApplicationPage; canReview: boolean }) {
  const [results, setResults] = useState(initial);
  const [filter, setFilter] = useState<CleanerStatus | "">("PENDING");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number>();
  const [decision, setDecision] = useState("approve");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  async function load(status: CleanerStatus | "", nextPage: number) {
    const result = await loadCleanerApplications(status, nextPage);
    if (result.data) {
      setResults(result.data);
      setFilter(status);
      setPage(nextPage);
      return true;
    }
    setError(result.error ?? "Cleaner applications could not be loaded.");
    return false;
  }

  async function refresh(status: CleanerStatus | "", nextPage: number) {
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      if (await load(status, nextPage)) setSelected(undefined);
    } catch {
      setError("Cleaner applications could not be loaded.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>, application: CleanerApplication) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setFeedback("");
    try {
      const result = await reviewCleaner(application.id, decision, String(fields.get("note") ?? ""), fields.has("background"));
      if (result.data) {
        const updated = result.data;
        setSelected(undefined);
        setResults(current => ({ ...current, results: current.results.map(item => item.id === updated.id ? updated : item) }));
        setFeedback(`${application.name} was marked ${updated.status.toLowerCase()}.`);
        await load(filter, 1);
      } else setError(result.error ?? "This review could not be saved.");
    } catch {
      setError("This review could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="cleaner-queue" aria-labelledby="cleaners-title">
    <header className="dash-intro"><div>
      <h1 id="cleaners-title">Cleaner applications</h1>
      <p>Review applicants and manage access to cleaning jobs.</p>
    </div></header>
    <div className="cleaner-queue-controls">
      <label>Application status <select value={filter} disabled={busy} onChange={event => void refresh(event.target.value as CleanerStatus | "", 1)}>
        <option value="">All statuses</option>
        {applicationStatuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select></label>
      <button type="button" className="cleaner-secondary" disabled={busy} onClick={() => void refresh(filter, page)}>Refresh</button>
    </div>
    {feedback && <p role="status">{feedback}</p>}
    {error && <p className="cleaner-error" role="alert">{error}</p>}
    <p>{results.count} {results.count === 1 ? "application" : "applications"}</p>
    {results.results.length === 0 && <p className="cleaner-card">No applications match this status.</p>}
    <div aria-busy={busy} className="cleaner-cards">
      {results.results.map(application => {
        const reviewable = canReview && application.status !== "REJECTED";
        const active = selected === application.id;
        return <article className="cleaner-card" key={application.id}>
          <header><div><h2>{application.name}</h2><p>Applied {appointment(application.submitted_at)}</p></div>
            <span className="cleaner-status" data-status={application.status}>{applicationStatuses.find(([key]) => key === application.status)?.[1]}</span>
          </header>
          <dl>
            <div><dt>Contact</dt><dd>{application.email} · {application.contact_phone}</dd></div>
            <div><dt>Service areas</dt><dd>{application.service_zones.map(zone => zones.find(([value]) => value === zone)?.[1] ?? zone).join(", ")}</dd></div>
            <div><dt>Experience</dt><dd>{application.years_experience} years · {application.experience}</dd></div>
            {application.reviewed_at && <div><dt>Last review</dt><dd>{appointment(application.reviewed_at)}{application.reviewed_by && <> · {application.reviewed_by}</>}{application.review_note && <> · {application.review_note}</>}</dd></div>}
          </dl>
          {reviewable && !active && <button type="button" className="cleaner-secondary" disabled={busy} onClick={() => {
            setDecision(application.status === "APPROVED" ? "suspend" : "approve");
            setError("");
            setSelected(application.id);
          }}>{application.status === "APPROVED" ? "Manage access" : "Review application"}</button>}
          {reviewable && active && <form onSubmit={event => void submit(event, application)}>
            <fieldset disabled={busy}>
              <label>Decision <select value={decision} onChange={event => setDecision(event.target.value)}>
                {application.status !== "APPROVED" && <option value="approve">Approve cleaner</option>}
                {application.status === "PENDING" && <option value="reject">Reject application</option>}
                {application.status === "APPROVED" && <option value="suspend">Suspend cleaner access</option>}
              </select></label>
              {decision === "approve" && <label className="cleaner-check"><input type="checkbox" name="background" required />
                I have completed and verified the cleaner’s background check.
              </label>}
              <label>Internal review note<textarea name="note" maxLength={500} rows={3} required={decision !== "approve"} /></label>
              <div className="cleaner-queue-controls">
                <button type="submit" className="dashboard-action">{busy ? "Saving…" : "Save decision"}</button>
                <button type="button" className="cleaner-secondary" onClick={() => setSelected(undefined)}>Cancel</button>
              </div>
            </fieldset>
          </form>}
        </article>;
      })}
    </div>
    {(results.previous || results.next) && <nav className="cleaner-queue-controls" aria-label="Application pages">
      <button className="cleaner-secondary" type="button" disabled={busy || !results.previous} onClick={() => void refresh(filter, page - 1)}>Previous</button>
      <span>Page {page}</span>
      <button className="cleaner-secondary" type="button" disabled={busy || !results.next} onClick={() => void refresh(filter, page + 1)}>Next</button>
    </nav>}
  </section>;
}
