"use client";

import { useState, type FormEvent } from "react";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");

  const [verify, setVerify] = useState(false);
  const [pending, setPending] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const body = verify ? { code: form.get("code") } : {
      email: form.get("email"),
      password: form.get("password"),
      remember: form.get("remember") === "on",
    };

    setPending(true);
    setNotice("");
    try {
      const response = await fetch(verify ? "/api/admin/auth/verify" : "/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (response.ok && result.signedIn) {
        window.location.replace("/dashboard");
        return;
      }
      if (response.ok && result.verificationRequired) {
        setVerify(true);
      } else {
        setNotice(result.error ?? "Sign-in could not be completed. Try again.");
      }
    } catch {
      setNotice("The admin portal is temporarily unavailable. Try again shortly.");
    }
    setPending(false);
  }

  if (verify) {
    return (
      <form className="login-form" method="post" onSubmit={signIn}>
        <p className="verification-copy" id="verification-help">
          Enter the six-digit code from your authenticator app.
        </p>
        <label className="login-field verification-field">
          <span className="sr-only">Verification code</span>
          <input
            name="code"
            placeholder="Verification code"
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-describedby="verification-help"
            pattern="[0-9]{6}"
            maxLength={6}
            required
          />
        </label>
        <button className="sign-in-button" type="submit" disabled={pending}>
          {pending ? "Verifying…" : "Verify & Sign In"}
        </button>
        <button className="forgot-password" type="button" disabled={pending} onClick={() => {
          setVerify(false);
          setNotice("");
        }}>
          Back to login
        </button>
        {notice && <p className="login-notice" role="alert">{notice}</p>}
      </form>
    );
  }
  return (
    <form
      className="login-form"
      method="post"
      onSubmit={signIn}
    >
      <div className="login-fields">
        <label className="login-field">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="7" r="4" />
            <path d="M4 21v-1.2C4 16.3 7.6 14 12 14s8 2.3 8 5.8V21Z" />
          </svg>
          <span className="sr-only">Email Address</span>
          <input type="email" name="email" placeholder="Email Address" autoComplete="username" maxLength={254} required />
        </label>

        <div className="login-field">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4.5" y="10" width="15" height="12" rx="1.4" />
            <path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2" />
          </svg>
          <label className="sr-only" htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            autoComplete="current-password"
            maxLength={128}
            required
          />
          <button
            className="show-password"
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-controls="admin-password"
            onClick={() => setShowPassword(!showPassword)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" />
              <circle cx="12" cy="12" r="2.8" />
              {showPassword && <path d="m3 3 18 18" />}
            </svg>
          </button>
        </div>
      </div>

      <div className="login-options">
        <label className="remember">
          <input name="remember" type="checkbox" />
          <span>Remember me</span>
        </label>
        <button
          className="forgot-password"
          type="button"
          onClick={() => setNotice("Contact your Cleenzy administrator to reset your password.")}
        >
          Forgot Password?
        </button>
      </div>

      <button className="sign-in-button" type="submit" disabled={pending}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 7V4.5A2.5 2.5 0 0 1 8.5 2h12A2.5 2.5 0 0 1 23 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-12A2.5 2.5 0 0 1 6 19.5V17m-5-5h15m-5-5 5 5-5 5" />
        </svg>
        {pending ? "Signing in…" : "Login"}
      </button>
      {notice && <p className="login-notice" role="status">{notice}</p>}
    </form>
  );
}
