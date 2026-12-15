"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { zones } from "../booking/types";
import { submitRegistration } from "./actions";

function UploadIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  );
}

function DocumentUploadField({
  label,
  name,
  fileName,
  onSelect,
}: {
  label: string;
  name: string;
  fileName: string;
  onSelect: (fileName: string) => void;
}) {
  return (
    <label className="block min-w-0 text-sm font-medium text-[#091a37] cursor-pointer">
      <span className="block mb-1.5">{label}</span>
      <span
        className={`flex items-center gap-2.5 w-full min-w-0 overflow-hidden rounded-xl border border-dashed px-3.5 py-2.5 text-sm transition-colors ${
          fileName
            ? "border-[#15803d] bg-emerald-50/50 text-[#15803d] font-medium"
            : "border-slate-300 bg-white text-slate-400 hover:border-[#15803d] hover:text-slate-600"
        }`}
      >
        <UploadIcon className="w-4 h-4 shrink-0" />
        <span className="truncate min-w-0 flex-1">{fileName || "Choose file..."}</span>
      </span>
      <input
        name={name}
        type="file"
        accept="image/*,.pdf"
        className="sr-only"
        onChange={e => onSelect(e.target.files?.[0]?.name ?? "")}
      />
    </label>
  );
}

const steps = ["Account", "Work & Documents", "Review"];
const blankAccount = { first_name: "", last_name: "", email: "", password: "", phone: "" };
const blankWork = {
  service_zones: [] as string[],
  years_experience: 0,
  experience: "",
  work_eligibility: "Canadian Citizen / PR",
  hst_number: "",
  has_vehicle: false,
  gov_id_name: "",
  police_check_name: "",
  insurance_name: "",
};

