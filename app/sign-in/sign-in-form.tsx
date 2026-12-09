"use client";

import { useEffect, useState, type FormEvent } from "react";
import CredentialFields from "./credential-fields";
import SignInIcon from "./sign-in-icon";
import VerificationFields from "./verification-fields";

export default function SignInForm() {
  const [verification, setVerification] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [resetHelp, setResetHelp] = useState(false);

  useEffect(() => {
    if (verification) document.getElementById("sign-in-code")?.focus();
  }, [verification]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError("");
    setResetHelp(false);

    const fields = new FormData(event.currentTarget);
    const body = verification ? { code: fields.get("code") } : {
      email: String(fields.get("email") ?? "").trim(),
      password: fields.get("password"),
      remember: fields.get("remember") === "on",
    };

    setPending(true);
    try {
      const response = await fetch(verification ? "/api/auth/verify" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (response.ok && result.destination) {
        window.location.replace(result.destination);
        return;
      }
      if (response.ok && result.method === "totp") {
        setVerification(true);
      } else {
        setError(result.error ?? "Sign-in could not be completed. Try again.");
      }
    } catch {
      setError("Sign-in is temporarily unavailable. Try again shortly.");
    }
    setPending(false);
  }

  return (
    <>
      <header className="sign-in-card-header">
        <span className="sign-in-card-icon"><SignInIcon name="house-sparkles" width={57} /></span>
        <h1 id="sign-in-title" tabIndex={-1}>{verification ? "Verify Your Sign-In" : "Sign In to Cleenzy"}</h1>
        <p className="sign-in-description">
          {verification
            ? "Enter the six-digit code from your authenticator app."
            : "Welcome back! Access your account to manage your bookings and services."}
        </p>
      </header>
      <form className="sign-in-form" method="post" onSubmit={submit} aria-busy={pending}>
        {verification ? <VerificationFields disabled={pending} /> : <CredentialFields disabled={pending} />}
        {!verification && (
          <div className="sign-in-options">
            <label><input type="checkbox" name="remember" disabled={pending} />Remember me</label>
            <button className="sign-in-link" type="button" disabled={pending} aria-expanded={resetHelp}
              onClick={() => setResetHelp(value => !value)}>Forgot password?</button>
          </div>
        )}
        {resetHelp && <p className="sign-in-help" role="status">Contact your Cleenzy account administrator to reset your password.</p>}
        {error && <p className="sign-in-message" role="alert">{error}</p>}
        <button className="sign-in-submit" type="submit" disabled={pending}>
          {pending ? "Please wait…" : verification ? "Verify and Sign In" : "Sign In"}
          {!pending && <SignInIcon name="arrow-right" />}
        </button>
        {verification && (
          <button className="sign-in-link" type="button" disabled={pending} onClick={() => {
            setVerification(false);
            setError("");
          }}>Back to sign in</button>
        )}
      </form>
    </>
  );
}
