import LoginHero from "./login-hero";
import SignInForm from "./sign-in-form";
import SiteHeader from "./site-header";
import "./sign-in.css";

async function SignInWithOptions() {
  const options = await registrationOptions();
  return <SignInForm phoneEnabled={options?.phone} />;
}

export default function SignInPage() {
  return (
    <div className="sign-in-page">
      <SiteHeader />
      <main className="sign-in-shell">
        <LoginHero />
        <section className="sign-in-content" aria-labelledby="sign-in-title">
          <Suspense fallback={<p role="status">Loading sign in…</p>}><SignInWithOptions /></Suspense>
        </section>
      </main>
    </div>
  );
}
import { Suspense } from "react";
import { registrationOptions } from "../registration/options";
