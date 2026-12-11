"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { zones } from "../booking/types";
import { submitRegistration } from "./actions";

const steps = ["Account", "Service area", "Review"];
const blankAccount = { first_name: "", last_name: "", email: "", password: "", phone: "" };
const blankWork = { service_zones: [] as string[], years_experience: 0, experience: "" };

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
      setWork({
        service_zones: areas, years_experience: Number(form.get("years_experience")), experience: String(form.get("experience")),
      });
      goTo(2);
      return;
    }

    const { phone, ...credentials } = details;
    const body = cleaner ? { ...credentials, ...work, contact_phone: phone, consent: form.has("consent") } : {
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
    <Link href="/#sign-in-title" className="registration-primary">Go to sign in</Link>
  </section>;

  return <section className="registration-card" aria-labelledby="registration-title">
    <h1 id="registration-title">{cleaner ? "Become a cleaner" : "Create your Cleenzy account"}</h1>
    <p>{cleaner ? "Apply to receive cleaning jobs in your service area." : "Book cleaning services and manage your reservations."}</p>
    {cleaner && <ol className="registration-steps" aria-label="Application progress">
      {steps.map((name, index) => <li key={name} aria-current={step === index ? "step" : undefined}>
        {index + 1}. {name}
      </li>)}
    </ol>}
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
            <input name="phone" type="tel" autoComplete="tel" pattern={"(?:\\+1)?[2-9][0-9]{9}"} maxLength={12}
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
          <label>Years of cleaning experience<input name="years_experience" type="number" min={0} max={60} defaultValue={work.years_experience} required /></label>
          <label>Tell us about your cleaning experience
            <textarea name="experience" minLength={20} maxLength={1500} rows={4} defaultValue={work.experience} required />
          </label>
        </> : <>
          <dl className="registration-review">
            <div><dt>Applicant</dt><dd>{account.first_name} {account.last_name}</dd></div>
            <div><dt>Contact</dt><dd>{account.email} · {account.phone}</dd></div>
            <div><dt>Service areas</dt><dd>{zones.filter(([key]) => work.service_zones.includes(key)).map(([, label]) => label).join(", ")}</dd></div>
            <div><dt>Experience</dt><dd>{work.years_experience} years · {work.experience}</dd></div>
          </dl>
          <label className="registration-consent"><input type="checkbox" name="consent" required />I agree that Cleenzy can contact me and review my application.</label>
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
    <p>Already registered? <Link href="/#sign-in-title">Sign in</Link></p>
  </section>;
}
