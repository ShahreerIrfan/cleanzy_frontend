import Image from "next/image";
import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <main className="login-page">
      <section className="brand-panel" aria-labelledby="portal-title">
        <div className="brand-art" aria-hidden="true" />
        <div className="brand-content">
          <Image
            className="brand-logo"
            src="/cleenzy/logo.png"
            width={273}
            height={182}
            alt="Cleenzy — Professional Care for Every Corner"
            priority
          />
          <h2 id="portal-title">
            Cleenzy <span>Admin Portal</span>
          </h2>
          <p>
            Manage users, bookings, cleaners,<br className="desktop-break" />
            {" "}payments and operations from<br className="desktop-break" />
            {" "}one secure dashboard.
          </p>
        </div>
      </section>

      <section className="sign-in-panel" aria-labelledby="login-title">
        <div className="login-card">
          <header className="login-heading">
            <Image
              className="portal-icon"
              src="/cleenzy/portal-icon.png"
              width={130}
              height={103}
              alt=""
              priority
            />
            <h1 id="login-title">Admin Login</h1>
            <p>Sign in to access the Cleenzy admin panel.</p>
          </header>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
