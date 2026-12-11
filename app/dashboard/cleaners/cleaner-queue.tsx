"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { appointment, zones } from "../../booking/types";
import { BookingIcon } from "../bookings/booking-visuals";
import { exportCleanerApplications, loadCleanerApplications, reviewCleaner } from "./actions";
import { applicationStatuses, cleanerPageSize, type ApplicationPage, type CleanerApplication, type CleanerFilters, type CleanerMetric, type CleanerStatus } from "./types";

const emptyFilters: CleanerFilters = { status: "", area: "", search: "", experience: "", metric: "" };
const metrics: { key: CleanerMetric; label: string; icon: string; tone: string; status?: CleanerStatus }[] = [
  { key: "pending", label: "Pending Applications", icon: "document", tone: "gold", status: "PENDING" },
  { key: "under_review", label: "Under Review", icon: "users", tone: "green", status: "UNDER_REVIEW" },
  { key: "approved_week", label: "Approved This Week", icon: "check-circle", tone: "green" },
  { key: "rejected", label: "Rejected", icon: "close", tone: "red", status: "REJECTED" },
];
const experienceBands = [["0-2", "0–2 years"], ["3-5", "3–5 years"], ["6+", "6+ years"]];
const symbols = {
  email: "M3 5h18v14H3zM3 6l9 7 9-7",
  phone: "m8 3 3 5-2 2a13 13 0 0 0 5 5l2-2 5 3-1 4C12 22 2 12 4 4z",
  download: "M12 3v12m-4-4 4 4 4-4M4 15v5h16v-5",
  invite: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m10-3v6m-3-3h6",
  document: "M6 2h8l5 5v15H6zM14 2v6h5M9 12h7m-7 4h7",
};

function Icon({ name }: { name: keyof typeof symbols }) {
  return <svg aria-hidden="true" className="cleaner-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={symbols[name]} /></svg>;
}

function Avatar({ application }: { application: CleanerApplication }) {
  const [failed, setFailed] = useState(false);
  const initials = application.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "CL";
  if (!failed && application.profile_photo && /^https?:\/\//i.test(application.profile_photo)) {
    return <Image className="cleaner-avatar" src={application.profile_photo} alt="" width={54} height={54} unoptimized
      referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
  }
  return <span className="cleaner-avatar" aria-hidden="true">{initials}</span>;
}

function Status({ status }: { status: CleanerStatus }) {
  return <span className="cleaner-status" data-status={status}>
    {applicationStatuses.find(([value]) => value === status)?.[1]}
  </span>;
}

function Check({ label, state }: { label: string; state: "done" | "pending" | "failed" }) {
  return <li data-check={state}><BookingIcon name={state === "done" ? "check-circle" : state === "failed" ? "close" : "clock"} />{label}</li>;
}

function ApplicantChecks({ application }: { application: CleanerApplication }) {
  const background = application.checks?.background;
  return <ul className="cleaner-checks">
    <Check label={application.checks?.documents_submitted ? "Documents submitted" : "Documents pending"}
      state={application.checks?.documents_submitted ? "done" : "pending"} />
    <Check label={background === "VERIFIED" ? "Background check verified" : background === "REJECTED" ? "Background check failed" : "Background check pending"}
      state={background === "VERIFIED" ? "done" : background === "REJECTED" ? "failed" : "pending"} />
    <Check label={application.availability_confirmed ? "Availability confirmed" : "Availability pending"}
      state={application.availability_confirmed ? "done" : "pending"} />
  </ul>;
}

function regions(application: CleanerApplication) {
  return application.service_zones.map(zone => zones.find(([value]) => value === zone)?.[1] ?? zone).join(", ");
}

function phoneLabel(phone: string) {
  return phone.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, "+1 ($1) $2-$3");
}