export default function RegistrationForm({ cleaner = false, verifyPhone = false }: { cleaner?: boolean; verifyPhone?: boolean }) {
  const [step, setStep] = useState(0);
  const [account, setAccount] = useState(blankAccount);
  const [work, setWork] = useState(blankWork);
  const [challenge, setChallenge] = useState("");
  const [email, setEmail] = useState("");
  const [complete, setComplete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function goTo(next: number) {
    setError("");
    setStep(next);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    const form = new FormData(event.currentTarget);
    let details = account;
    if (!step && !challenge) {
      if (form.get("confirm_password") !== form.get("password")) {
        setError("Passwords must match.");
        return;
      }
      details = {
        first_name: String(form.get("first_name")), last_name: String(form.get("last_name")),
        email: String(form.get("email")), password: String(form.get("password")),
        phone: String(form.get("phone") ?? ""),
      };
      setAccount(details);
      if (cleaner) {
        goTo(1);
        return;
      }
    }
    if (cleaner && step === 1) {
      const areas = form.getAll("service_zones").map(String);
      if (!areas.length) {
        setError("Select at least one service area.");
        return;
      }
      const govIdFile = form.get("gov_id") as File | null;
      const policeFile = form.get("police_check") as File | null;
      const insuranceFile = form.get("insurance_doc") as File | null;
      const govIdName = govIdFile && govIdFile.size > 0 ? govIdFile.name : work.gov_id_name;
      if (!govIdName) {
        setError("Please upload your Canadian Government Photo ID.");
        return;
      }
      setWork({
        service_zones: areas,
        years_experience: Number(form.get("years_experience")),
        experience: String(form.get("experience")),
        work_eligibility: String(form.get("work_eligibility") ?? "Canadian Citizen / PR"),
        hst_number: String(form.get("hst_number") ?? "").trim(),
        has_vehicle: form.has("has_vehicle"),
        gov_id_name: govIdName,
        police_check_name: policeFile && policeFile.size > 0 ? policeFile.name : work.police_check_name,
        insurance_name: insuranceFile && insuranceFile.size > 0 ? insuranceFile.name : work.insurance_name,
      });
      goTo(2);
      return;
    }

    const { phone, ...credentials } = details;
    const verificationSummary = cleaner
      ? `\n\n[Canada Verification] Eligibility: ${work.work_eligibility} | Gov ID: ${work.gov_id_name}${work.police_check_name ? ` | Police Check: ${work.police_check_name}` : ""}${work.insurance_name ? ` | Insurance: ${work.insurance_name}` : ""}${work.hst_number ? ` | HST/BN: ${work.hst_number}` : ""} | Vehicle: ${work.has_vehicle ? "Yes" : "No"}`
      : "";
    const body = cleaner ? {
      ...credentials,
      service_zones: work.service_zones,
      years_experience: work.years_experience,
      experience: `${work.experience}${verificationSummary}`,
      contact_phone: phone,
      consent: form.has("consent"),
    } : {
      ...credentials,
      ...(verifyPhone ? { phone_number: phone } : {}),
      ...(challenge ? { challenge_id: challenge, code: form.get("code") } : {}),
    };
    setBusy(true);
    try {
      const response = await submitRegistration(cleaner ? "cleaner" : "customer", body);
      if (response.challenge) setChallenge(response.challenge);
      else if (response.created) {
        setEmail(credentials.email);
        setAccount(blankAccount);
        setWork(blankWork);
        setChallenge("");
        setComplete(true);
      } else setError(response.error ?? "Registration could not be completed.");
    } catch {
      setError("Registration is temporarily unavailable. Try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  if (complete) return <section className="registration-card" aria-live="polite">
    <h1>{cleaner ? "Application submitted" : "Your account is ready"}</h1>
    <p>{cleaner
      ? "Your application is pending review. After Cleenzy approves it, you can sign in and view jobs in your service area."
      : verifyPhone ? "Sign in with your verified phone number to book your first service." : "Sign in to book your first service."}</p>
    {!verifyPhone && <p>{email}</p>}
    <Link href="/sign-in" className="registration-primary">Go to sign in</Link>
  </section>;

  return <section className="registration-card" aria-labelledby="registration-title">
    <h1 id="registration-title">{cleaner ? "Become a cleaner" : "Create your Cleenzy account"}</h1>
    <p>{cleaner ? "Apply to receive cleaning jobs in your service area." : "Book cleaning services and manage your reservations."}</p>
    {cleaner && (
      <ol className="my-6 grid grid-cols-3 gap-2" aria-label="Application progress">
        {steps.map((name, index) => {
          const isDone = index < step;
          const isCurrent = index === step;
          const sub = index === 0 ? "Your details" : index === 1 ? "Canada ID & areas" : "Confirm & submit";
          return (
            <li
              key={name}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex flex-col items-center text-center"
            >
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`hidden sm:block absolute top-4 left-[calc(50%+18px)] right-[calc(-50%+18px)] h-0.5 transition-colors ${
                    isDone ? "bg-[#0e7a28]" : "bg-slate-200"
                  }`}
                />
              )}
              <span
                className={`relative z-10 w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center transition-all ${
                  isDone
                    ? "bg-[#0e7a28] text-white"
                    : isCurrent
                      ? "bg-[#0e7a28] text-white ring-4 ring-emerald-100"
                      : "bg-slate-100 text-slate-500 border border-slate-200"
                }`}
              >
                {isDone ? "✓" : index + 1}
              </span>
              <span className={`mt-2 text-xs font-bold ${isCurrent || isDone ? "text-[#091a37]" : "text-slate-500"}`}>
                {name}
              </span>
              <span className="hidden sm:block text-[11px] text-slate-400 mt-0.5">{sub}</span>
            </li>
          );
        })}
      </ol>
    )}
    <form key={challenge || step} onSubmit={submit} method="post" aria-busy={busy}>
      <fieldset disabled={busy}>
        {challenge ? <>
          <p>Enter the six-digit code sent to {account.phone}.</p>
          <label>Verification code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
        </> : step === 0 ? <>
          <div className="registration-grid">
            <label>First name<input name="first_name" autoComplete="given-name" maxLength={150} defaultValue={account.first_name} required /></label>
            <label>Last name<input name="last_name" autoComplete="family-name" maxLength={150} defaultValue={account.last_name} required /></label>
          </div>
          <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} defaultValue={account.email} required /></label>
          {(cleaner || verifyPhone) && <label>{cleaner ? "Contact phone" : "Mobile phone"}
            <input name="phone" type="tel" autoComplete="tel" maxLength={20}
              placeholder="+14165550100" defaultValue={account.phone} required />
          </label>}
          <div className="registration-grid">
            <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} defaultValue={account.password} required /></label>
            <label>Confirm password<input name="confirm_password" type="password" autoComplete="new-password" minLength={8} maxLength={128} defaultValue={account.password} required /></label>
          </div>
        </> : step === 1 ? <>
          <fieldset className="registration-areas"><legend>Where can you work?</legend>
            {zones.map(([value, label]) => <label key={value}>
              <input type="checkbox" name="service_zones" value={value} defaultChecked={work.service_zones.includes(value)} />{label}
            </label>)}
          </fieldset>
          <div className="registration-grid">
            <label>Years of cleaning experience<input name="years_experience" type="number" min={0} max={60} defaultValue={work.years_experience} required /></label>
            <label>Canadian Work Eligibility
              <select name="work_eligibility" defaultValue={work.work_eligibility} required>
                <option value="Canadian Citizen / PR">Canadian Citizen / Permanent Resident</option>
                <option value="Open Work Permit">Valid Open Work Permit</option>
                <option value="Study / PGWP">Post-Graduation / Study Work Permit</option>
              </select>
            </label>
          </div>
          <label>Tell us about your cleaning experience
            <textarea name="experience" minLength={20} maxLength={1500} rows={3} defaultValue={work.experience} required />
          </label>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4 mt-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#15803d]">
              Canadian Verification Documents (PDF / Image)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DocumentUploadField
                label="Government Photo ID *"
                name="gov_id"
                fileName={work.gov_id_name}
                onSelect={name => setWork(w => ({ ...w, gov_id_name: name }))}
              />
              <DocumentUploadField
                label="Police Background Check (Optional)"
                name="police_check"
                fileName={work.police_check_name}
                onSelect={name => setWork(w => ({ ...w, police_check_name: name }))}
              />
              <DocumentUploadField
                label="Liability Insurance / WSIB (Optional)"
                name="insurance_doc"
                fileName={work.insurance_name}
                onSelect={name => setWork(w => ({ ...w, insurance_name: name }))}
              />
              <label className="block text-sm font-medium text-[#091a37]">
                <span className="block mb-1.5">HST / Business Number (Optional)</span>
                <input name="hst_number" type="text" maxLength={30} placeholder="e.g. 123456789RT0001" defaultValue={work.hst_number} />
              </label>
            </div>
            <label className="registration-consent">
              <input type="checkbox" name="has_vehicle" defaultChecked={work.has_vehicle} />
              I have reliable transportation to client locations
            </label>
          </div>
        </> : <>
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#15803d]">Applicant &amp; Contact</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Full Name</p>
                  <p className="font-semibold text-[#091a37]">{account.first_name} {account.last_name}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Email &amp; Phone</p>
                  <p className="font-semibold text-[#091a37] break-all">{account.email} · {account.phone}</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#15803d]">Work &amp; Verification</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Service Areas</p>
                  <div className="flex flex-wrap gap-1.5">
                    {zones.filter(([key]) => work.service_zones.includes(key)).map(([, label]) => (
                      <span key={label} className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#15803d]">
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Work Eligibility</p>
                  <p className="font-semibold text-[#091a37]">{work.work_eligibility}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/70 text-sm">
                <p className="text-xs text-slate-500 mb-1.5">Uploaded Documents</p>
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center max-w-full px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 truncate">
                    Gov ID: {work.gov_id_name}
                  </span>
                  {work.police_check_name && (
                    <span className="inline-flex items-center max-w-full px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 truncate">
                      Police Check: {work.police_check_name}
                    </span>
                  )}
                  {work.insurance_name && (
                    <span className="inline-flex items-center max-w-full px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 truncate">
                      Insurance: {work.insurance_name}
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/70 text-sm">
                <p className="text-xs text-slate-500 mb-1">Experience ({work.years_experience} years)</p>
                <p className="text-slate-700 leading-relaxed line-clamp-3 break-words">{work.experience}</p>
              </div>
            </div>
          </div>
          <label className="registration-consent mt-4"><input type="checkbox" name="consent" required />I agree that Cleenzy can contact me and review my application.</label>
        </>}
        {error && <p className="registration-error" role="alert">{error}</p>}
        <div className="registration-actions">
          {step > 0 && <button type="button" className="registration-secondary" onClick={() => goTo(step - 1)}>Back</button>}
          {challenge && <button type="button" className="registration-secondary" onClick={() => { setChallenge(""); setError(""); }}>
            Change phone or request new code
          </button>}
          <button type="submit" className="registration-primary">
            {busy ? "Please wait…" : cleaner ? step < 2 ? "Continue" : "Submit application"
              : challenge ? "Verify and create account" : verifyPhone ? "Send verification code" : "Create account"}
          </button>
        </div>
      </fieldset>
    </form>
    <p>Already registered? <Link href="/sign-in">Sign in</Link></p>
  </section>;
}
