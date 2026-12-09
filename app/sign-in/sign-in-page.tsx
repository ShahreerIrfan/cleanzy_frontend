import LoginHero from "./login-hero";
import SignInForm from "./sign-in-form";
import SiteHeader from "./site-header";
import "./sign-in.css";

export default function SignInPage() {
  return (
    <div className="sign-in-page">
      <SiteHeader />
      <main className="sign-in-shell">
        <LoginHero />
        <section className="sign-in-content" aria-labelledby="sign-in-title">
          <SignInForm />
        </section>
      </main>
    </div>
  );
}