export default function CleanerQueue({ initial, canReview }: { initial: ApplicationPage; canReview: boolean }) {
  const [results, setResults] = useState(initial);
  const [filters, setFilters] = useState<CleanerFilters>(emptyFilters);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<CleanerApplication>();
  const [modal, setModal] = useState<"profile" | "review" | "invite" | "more">();
  const [decision, setDecision] = useState("approve");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const sequence = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  async function refresh(query: CleanerFilters, nextPage: number, version: number) {
    try {
      const result = await loadCleanerApplications(query, nextPage);
      if (version !== sequence.current) return;
      if (result.data) {
        setResults(result.data);
        setPage(nextPage);
      } else setError(result.error ?? "Cleaner applications could not be loaded.");
    } catch {
      if (version === sequence.current) setError("Cleaner applications could not be loaded.");
    } finally {
      if (version === sequence.current) setLoading(false);
    }
  }

  function update(query: CleanerFilters, nextPage = 1, delay = 0) {
    if (timer.current) clearTimeout(timer.current);
    const version = ++sequence.current;
    setFilters(query);
    setError("");
    setLoading(true);
    if (delay) timer.current = setTimeout(() => void refresh(query, nextPage, version), delay);
    else void refresh(query, nextPage, version);
  }

  function show(next: typeof modal, application?: CleanerApplication) {
    setError("");
    setFeedback("");
    setSelected(application);
    setDecision(application?.status === "APPROVED" ? "suspend" : "approve");
    if (next === "invite") setInviteLink(new URL("/become-a-cleaner", window.location.origin).href);
    setModal(next);
    dialog.current?.showModal();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const result = await reviewCleaner(selected.id, decision, String(fields.get("note") ?? ""), fields.has("background"));
      if (result.data) {
        dialog.current?.close();
        setFeedback(`${selected.name} · ${applicationStatuses.find(([state]) => state === result.data?.status)?.[1]}.`);
        update(filters);
      } else setError(result.error ?? "This review could not be saved.");
    } catch {
      setError("This review could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    setBusy(true);
    setError("");
    try {
      const result = await exportCleanerApplications(filters);
      if (!result.csv) { setError(result.error ?? "Export could not be completed."); return; }
      const url = URL.createObjectURL(new Blob([result.csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "cleaner-applications.csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setError("Export could not be completed."); }
    finally { setBusy(false); }
  }

  const numberOfPages = Math.max(1, Math.ceil(results.count / cleanerPageSize));
  const startPage = Math.max(1, Math.min(page - 2, numberOfPages - 4));
  const first = results.count ? (page - 1) * cleanerPageSize + 1 : 0;
  const last = first ? first + results.results.length - 1 : 0;

  return <section className="cleaner-queue" aria-labelledby="cleaners-title">
    <header className="cleaner-heading">
      <h1 id="cleaners-title">Cleaner Applications</h1>
      <p>Review applicants and manage access to cleaning jobs.</p>
    </header>
    <div className="cleaner-metrics" role="group" aria-label="Application summary">
      {metrics.map(item => {
        const active = item.status ? filters.status === item.status : filters.metric === "approved_week";
        return <button type="button" key={item.key} className="cleaner-metric" data-tone={item.tone} aria-pressed={active}
          onClick={() => update({ ...filters, status: active ? "" : item.status ?? "", metric: !active && !item.status ? "approved_week" : "" })}>
          <span className="cleaner-metric-icon">{item.icon === "document" ? <Icon name="document" /> : <BookingIcon name={item.icon} />}</span>
          <span><span className="cleaner-metric-label">{item.label}</span><strong>{results.metrics?.[item.key] ?? 0}</strong></span>
        </button>;
      })}
    </div>
    <form className="cleaner-filters" onSubmit={event => { event.preventDefault(); update(filters); }}>
      <label className="cleaner-search"><BookingIcon name="search" />
        <input type="search" aria-label="Search applicants" maxLength={120} value={filters.search}
          placeholder="Search by applicant name, email, or phone..." onChange={event => update({ ...filters, search: event.target.value }, 1, 250)} />
      </label>
      <label>Status<select aria-label="Status" value={filters.status} onChange={event => update({ ...filters, status: event.target.value as CleanerStatus | "", metric: "" })}>
        <option value="">All statuses</option>{applicationStatuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select></label>
      <label>Area<select aria-label="Area" value={filters.area} onChange={event => update({ ...filters, area: event.target.value })}>
        <option value="">All areas</option>{zones.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select></label>
      <label>Experience<select aria-label="Experience" value={filters.experience} onChange={event => update({ ...filters, experience: event.target.value })}>
        <option value="">All experience</option>{experienceBands.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select></label>
      <div className="cleaner-filter-actions">
        <button type="button" className="cleaner-button" disabled={loading} onClick={() => update(filters, page)}><BookingIcon name="refresh" />Refresh</button>
        {canReview && <>
          <button type="button" className="cleaner-button" disabled={busy || loading} onClick={() => void download()}><Icon name="download" />Export</button>
          <button type="button" className="cleaner-primary" onClick={() => show("invite")}><Icon name="invite" />Invite Cleaner</button>
        </>}
      </div>
    </form>
    {feedback && <p role="status" className="cleaner-feedback">{feedback}</p>}
    {error && !modal && <p className="cleaner-error" role="alert">{error}</p>}
    <div className="cleaner-table-wrap" role="region" aria-label="Cleaner applications" aria-busy={loading} tabIndex={0}>
      <table className="cleaner-table">
        <thead><tr>{["Applicant", "Contact", "Service Areas", "Experience", "Documents & Checks", "Status", "Actions"].map(label =>
          <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{results.results.map(application => <tr key={application.id}>
          <td><div className="cleaner-applicant"><Avatar application={application} /><div>
            <strong>{application.name}</strong><small>Applied {appointment(application.submitted_at)}</small>
            {application.has_truck && <span className="cleaner-tag">Truck equipped</span>}
          </div></div></td>
          <td><div className="cleaner-contact"><span><Icon name="email" /><span className="cleaner-email" title={application.email}>{application.email}</span></span>
            <span><Icon name="phone" />{phoneLabel(application.contact_phone)}</span></div></td>
          <td><div className="cleaner-area"><BookingIcon name="map-pin" />{regions(application) || "Unspecified"}</div></td>
          <td><strong>{application.years_experience} {application.years_experience === 1 ? "year" : "years"}</strong></td>
          <td><ApplicantChecks application={application} /></td>
          <td><Status status={application.status} /></td>
          <td><div className="cleaner-row-actions">
            <button type="button" className="cleaner-button" onClick={() => show("profile", application)}><BookingIcon name="user" />View Profile</button>
            {canReview && application.status !== "REJECTED" && <button type="button" className="cleaner-primary" onClick={() => show("review", application)}>Review Application</button>}
            <button type="button" className="cleaner-more" aria-label={`More actions for ${application.name}`} onClick={() => show("more", application)}><BookingIcon name="more-horizontal" /></button>
          </div></td>
        </tr>)}</tbody>
      </table>
      {!results.results.length && !loading && <p className="cleaner-empty">No applications match these filters.</p>}
    </div>
    <footer className="cleaner-footer">
      <p role="status">{loading ? "Loading applications…" : `Showing ${first}–${last} of ${results.count} applications`}</p>
      {numberOfPages > 1 && <nav className="cleaner-pagination" aria-label="Application pages">
        <button type="button" aria-label="Previous page" disabled={loading || !results.previous} onClick={() => update(filters, page - 1)}><BookingIcon name="chevron-left" /></button>
        {Array.from({ length: Math.min(5, numberOfPages) }, (_, index) => startPage + index).map(number =>
          <button type="button" key={number} aria-label={`Page ${number}`} aria-current={page === number ? "page" : undefined}
            disabled={loading || page === number} onClick={() => update(filters, number)}>{number}</button>)}
        <button type="button" aria-label="Next page" disabled={loading || !results.next} onClick={() => update(filters, page + 1)}><BookingIcon name="chevron-right" /></button>
      </nav>}
    </footer>
    <dialog ref={dialog} className="cleaner-dialog" aria-labelledby="cleaner-dialog-title" onClose={event => {
      if (!event.currentTarget.open) setModal(undefined);
    }}
      onCancel={event => { if (busy) event.preventDefault(); }}>
      {modal && <>
        <h2 id="cleaner-dialog-title">{modal === "invite" ? "Invite Cleaner" : modal === "review" ? "Review Application" : modal === "more" ? "Applicant Actions" : "Applicant Profile"}</h2>
        {modal === "invite" ? <div className="cleaner-dialog-fields">
          <p>Share this link so the cleaner can apply to Cleenzy.</p>
          <label>Application link<input readOnly value={inviteLink} onFocus={event => event.currentTarget.select()} /></label>
          <div className="cleaner-dialog-actions">
            <a className="cleaner-button" href={`mailto:?subject=${encodeURIComponent("Apply to become a Cleenzy cleaner")}&body=${encodeURIComponent(inviteLink)}`}>Open email draft</a>
            <button className="cleaner-primary" type="button" onClick={async () => {
              try { await navigator.clipboard.writeText(inviteLink); dialog.current?.close(); setFeedback("Application link copied."); }
              catch { setError("Select the link and copy it manually."); }
            }}>Copy link</button>
          </div>
        </div> : selected && <>
          <div className="cleaner-applicant"><Avatar application={selected} /><div><strong>{selected.name}</strong><small>{selected.email}</small></div><Status status={selected.status} /></div>
          <dl className="cleaner-profile-details">
            <div><dt>Phone</dt><dd>{phoneLabel(selected.contact_phone)}</dd></div>
            <div><dt>Service Areas</dt><dd>{regions(selected) || "Unspecified"}</dd></div>
            <div><dt>Experience</dt><dd>{selected.years_experience} years · {selected.experience}</dd></div>
            {selected.reviewed_at && <div><dt>Last Review</dt><dd>{appointment(selected.reviewed_at)}{selected.reviewed_by && ` · ${selected.reviewed_by}`}{selected.review_note && ` · ${selected.review_note}`}</dd></div>}
          </dl>
          <ApplicantChecks application={selected} />
          {modal === "more" && <div className="cleaner-dialog-actions">
            <a className="cleaner-button" href={`mailto:${encodeURIComponent(selected.email).replace("%40", "@")}`}><Icon name="email" />Email applicant</a>
            <a className="cleaner-button" href={`tel:${selected.contact_phone}`}><Icon name="phone" />Call applicant</a>
          </div>}
          {modal === "review" && <form id="cleaner-review" onSubmit={submit}>
            <fieldset className="cleaner-dialog-fields" disabled={busy}>
              <label>Decision<select aria-label="Decision" value={decision} onChange={event => setDecision(event.target.value)}>
                {selected.status !== "APPROVED" && <option value="approve">Approve cleaner</option>}
                {selected.status === "PENDING" && <option value="start">Start review</option>}
                {["PENDING", "UNDER_REVIEW"].includes(selected.status) && <option value="reject">Reject application</option>}
                {selected.status === "APPROVED" && <option value="suspend">Suspend cleaner access</option>}
              </select></label>
              {decision === "approve" && <label className="cleaner-check">
                <input type="checkbox" name="background" required />I have completed and verified the cleaner’s background check.
              </label>}
              {decision !== "start" && <label>Internal review note<textarea name="note" maxLength={500} rows={3} required={decision !== "approve"} /></label>}
            </fieldset>
          </form>}
        </>}
        {error && <p className="cleaner-error" role="alert">{error}</p>}
        <div className="cleaner-dialog-actions">
          <button type="button" className="cleaner-button" disabled={busy} onClick={() => dialog.current?.close()}>Close</button>
          {modal === "review" && <button type="submit" form="cleaner-review" className="cleaner-primary" disabled={busy}>{busy ? "Saving…" : "Save decision"}</button>}
        </div>
      </>}
    </dialog>
  </section>;
}
