import type { Metadata } from "next";
import RegistrationForm from "../registration/registration-form";
import SiteHeader from "../sign-in/site-header";
import "../sign-in/sign-in.css";
import "../registration/registration.css";

export const metadata: Metadata = { title: "Become a cleaner | Cleenzy" };

export default function BecomeACleanerPage() {
  return <div className="sign-in-page registration-page overflow-x-hidden">
    <SiteHeader />
    <main className="registration-shell"><RegistrationForm cleaner /></main>
  </div>;
}
