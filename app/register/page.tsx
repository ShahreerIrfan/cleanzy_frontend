import type { Metadata } from "next";
import { Suspense } from "react";
import RegistrationForm from "../registration/registration-form";
import { registrationOptions } from "../registration/options";
import SiteHeader from "../sign-in/site-header";
import "../sign-in/sign-in.css";
import "../registration/registration.css";

export const metadata: Metadata = { title: "Create an account | Cleenzy" };

async function CustomerForm() {
  const options = await registrationOptions();
  if (!options) return <p className="registration-card" role="alert">Registration is temporarily unavailable. Try again shortly.</p>;
  return <RegistrationForm verifyPhone={options.phone} />;
}

export default function RegisterPage() {
  return <div className="sign-in-page registration-page">
    <SiteHeader />
    <main className="registration-shell">
      <Suspense fallback={<p className="registration-card" role="status">Loading registration…</p>}><CustomerForm /></Suspense>
    </main>
  </div>;
}
